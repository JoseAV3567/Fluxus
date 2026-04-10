from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import action

from apps.base.viewsets import GenericViewSet
from apps.api.roster.models import Department
from apps.api.roster.serializers import DepartmentSelectSerializer, DepartmentSerializer
from apps.api.roster.filters import DepartmentFilter


@extend_schema(tags=["Department"])
class DepartmentController(GenericViewSet):
    model = Department
    filterset_class = DepartmentFilter
    search_fields = ["id", "name", "description"]
    serializers = {
        "default": DepartmentSerializer,
        "select": DepartmentSelectSerializer,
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

    def update(self, request, pk=None):
        data = self.get_object(pk)
        serializer = self.get_serializer(data, data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Registro actualizado correctamente"})

        return Response(
            {
                "error": "Error al actualizar el registro",
                "errors": serializer.errors,
            },
            status=400,
        )

    def destroy(self, request, pk=None):
        data = self.get_object(pk)
        try:
            data.delete()
            return Response({"message": "Registro eliminado correctamente"})
        except Exception:
            return Response(
                {
                    "error": "No se puede eliminar el registro porque está siendo utilizado en algún lado"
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
        queryset = self.filter_queryset(Department.objects.only("pk", "name"))
        serializer = self.get_serializer(queryset, many=True)

        return Response(serializer.data)
