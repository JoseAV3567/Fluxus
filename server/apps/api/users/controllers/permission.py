# -*- apps/api/users/views.py -*-
from rest_framework.decorators import action
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema

from apps.api.users.filters import PermissionFilter
from apps.api.users.models import Role, Permission  # Cambio a Permission
from apps.api.users.serializers import *
from apps.base.viewsets import GenericViewSet


@extend_schema(tags=["Permission"])
class PermissionController(GenericViewSet):
    model = Permission
    filterset_class = PermissionFilter
    # permission_classes = [IsAdminUser | OrReadSelect]
    serializers = {
        "default": PermissionSerializer,
        "select": PermissionSelectSerializer,
    }
    search_fields = [
        "id",
        "name",  # Antes nombre
    ]

    def list(self, request, *args, **kwargs):
        # -*- Retorna el listado de permisos paginado y filtrado -*-
        queryset = self.filter_queryset(self.get_queryset()).order_by('-id')
        page = self.paginate_queryset(queryset)

        serializer = self.get_serializer(page, many=True)
        return self.get_paginated_response(data=serializer.data)

    def retrieve(self, request, pk):
        # -*- Obtiene el detalle de un permiso específico por ID -*-
        instance = self.get_object(pk)
        serializer = self.get_serializer(instance)
        data = {
            "msg": "OK",
            "data": serializer.data,
        }
        return Response(data, status=200)

    def create(self, request):
        # -*- Lógica para registrar un nuevo permiso en el sistema -*-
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
        # -*- Permite actualizar campos específicos de un permiso -*-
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
        # -*- Endpoint optimizado para selectores (Dropdowns) de permisos activos -*-
        queryset = self.filter_queryset(
            Permission.objects.only("pk", "name").filter(status__name="ACTIVO")
        )
        serializer = self.get_serializer(queryset, many=True)

        return Response(serializer.data)
