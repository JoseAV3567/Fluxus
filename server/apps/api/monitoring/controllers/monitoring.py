# apps/api/base/views.py (o controllers.py)
import os
import tempfile
import pandas as pd
from datetime import date, timedelta
from drf_spectacular.utils import extend_schema, OpenApiParameter
from drf_spectacular.types import OpenApiTypes

from rest_framework.response import Response
from rest_framework.decorators import action
from django.http import FileResponse
from django.utils import timezone
from django.utils.dateparse import parse_date
from drf_spectacular.utils import extend_schema

from apps.base.viewsets import GenericViewSet
from apps.api.monitoring.models import *
from apps.api.monitoring.serializers import *
from apps.api.monitoring.utils import *
from apps.api.monitoring.filters import *


# -*- Controlador de la tabla de temperatura y humedad -*-
@extend_schema(tags=["Temperature and Humidity"])
class TemperatureHumidityController(GenericViewSet):
    model = TemperatureHumidity
    filterset_class = TemperatureHumidityFilter
    search_fields = ["temperature", "humidity", "locations", "instruments"]
    serializers = {
        "default": TemperatureHumiditySerializer,
    }

    def retrieve(self, request, pk=None):
        # -*- Obtención de un registro único -*-
        data = self.get_object(pk)
        serializer = self.get_serializer(data)
        return Response(serializer.data)

    def list(self, request):
        # 1. Diccionario con los encabezados exactos que quieres enviar
        # (Quitamos 'timestamp' de aquí porque lo manejaremos manualmente abajo)
        mapeo_encabezados = {
            "id": "id",
            "temperature": "Temperatura (°C)",
            "humidity": "Humedad Relativa (%)",
            "locations": "Ubicación (Sitio)",
            "instruments": "Instrumentos / Sensores",
        }

        # 2. Función auxiliar para renombrar las llaves y separar la fecha/hora
        def aplicar_encabezados(datos_originales):
            datos_transformados = []

            for item in datos_originales:
                nuevo_item = {}
                for key, value in item.items():
                    if key == "timestamp" and value:
                        # Limpiamos la 'T' y la 'Z' del formato ISO
                        valor_limpio = str(value).replace("T", " ").replace("Z", "")
                        partes = valor_limpio.split(" ")

                        nuevo_item["Fecha"] = partes[
                            0
                        ]  # Guarda solo la fecha (YYYY-MM-DD)

                        if len(partes) > 1:
                            hora_sucia = partes[1]

                            # 1. Quitamos los milisegundos si los hay (.123456)
                            hora = hora_sucia.split(".")[0]
                            # 2. Quitamos el offset negativo (-06:00) o positivo (+02:00)
                            hora_limpia = hora.split("-")[0].split("+")[0]

                            nuevo_item["Hora"] = hora_limpia
                        else:
                            nuevo_item["Hora"] = ""
                    else:
                        # Si no es timestamp, aplicamos el mapeo normal
                        nuevo_clave = mapeo_encabezados.get(key, key)
                        nuevo_item[nuevo_clave] = value

                datos_transformados.append(nuevo_item)

            return datos_transformados

        queryset = self.filter_queryset(self.get_queryset()).order_by("-timestamp")

        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            datos_transformados = aplicar_encabezados(serializer.data)
            return self.get_paginated_response(datos_transformados)

        serializer = self.get_serializer(queryset, many=True)
        datos_transformados = aplicar_encabezados(serializer.data)
        return Response(datos_transformados)

    def create(self, request):
        # -*- Creación de un nuevo registro -*-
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
        # -*- Actualización de un registro existente -*-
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
        # -*- Eliminación de un registro -*-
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

    @extend_schema(
        parameters=[
            OpenApiParameter(
                name="location",
                type=OpenApiTypes.STR,
                location=OpenApiParameter.PATH,
                description="Nombre de la ubicación para filtrar los registros",
            )
        ]
    )
    @action(
        detail=False,
        methods=["GET"],
        url_path=r"select-by-location/(?P<location>[^/.]+)",
        url_name="select-by-location",
    )
    def select_by_location(self, request, location=None):
        # -*- Búsqueda de registros filtrados por ubicación -*-
        if not location:
            return Response(
                {"error": "Debe proporcionar una ubicación en la URL."},
                status=400,
            )
        queryset = self.get_queryset().filter(locations__icontains=location)
        if not queryset.exists():
            return Response(
                {"message": f"No se encontraron registros para: {location}"},
                status=400,
            )
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(
        detail=False,
        methods=["GET"],
        url_path=r"download-report-by-date",
        url_name="download-report-by-date",
    )
    def download_by_date(self, request):
        # -*- Obtención de parámetros de la URL -*-
        start_date_param = request.query_params.get("start_date")
        end_date_param = request.query_params.get("end_date")

        # -*- Delegación de lógica a servicio externo -*-
        temp_output_path, start_date, end_date = generate_temperature_report_file(
            start_date_param, end_date_param
        )

        # -*- Retorno del archivo generado como descarga -*-
        excel_file = open(temp_output_path, "rb")

        # -*- El nombre de descarga del archivo configurado en español -*-
        response = FileResponse(
            excel_file,
            as_attachment=True,
            filename=f"Reporte_Temperaturas_{start_date}_al_{end_date}.xlsx",
        )

        return response
