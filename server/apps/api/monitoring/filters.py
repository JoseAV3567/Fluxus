from django_filters import rest_framework as filters
from itertools import groupby
from django.utils import timezone
from .models import TemperatureHumidity


class TemperatureHumidityFilter(filters.FilterSet):
    # --- NUEVOS FILTROS DE FECHA ---
    # Usamos timestamp__date para que coincida perfecto con el formato YYYY-MM-DD de los inputs de React
    start_date = filters.DateFilter(
        field_name="timestamp__date", lookup_expr="gte", label="Fecha de inicio"
    )
    end_date = filters.DateFilter(
        field_name="timestamp__date", lookup_expr="lte", label="Fecha de fin"
    )

    BLOQUES_CHOICES = (
        ("mañana", "Mañana (Solo el más cercano a las 8:00)"),
        ("mediodia", "Mediodía (Solo el más cercano a las 12:00)"),
        ("tarde", "Tarde (Solo el más cercano a las 17:00)"),
        ("todos", "Los 3 registros diarios (8, 12 y 17)"),
    )

    bloque = filters.ChoiceFilter(
        choices=BLOQUES_CHOICES,
        method="filter_by_bloque_cercano",
        label="Bloque Horario (Representativos)",
    )

    class Meta:
        model = TemperatureHumidity
        fields = ["locations", "instruments"]

    def filter_by_bloque_cercano(self, queryset, name, value):
        # 1. Definimos qué horas vamos a buscar según la opción elegida
        if value == "mañana":
            target_hours = [7, 8]
        elif value == "mediodia":
            target_hours = [11, 12]
        elif value == "tarde":
            target_hours = [16, 17]
        elif value == "todos":
            target_hours = [7, 8, 11, 12, 16, 17]
        else:
            return queryset

        # 2. El queryset que llega AQUÍ ya viene filtrado por start_date y end_date
        # (si el usuario los mandó en la URL). Solo le agregamos el filtro de las horas objetivo.
        candidatos = queryset.filter(timestamp__hour__in=target_hours)

        # Usamos .values() para traer SOLO el ID y la fecha, ahorrando muchísima RAM
        datos = list(candidatos.values("id", "timestamp").order_by("-timestamp"))
        selected_ids = []

        # Función auxiliar para manejar la zona horaria
        def get_local_dt(dt):
            return timezone.localtime(dt) if timezone.is_aware(dt) else dt

        # 3. Agrupamos por día y sacamos el más cercano
        # Agrupamos por la fecha local
        for fecha, grupo in groupby(
            datos, key=lambda r: get_local_dt(r["timestamp"]).date()
        ):
            registros = list(grupo)

            # Buscamos Mañana (Objetivo: 8:00 -> 480 minutos)
            if value in ["mañana", "todos"]:
                m = [
                    r for r in registros if get_local_dt(r["timestamp"]).hour in (7, 8)
                ]
                if m:
                    cercano = min(
                        m,
                        key=lambda r: abs(
                            (
                                get_local_dt(r["timestamp"]).hour * 60
                                + get_local_dt(r["timestamp"]).minute
                            )
                            - 480
                        ),
                    )
                    selected_ids.append(cercano["id"])

            # Buscamos Mediodía (Objetivo: 12:00 -> 720 minutos)
            if value in ["mediodia", "todos"]:
                md = [
                    r
                    for r in registros
                    if get_local_dt(r["timestamp"]).hour in (11, 12)
                ]
                if md:
                    cercano = min(
                        md,
                        key=lambda r: abs(
                            (
                                get_local_dt(r["timestamp"]).hour * 60
                                + get_local_dt(r["timestamp"]).minute
                            )
                            - 720
                        ),
                    )
                    selected_ids.append(cercano["id"])

            # Buscamos Tarde (Objetivo: 17:00 -> 1020 minutos)
            if value in ["tarde", "todos"]:
                t = [
                    r
                    for r in registros
                    if get_local_dt(r["timestamp"]).hour in (16, 17)
                ]
                if t:
                    cercano = min(
                        t,
                        key=lambda r: abs(
                            (
                                get_local_dt(r["timestamp"]).hour * 60
                                + get_local_dt(r["timestamp"]).minute
                            )
                            - 1020
                        ),
                    )
                    selected_ids.append(cercano["id"])

        # 4. Retornamos el queryset final filtrado SOLO con los IDs ganadores
        return queryset.filter(id__in=selected_ids).order_by("-timestamp")
