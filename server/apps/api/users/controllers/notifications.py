# -*- apps/api/users/views_roles.py -*-
from rest_framework.decorators import action
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema

from apps.api.users.filters import NotificationFilter
from apps.api.users.models import *
from apps.api.users.serializers import *
from apps.base.viewsets import GenericViewSet


@extend_schema(tags=["Notifications"])
class NotificationController(GenericViewSet):
    model = Notification
    filterset_class = NotificationFilter
    # permission_classes = [IsAdminUser | OrReadSelect]
    serializers = {
        "default": NotificationSerializer,
        # "select": NotificationSelectSerializer,
    }
    search_fields = [
        "id",
        "title",
    ]

    def list(self, request, *args, **kwargs):
        # -*- Obtiene el listado de roles con soporte para paginación y filtros -*-
        queryset = self.filter_queryset(self.get_queryset())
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
        print(request.data)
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

    @action(detail=False, methods=["get"], url_path="by-id/(?P<user_id>\d+)")
    def select(self, request, user_id=None):
        # -*- Endpoint para cargar selectores con roles en estado activo -*-
        print(user_id)
        queryset = self.filter_queryset(Notification.objects.filter(user__pk=user_id))
        serializer = self.get_serializer(queryset, many=True)

        return Response(serializer.data)
