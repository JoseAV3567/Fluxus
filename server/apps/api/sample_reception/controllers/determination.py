from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from apps.base.viewsets import GenericViewSet
from apps.api.sample_reception.models import *
from apps.api.sample_reception.serializers import *
from apps.api.sample_reception.filters import *
from rest_framework.decorators import action


@extend_schema(tags=["Determinations"])
class DeterminationsController(GenericViewSet):
    model = Determination
    filterset_class = DeterminationsFilter
    search_fields = ["id", "name"]
    serializers = {
        "default": DeterminationsSerializer,
        "select": DeterminationsSelectSerializer,
    }

    def retrieve(self, request, pk=None):
        data = self.get_object(pk)
        serializer = self.get_serializer(data)
        return Response(serializer.data)

    def list(self, request):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def create(self, request):
        is_many = isinstance(request.data, list)
        serializer = self.get_serializer(data=request.data, many=is_many)
        if serializer.is_valid():
            serializer.save()

            if is_many:
                saved_ids = [item["id"] for item in serializer.data if "id" in item]
                return Response(
                    {
                        "message": "Registros creados correctamente",
                        "saved_ids": saved_ids,
                        "data": serializer.data,
                    },
                    status=200,
                )
            else:
                saved_id = serializer.data.get("id")
                return Response(
                    {
                        "message": "Registro creado correctamente",
                        "saved_ids": [saved_id] if saved_id else [],
                        **serializer.data,
                    },
                    status=200,
                )

        return Response(
            {"error": "Error al crear el registro", "errors": serializer.errors},
            status=400,
        )

    def update(self, request, pk=None):
        data = self.get_object(pk)

        serializer = self.get_serializer(data, data=request.data)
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

    @action(detail=False, url_name="select", methods=["get"], url_path="select")
    def select(self, request):
        queryset = self.filter_queryset(Determination.objects.only("pk", "name"))
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
