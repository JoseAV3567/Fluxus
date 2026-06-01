from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import action

from apps.base.viewsets import GenericViewSet
from apps.api.client.models import Client
from apps.api.client.serializers import ClientSerializer, ClientSelectSerializer
from apps.api.client.filters import ClientFilter


@extend_schema(tags=["Client"])
class ClientController(GenericViewSet):
    model = Client
    filterset_class = ClientFilter
    search_fields = ["id", "name", "email", "phone", "category"]
    serializers = {"default": ClientSerializer, "select": ClientSelectSerializer}

    def retrieve(self, request, pk=None):
        data = self.get_object(pk)
        serializer = self.get_serializer(data)
        return Response(serializer.data)

    def list(self, request):
        queryset = self.filter_queryset(self.get_queryset()).order_by("-id")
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
                {"message": "Cliente creado correctamente", **serializer.data},
                status=201,
            )
        return Response(
            {"error": "Error al crear el cliente", "errors": serializer.errors},
            status=400,
        )

    def update(self, request, pk=None):
        data = self.get_object(pk)
        serializer = self.get_serializer(data, data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Cliente actualizado correctamente"})

        return Response(
            {"error": "Error al actualizar el cliente", "errors": serializer.errors},
            status=400,
        )

    def partial_update(self, request, pk):
        data = self.get_object(pk)
        serializer = self.get_serializer(data, data=request.data, partial=True)

        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Cliente actualizado correctamente"})

        return Response(
            {"error": "Error al actualizar el cliente", "errors": serializer.errors},
            status=400,
        )

    @action(detail=False, url_name="select", methods=["get"], url_path="select")
    def select(self, request):
        queryset = self.filter_queryset(Client.objects.only("pk", "name"))
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, url_name="last-folio", methods=["get"], url_path="last-folio")
    def last_folio(
        self,
        request,
    ):
        last_client = Client.objects.order_by("-id").first()
        last_folio = last_client.folio if last_client else None
        return Response({"folio": int(last_folio) + 1})
