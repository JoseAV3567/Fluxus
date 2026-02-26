# apps/api/base/views.py (o controllers.py)
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema, extend_schema_view
from rest_framework.decorators import action

from rest_framework.response import Response
from apps.api.base.viewsets import GenericViewSet

from apps.api.monitoring.models import *
from apps.api.monitoring.serializers import *


# -*- Controlador de la tambla de temperatura y humedad -*-
@extend_schema(tags=["Temperature and Humidity"])
class TemperatureHumidityController(GenericViewSet):
    model = TemperatureHumidity
    search_fields = ["temperature", "humidity", "locations", "instruments"]
    serializers = {
        "default": TemperatureHumiditySerializer,
    }

    def retrieve(self, request, pk=None):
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
                    # CORRECCIÓN: Si la llave es timestamp, la separamos en dos
                    if key == "timestamp" and value:
                        # Limpiamos la 'T' y la 'Z' del formato ISO (ej. 2024-05-20T15:30:00Z)
                        valor_limpio = str(value).replace("T", " ").replace("Z", "")
                        partes = valor_limpio.split(" ")

                        nuevo_item["Fecha"] = partes[
                            0
                        ]  # Guarda solo la fecha (YYYY-MM-DD)
                        # Guarda la hora, quitando milisegundos si los hay (HH:MM:SS)
                        nuevo_item["Hora"] = (
                            partes[1].split(".")[0] if len(partes) > 1 else ""
                        )
                    else:
                        # Si no es timestamp, aplicamos el mapeo normal
                        nuevo_clave = mapeo_encabezados.get(key, key)
                        nuevo_item[nuevo_clave] = value

                datos_transformados.append(nuevo_item)

            return datos_transformados

        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            # 3. Transformamos los datos paginados
            datos_transformados = aplicar_encabezados(serializer.data)
            return self.get_paginated_response(datos_transformados)

        serializer = self.get_serializer(queryset, many=True)
        # 4. Transformamos los datos sin paginar
        datos_transformados = aplicar_encabezados(serializer.data)
        return Response(datos_transformados)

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

    @action(
        detail=False,
        methods=["GET"],
        url_path=r"select-by-location/(?P<location>[^/.]+)",
        url_name="select-by-location",
    )
    def select_by_location(self, request, location=None):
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
