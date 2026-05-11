from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from apps.base.viewsets import GenericViewSet
from apps.api.sample_reception.models import *
from apps.api.sample_reception.serializers import *
from apps.api.sample_reception.filters import *
from rest_framework.decorators import action
from apps.api.sample_reception.docs.SamplesReceptionLog import generate_excel_by_id
from django.http import FileResponse


@extend_schema(tags=["Sample-Reception-Logs"])
class SampleReceptionLogController(GenericViewSet):
    model = SampleReceptionLog
    filterset_class = SampleReceptionLogFilter
    search_fields = ["id", "sample__name"]
    serializers = {"default": SampleReceptionLogSerializer}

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

    def update(self, request, pk):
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

    # Este ya lo tenías, sirve por si en el futuro mandas un PATCH desde el front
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

    @action(
        detail=False,
        methods=["GET"],
        url_path=r"download-report-by-id/(?P<id_report>[^/.]+)",
        url_name="download-report-by-id",
    )
    def download_by_id(self, request, id_report=None):

        if not id_report:
            return Response(
                {"error": "Se requiere proporcionar un 'id' en los parámetros."},
                status=400,
            )

        # -*- Delegación de lógica a servicio externo -*-
        temp_output_path = generate_excel_by_id(id_report)

        if not temp_output_path:
            return Response(
                {"error": "No se pudo generar el formato de recepción de muestras."},
                status=500,
            )

        # -*- Retorno del archivo generado como descarga -*-
        excel_file = open(temp_output_path, "rb")

        # -*- El nombre de descarga del archivo -*-
        response = FileResponse(
            excel_file,
            as_attachment=True,
            filename=f"FA3-GT.061-J_Folio_{id_report}.xlsx",
        )

        return response
