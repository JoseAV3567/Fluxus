from django.contrib.auth.models import User
from rest_framework.decorators import action
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema

from apps.api.users.filters import UserFilter
from apps.api.users.models import User
from apps.api.users.serializers import *
from apps.base.viewsets import GenericViewSet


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
        # El prefetch_related carga todo el historial de contraseñas en 1 sola consulta extra
        return User.objects.all().prefetch_related("password_history")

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
                "errors": "Error al actualizar la contraseña",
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

            print(serializer.validated_data["newPassword"])
            data.save()
            return Response(
                {
                    "message": "Contraseña actualizada correctamente",
                    **serializer.data,
                }
            )
        return Response(
            {
                "errors": "Error al actualizar el registro",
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

    # @action(
    #     detail=False,
    #     url_name="password-encrypt",
    #     methods=["GET"],
    #     url_path="password-encrypt",
    # )
    # def PASSWORD(self, request):
    #     data = User.objects.all()

    #     # for item in data:
    #     #     usuario = User.objects.get(username=item.username)
    #     #     usuario.set_password(item.password)
    #     #     usuario.save()
    #     # users = User.objects.filter(roles=None)
    #     # for user in users:
    #     #     if user.username != "admin":
    #     #         alumno_role = Role.objects.get(name="ALUMNO")
    #     #         user.roles.add(alumno_role)

    #     return Response("exito papu")
