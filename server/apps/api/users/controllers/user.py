from django.contrib.auth.models import User
from rest_framework.decorators import action
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema

from apps.api.users.filters import UserFilter
from apps.api.users.models import User
from apps.api.users.serializers import *
from apps.base.viewsets import GenericViewSet
from django.utils import timezone
from apps.api.users.models import PasswordHistory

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
                "new_password": nuevo_pass
            },
            status=200
        )

    @action(detail=True, methods=["POST"], url_path=r"restore-history/(?P<history_id>\d+)")
    def restore_history(self, request, pk=None, history_id=None):
        """Restaura una contraseña desde el historial usando el history_id."""
        try:
            user = self.get_object(pk)
            history_item = PasswordHistory.objects.get(pk=history_id, user=user)

            # Guardamos la actual en el historial antes de pisarla
            if user.password:
                PasswordHistory.objects.create(user=user, password=user.password)

            # Restauramos el hash directo
            user.password = history_item.password
            user.password_last_changed = timezone.now()
            user.save()

            # Limpiamos el historial viejo (dejamos solo 5)
            last_five = PasswordHistory.objects.filter(user=user).order_by("-date_created").values_list("id", flat=True)[:5]
            PasswordHistory.objects.filter(user=user).exclude(id__in=last_five).delete()

            return Response({"message": "Contraseña restaurada exitosamente desde el historial"}, status=200)
            
        except PasswordHistory.DoesNotExist:
            return Response({"error": "El registro de historial no existe para este usuario"}, status=404)
        except Exception as e:
            return Response({"error": f"Error al restaurar: {str(e)}"}, status=400)