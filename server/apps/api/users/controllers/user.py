from django.contrib.auth.models import User
from rest_framework.decorators import action
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
import random
from django.core.cache import cache
from django.core.mail import send_mail
from django.conf import settings

from apps.api.users.filters import UserFilter
from apps.api.users.models import User
from apps.api.users.serializers import *
from apps.base.viewsets import GenericViewSet
from django.utils import timezone
from apps.api.users.models import PasswordHistory
from apps.base.models import *

# ... tu código actual del UserController ...


@extend_schema(tags=["Users"])
class UserController(GenericViewSet):
    model = User
    filterset_class = UserFilter
    # permission_classes = [IsAdminUser | OrReadSelect]

    serializers = {
        "default": UserSerializer,
        "list": UserListSerializer,
        "create": UserDefaultSerializer,
        "partial_update": UserDefaultSerializer,
        "retrieve": UserDefaultSerializer,
    }

    search_fields = [
        "id",
        "username",
        "email",
    ]

    def get_queryset(self):
        # OPTIMIZACIÓN: Añadimos 'roles' y 'roles__permisos' para evitar consultas N+1 en el listado
        return User.objects.all().prefetch_related(
            "password_history", "roles", "roles__permisos"
        )

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def retrieve(self, request, pk):
        user = self.get_object(pk)
        user_serializer = self.get_serializer(user)
        data = {
            "msg": "OK",
            "data": user_serializer.data,
        }
        return Response(data, status=200)

    def create(self, request):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Registro creado correctamente", **serializer.data},
                status=201,
            )

        return Response(
            {"error": "Error al crear el registro", "errors": serializer.errors},
            status=400,
        )

    def partial_update(self, request, pk):
        print("partial update in progress")
        data = self.get_object(pk)

        serializer = self.get_serializer(data, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Registro actualizado correctamente"})

        return Response(
            {
                "error": "Error al actualizar el Registro",
                "errors": serializer.errors,
            },
            status=400,
        )

    @action(detail=False, methods=["PUT"], url_path="change-password")
    def change_password(self, request, pk=None):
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
        data: User = self.get_object(pk)
        serializer = self.get_serializer(
            data=request.data, context={"request": request}
        )

        if serializer.is_valid():
            data.set_password(serializer.validated_data["newPassword"])
            data.save()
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
        queryset = self.filter_queryset(
            User.objects.only("pk", "username").filter(is_active=True)
        )
        serializer = self.get_serializer(queryset, many=True)

        return Response(serializer.data)

    @action(detail=True, methods=["POST"], url_path="reset-default")
    def reset_default_password(self, request, pk=None):
        """Asigna una contraseña genérica por defecto."""
        user = self.get_object(pk)
        nuevo_pass = f"{user.username}Fluxus{user.id}"

        # Aplicamos la misma lógica que tenías en el admin
        user.set_password(nuevo_pass, check_history=False)
        user.save()

        return Response(
            {
                "message": "Contraseña reseteada correctamente",
                "new_password": nuevo_pass,
            },
            status=200,
        )

    @action(
        detail=True, methods=["POST"], url_path=r"restore-history/(?P<history_id>\d+)"
    )
    def restore_history(self, request, pk=None, history_id=None):
        """Restaura una contraseña desde el historial usando el history_id."""
        try:
            user = self.get_object(pk)
            history_item = PasswordHistory.objects.get(pk=history_id, user=user)

            if user.password:
                PasswordHistory.objects.create(user=user, password=user.password)

            # Restauramos el hash directo
            user.password = history_item.password
            user.password_last_changed = timezone.now()
            user.save()

            last_five = (
                PasswordHistory.objects.filter(user=user)
                .order_by("-date_created")
                .values_list("id", flat=True)[:5]
            )
            PasswordHistory.objects.filter(user=user).exclude(id__in=last_five).delete()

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
        """Genera un OTP de 6 dígitos, lo guarda en caché y lo envía por correo para desbloqueo."""
        email = request.data.get("email")

        if not email:
            return Response({"error": "El correo es obligatorio."}, status=400)

        # 1. Buscamos primero si el usuario existe con ese correo
        user = User.objects.filter(email=email).first()

        if not user:
            return Response(
                {"error": "No se encontró ninguna cuenta con este correo."}, status=404
            )

        # 2. Validamos estrictamente que su estatus sea SUSPENDIDA
        # Asumimos que user.estatus tiene el atributo 'name' como lo tenías en tu filter
        if not user.estatus or user.estatus.name.upper() != "SUSPENDIDA":
            return Response(
                {
                    "error": "No puedes continuar con este proceso porque la cuenta no se encuentra suspendida."
                },
                status=400,
            )

        # --- A PARTIR DE AQUÍ, ES SEGURO QUE EXISTE Y ESTÁ SUSPENDIDO ---

        # 1. Generamos el código de 6 dígitos (ej. "004829")
        codigo_otp = f"{random.randint(0, 999999):06d}"

        # 2. Creamos una llave única para este usuario
        cache_key = f"desbloqueo_otp_{email}"

        # 3. Guardamos en la caché por 600 segundos (10 minutos)
        cache.set(cache_key, codigo_otp, timeout=600)

        # 4. Enviamos el correo
        send_mail(
            subject="Código para desbloquear tu cuenta - Fluxus",
            message=f"Tu código de desbloqueo es: {codigo_otp}. Este código expirará en 10 minutos.",
            from_email=settings.EMAIL_HOST_USER,
            recipient_list=[email],
            fail_silently=False,
        )

        return Response(
            {"message": "Código de 6 dígitos enviado al correo."}, status=200
        )

    @action(detail=False, methods=["POST"], url_path="verify-unlock-code")
    def verify_unlock_code(self, request):
        email = request.data.get("email")
        codigo_ingresado = request.data.get("codigo")

        if not email or not codigo_ingresado:
            return Response(
                {"error": "El correo y el código son obligatorios."}, status=400
            )

        cache_key = f"desbloqueo_otp_{email}"
        codigo_guardado = cache.get(cache_key)

        if not codigo_guardado:
            return Response(
                {"error": "El código ha expirado o es inválido."}, status=400
            )
        if str(codigo_guardado) != str(codigo_ingresado):
            return Response({"error": "El código es incorrecto."}, status=400)

        try:
            user = User.objects.get(email=email)

            estatus_activo = Status.objects.filter(name__iexact="ACTIVO").first()

            if not estatus_activo:
                return Response(
                    {"error": "El estatus 'ACTIVO' no está configurado en el sistema."},
                    status=500,
                )

            user.estatus = estatus_activo
            user.save()
            cache.delete(cache_key)

            return Response(
                {
                    "message": "Cuenta desbloqueada exitosamente. El estatus ahora es ACTIVO."
                },
                status=200,
            )

        except User.DoesNotExist:
            return Response({"error": "Usuario no encontrado."}, status=404)
