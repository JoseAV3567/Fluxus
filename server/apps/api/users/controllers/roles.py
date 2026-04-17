# -*- apps/api/users/views_roles.py -*-
from rest_framework.decorators import action
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema

from apps.api.users.filters import RolesFilter
from apps.api.users.models import Role
from apps.api.users.serializers import RoleSerializer, RoleSelectSerializer
from apps.base.viewsets import GenericViewSet


@extend_schema(tags=["Roles"])
class RoleController(GenericViewSet):
    model = Role
    filterset_class = RolesFilter
    # permission_classes = [IsAdminUser | OrReadSelect]
    serializers = {
        "default": RoleSerializer,
        "select": RoleSelectSerializer,
    }
    search_fields = [
        "id",
        "name",
    ]

    def list(self, request, *args, **kwargs):
        # -*- Obtiene el listado de roles con soporte para paginación y filtros -*-
        queryset = self.filter_queryset(self.get_queryset()).order_by("-id")
        page = self.paginate_queryset(queryset)

        serializer = self.get_serializer(page, many=True)
        return self.get_paginated_response(data=serializer.data)

    def retrieve(self, request, pk):
        # -*- Recupera la información detallada de un rol específico -*-
        instance = self.get_object(pk)
        role_serializer = self.get_serializer(instance)
        data = {
            "msg": "OK",
            "data": role_serializer.data,
        }
        return Response(data, status=200)

    def create(self, request):
        # -*- Crea un nuevo rol validando los datos de entrada -*-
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
        # -*- Actualización parcial de los atributos de un rol -*-
        instance = self.get_object(pk)
        serializer = self.get_serializer(instance, data=request.data, partial=True)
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

    @action(detail=False, url_name="select", methods=["get"], url_path="select")
    def select(self, request):
        # -*- Endpoint para cargar selectores con roles en estado activo -*-
        queryset = self.filter_queryset(
            Role.objects.only("pk", "name").filter(status__name="ACTIVO")
        )
        serializer = self.get_serializer(queryset, many=True)

        return Response(serializer.data)
