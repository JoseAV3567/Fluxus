# -*- apps/api/users/views_users.py -*-
from django.contrib.auth.models import User
from rest_framework.decorators import action
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
import random
from django.core.cache import cache
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone

from apps.api.users.filters import UserFilter
from apps.api.users.models import User, PasswordHistory
from apps.api.users.serializers import *
from apps.base.viewsets import GenericViewSet
from apps.base.models import Status  # Asumiendo que el modelo se llama Status
from apps.api.roster.models import Employee


@extend_schema(tags=["Users"])
class UserController(GenericViewSet):
    model = User
    filterset_class = UserFilter

    serializers = {
        "default": UserSerializer,
        "list": UserListSerializer,
        "create": UserDefaultSerializer,
        "partial_update": UserDefaultSerializer,
        "retrieve": UserDefaultSerializer,
        "change_password": ChangePasswordSerializer,
        "change_password_login": ChangePasswordSerializer,
    }

    search_fields = [
        "id",
        "username",
        "email",
    ]

    def get_queryset(self):
        # -*- Optimización para evitar consultas N+1 en el listado de usuarios -*-
        return User.objects.all().prefetch_related(
            "password_history", "roles", "roles__permissions"
        )

    def list(self, request, *args, **kwargs):
        # -*- Retorna la lista de usuarios con filtros y paginación -*-
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def retrieve(self, request, pk):
        # -*- Obtiene el perfil detallado de un usuario específico -*-
        instance = self.get_object(pk)
        serializer = self.get_serializer(instance)
        return Response({"msg": "OK", "data": serializer.data}, status=200)

    def create(self, request):
        # -*- Registro de nuevo usuario con validación de datos -*-
        serializer = self.get_serializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Registro creado correctamente", **serializer.data},
                status=201,
            )

        primer_campo = next(iter(serializer.errors))
        primer_error = serializer.errors[primer_campo][0]

        return Response(
            {"error": primer_error},
            status=400,
        )

    def partial_update(self, request, pk):
        # -*- Actualización parcial de la información del usuario -*-
        instance = self.get_object(pk)
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Registro actualizado correctamente"})
        primer_campo = next(iter(serializer.errors))
        primer_error = serializer.errors[primer_campo][0]
        return Response(
            {
                "message": "Registro actualizado correctamente",
                "data": self.get_serializer(instance).data,
            }
        )

    @action(detail=False, methods=["PUT"], url_path="change-password")
    def change_password(self, request):
        # -*- Cambio de contraseña para el usuario que hace la petición -*-
        serializer = self.get_serializer(
            data=request.data, context={"request": request}
        )

        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    "message": "Contraseña actualizada correctamente",
                    **serializer.data,
                }
            )
        return Response(
            {
                "error": "Error al actualizar la contraseña",
                "errors": serializer.errors,
            },
            status=400,
        )

    @action(detail=True, methods=["PUT"], url_path="change-password-user")
    def change_password_user(self, request, pk=None):
        # -*- Permite a un administrador cambiar la contraseña de otro usuario -*-
        instance = self.get_object(pk)
        serializer = self.get_serializer(
            data=request.data, context={"request": request}
        )

        if serializer.is_valid():
            instance.set_password(serializer.validated_data["new_password"])
            instance.save()
            return Response(
                {
                    "message": "Contraseña actualizada correctamente",
                    **serializer.data,
                }
            )
        return Response(
            {
                "error": "Error al actualizar el registro",
                "errors": serializer.errors,
            },
            status=400,
        )

    @action(detail=False, url_name="select", methods=["get"], url_path="select")
    def select(self, request):
        # -*- Selector simplificado de usuarios activos -*-
        queryset = self.filter_queryset(
            User.objects.only("pk", "username").filter(status__name="ACTIVO")
        )
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["POST"], url_path="reset-default")
    def reset_default_password(self, request, pk=None):
        # -*- Reseteo administrativo a contraseña genérica (salta historial) -*-
        instance = self.get_object(pk)
        temp_pass = f"{instance.username}Fluxus{instance.id}"

        instance.set_password(temp_pass, check_history=False)
        instance.save()

        return Response(
            {
                "message": "Contraseña reseteada correctamente",
                "new_password": temp_pass,
            },
            status=200,
        )

    @action(
        detail=True, methods=["POST"], url_path=r"restore-history/(?P<history_id>\d+)"
    )
    def restore_history(self, request, pk=None, history_id=None):
        # -*- Restaura una versión anterior de contraseña del historial -*-
        try:
            instance = self.get_object(pk)
            history_item = PasswordHistory.objects.get(pk=history_id, user=instance)

            if instance.password:
                PasswordHistory.objects.create(
                    user=instance, password=instance.password
                )

            instance.password = history_item.password
            instance.password_last_changed = timezone.now()
            instance.save()

            # -*- Limpieza: mantener solo los últimos 5 registros -*-
            last_five_ids = (
                PasswordHistory.objects.filter(user=instance)
                .order_by("-date_created")
                .values_list("id", flat=True)[:5]
            )
            PasswordHistory.objects.filter(user=instance).exclude(
                id__in=last_five_ids
            ).delete()

            return Response(
                {"message": "Contraseña restaurada exitosamente desde el historial"},
                status=200,
            )

        except PasswordHistory.DoesNotExist:
            return Response(
                {"error": "El registro de historial no existe para este usuario"},
                status=404,
            )
        except Exception as e:
            return Response({"error": f"Error al restaurar: {str(e)}"}, status=400)

    @action(detail=False, methods=["POST"], url_path="request-unlock-code")
    def request_unlock_code(self, request):
        # -*- Genera y envía un OTP de desbloqueo vía email -*-
        email = request.data.get("email")

        if not email:
            return Response({"error": "El correo es obligatorio."}, status=400)

        instance = User.objects.filter(email=email).first()

        if not instance:
            return Response(
                {"error": "No se encontró ninguna cuenta con este correo."}, status=404
            )

        # -*- Validación: Solo usuarios con estado 'SUSPENDIDA' pueden solicitar código -*-
        if not instance.status or instance.status.name.upper() != "SUSPENDIDA":
            return Response(
                {
                    "error": "No puedes continuar porque la cuenta no se encuentra suspendida."
                },
                status=400,
            )

        otp_code = f"{random.randint(0, 999999):06d}"
        cache_key = f"unlock_otp_{email}"
        cache.set(cache_key, otp_code, timeout=600)

        send_mail(
            subject="Código para desbloquear tu cuenta - Fluxus",
            message=f"Tu código de desbloqueo es: {otp_code}. Expirará en 10 minutos.",
            from_email=settings.EMAIL_HOST_USER,
            recipient_list=[email],
            fail_silently=False,
        )

        return Response(
            {"message": "Código de 6 dígitos enviado al correo."}, status=200
        )

    @action(detail=False, methods=["POST"], url_path="verify-unlock-code")
    def verify_unlock_code(self, request):
        # -*- Verifica el OTP y activa la cuenta del usuario -*-
        email = request.data.get("email")
        input_code = request.data.get("codigo")

        if not email or not input_code:
            return Response(
                {"error": "El correo y el código son obligatorios."}, status=400
            )

        cache_key = f"unlock_otp_{email}"
        saved_code = cache.get(cache_key)

        if not saved_code or str(saved_code) != str(input_code):
            return Response(
                {"error": "El código es incorrecto, inválido o ha expirado."},
                status=400,
            )

        try:
            instance = User.objects.get(email=email)
            active_status = Status.objects.filter(name__iexact="ACTIVO").first()

            if not active_status:
                return Response(
                    {
                        "error": "Configuración de sistema: Estatus 'ACTIVO' no encontrado."
                    },
                    status=500,
                )

            instance.status = active_status
            instance.save()
            cache.delete(cache_key)

            return Response(
                {
                    "message": "Cuenta desbloqueada exitosamente. El estatus ahora es ACTIVO."
                },
                status=200,
            )

        except User.DoesNotExist:
            return Response({"error": "Usuario no encontrado."}, status=404)

    @action(detail=False, methods=["POST"], url_path="create-from-employee")
    def create_from_employee(self, request):
        # -*- Actualizado para vincular el usuario al empleado -*-
        data = request.data
        employee_id = data.get("employee_id")
        first_name = data.get("first_name", "").lower().strip()
        last_name = data.get("father_last_name", "").lower().strip()
        mother_last_name = data.get("mother_last_name", "").lower().strip()
        email = data.get("email", "").lower().strip()
        roles = data.get("roles", [])  # El frontend manda un array 'roles'
        password = data.get("password")

        if not employee_id or not first_name or not last_name or not email:
            return Response({"error": "Datos del empleado incompletos"}, status=400)

        # 1. Buscamos al empleado
        # ¡OJO! Ajusta la importación de Employee según la app donde esté tu modelo
        employee = Employee.objects.filter(id=employee_id).first()

        if not employee:
            return Response(
                {"error": "Empleado no encontrado en la base de datos."}, status=404
            )
        if employee.user:
            return Response(
                {"error": "Este empleado ya tiene un usuario vinculado."}, status=400
            )

        # 2. Lógica de generación de username
        clean_first = first_name.replace(" ", "")
        clean_last = last_name.replace(" ", "")
        clean_mother = mother_last_name.replace(" ", "")

        # 💡 AQUÍ LO CONVERTIMOS A MAYÚSCULAS
        username = f"{clean_first[0]}{clean_last}".upper()

        if User.objects.filter(username=username).exists():
            # 💡 AQUÍ TAMBIÉN LO CONVERTIMOS A MAYÚSCULAS SI ENTRA A LA VARIANTE
            username = f"{clean_first[0]}{clean_last}{clean_mother}".upper()

        if User.objects.filter(username=username).exists():
            return Response(
                {"error": f"El usuario {username} ya existe incluso con variantes."},
                status=400,
            )

        try:
            # 3. Crear el usuario
            active_status = Status.objects.filter(name__iexact="ACTIVO").first()
            user = User.objects.create_user(
                username=username, email=email, password=password, status=active_status
            )

            # 4. Asignar Roles
            if roles:
                user.roles.set(roles)

            # 5. ASIGNAR EL USUARIO AL EMPLEADO
            employee.user = user
            employee.save()

            return Response(
                {
                    "message": "Usuario generado y vinculado al empleado exitosamente",
                    "username": username,
                    "email": email,
                },
                status=201,
            )

        except Exception as e:
            return Response({"error": str(e)}, status=400)

    @action(detail=False, methods=["GET"], url_path="verify-employee-user")
    def verify_employee_user(self, request):
        employee_id = request.query_params.get("employee_id")
        first_name = request.query_params.get("first_name", "").lower().strip()
        last_name = request.query_params.get("father_last_name", "").lower().strip()
        mother_last_name = (
            request.query_params.get("mother_last_name", "").lower().strip()
        )

        if employee_id:
            user_already_linked = Employee.objects.filter(
                pk=employee_id, user__isnull=False
            ).exists()
            print(user_already_linked)

            if user_already_linked:
                return Response(
                    {
                        "available": False,
                        "message": "Este empleado ya tiene un usuario de sistema asignado.",
                    },
                    status=200,
                )

        # 2. Verificar datos mínimos para sugerir nombre de usuario
        if not first_name or not last_name:
            return Response({"error": "Faltan datos del empleado"}, status=400)

        # Limpiamos espacios
        first_name = first_name.replace(" ", "")
        last_name = last_name.replace(" ", "")
        mother_last_name = mother_last_name.replace(" ", "")

        base_username = f"{first_name[0]}{last_name}"
        alt_username = f"{first_name[0]}{last_name}{mother_last_name}"

        base_exists = User.objects.filter(username=base_username).exists()
        alt_exists = User.objects.filter(username=alt_username).exists()

        # 3. Verificar si ambas combinaciones están ocupadas
        if base_exists and alt_exists:
            return Response(
                {
                    "available": False,
                    "message": f"Los usuarios '{base_username}' y '{alt_username}' ya existen. No hay combinaciones automáticas disponibles.",
                },
                status=200,
            )

        # 4. Retornar el usuario sugerido disponible
        suggested = alt_username if base_exists else base_username
        return Response(
            {"available": True, "suggested_username": suggested.upper()}, status=200
        )

    @action(
        detail=True,
        methods=["PUT"],
        url_path="change-password-login",
        # permission_classes=[IsAuthenticated],
    )
    def change_password_login(self, request, pk=None):
        # get_object ya usa el pk de la URL automáticamente, no necesitas pasar pk=pk
        instance = self.get_object(pk=pk)

        # 1. Validamos que el usuario solo edite su propia cuenta (o sea admin)
        if request.user != instance and not request.user.is_staff:
            return Response(
                {
                    "error": "No tienes permiso para cambiar la contraseña de este usuario."
                },
                status=403,
            )

        # 2. Le PASAMOS LA INSTANCIA al serializador
        serializer = ChangePasswordSerializer(
            instance=instance,  # <-- ESTO ES CLAVE
            data=request.data,
            context={"request": request},
        )

        if serializer.is_valid():
            # 3. Guardamos y capturamos el objeto ya actualizado con la nueva pass
            updated_user = serializer.save()

            # 4. Modificamos y guardamos usando el objeto actualizado
            updated_user.changed_your_password = True
            updated_user.save()

            return Response(
                {
                    "message": "Contraseña actualizada correctamente.",
                    "must_change_password": updated_user.changed_your_password,
                },
                status=200,
            )

        return Response(serializer.errors, status=400)
