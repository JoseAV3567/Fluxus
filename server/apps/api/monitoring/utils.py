import os
import tempfile
from datetime import date, timedelta
from django.utils import timezone
from django.utils.dateparse import parse_date
from apps.api.monitoring.models import *
from apps.api.monitoring.docs.reportTemHum import *


def generate_temperature_report_file(start_date_param, end_date_param):
    block_mapping = {"mañana": 0, "mediodia": 1, "tarde": 2}

    # -*- Lógica de fechas -*-
    if not start_date_param or not end_date_param:
        today = date.today()
        end_date_query = today
        calculated_date = today - timedelta(days=15)
        first_day_of_month = today.replace(day=1)

        if calculated_date < first_day_of_month:    
            start_date_query = first_day_of_month
        else:
            start_date_query = calculated_date
    else:
        start_date_query = parse_date(start_date_param)
        end_date_query = parse_date(end_date_param)

    # -*- Consulta con Django ORM -*-
    candidates = TemperatureHumidity.objects.filter(
        timestamp__date__range=(start_date_query, end_date_query),
        timestamp__hour__in=[7, 8, 11, 12, 16, 17],
    ).order_by("-timestamp")

    # -*- Algoritmo de selección y asignación de bloque horario -*-
    selected_records = {}

    for record in candidates:
        local_datetime = (
            timezone.localtime(record.timestamp)
            if timezone.is_aware(record.timestamp)
            else record.timestamp
        )

        record_date = local_datetime.date()
        record_hour = local_datetime.hour
        record_minute = local_datetime.minute

        record_dict = {
            "id": record.id,
            "temperatura": record.temperature,
            "humedad": record.humidity,
            "fecha_captura": record.timestamp.date(),
            "hora_captura": record.timestamp.time().strftime("%H:%M:%S"),
            "ubicacion": getattr(record, "locations", ""),
            "instrumento": getattr(record, "instruments", ""),
        }

        target_hour = None
        if record_hour in (7, 8):
            target_hour = 8
            record_dict["bloque_horario"] = "mañana"
        elif record_hour in (11, 12):
            target_hour = 12
            record_dict["bloque_horario"] = "mediodia"
        elif record_hour in (16, 17):
            target_hour = 17
            record_dict["bloque_horario"] = "tarde"

        if target_hour is None:
            continue

        current_minutes = (record_hour * 60) + record_minute
        target_minutes = target_hour * 60
        time_difference = abs(current_minutes - target_minutes)

        unique_key = (record_date, target_hour)

        if unique_key not in selected_records:
            selected_records[unique_key] = {
                "dist": time_difference,
                "data": record_dict,
            }
        else:
            if time_difference < selected_records[unique_key]["dist"]:
                selected_records[unique_key] = {
                    "dist": time_difference,
                    "data": record_dict,
                }

    # -*- Formateo de salida de los datos seleccionados -*-
    final_results = [value["data"] for value in selected_records.values()]

    final_results.sort(
        key=lambda item: (
            item["fecha_captura"],
            block_mapping.get(item["bloque_horario"], 0),
        ),
        reverse=True,
    )

    # -*- Generación del reporte Excel con ruta dinámica -*-
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))

    # -*- Construimos la ruta de forma dinámica asumiendo que este script está en el mismo nivel o cercano a 'templates' -*-
    template_path = os.path.join(
        BASE_DIR, "templates", "docs", "plantilla_reporte.xlsx"
    )

    file_descriptor, temp_output_path = tempfile.mkstemp(suffix=".xlsx")
    os.close(file_descriptor)

    # -*- Llamada a la función del Excel -*-
    print(final_results)
    generate_report_excel(
        ruta_destino=temp_output_path,
        ruta_plantilla=template_path,
        datos_json_str=final_results,
    )

    # -*- Retornamos la ruta del archivo generado y las fechas para nombrar la descarga -*-
    return temp_output_path, start_date_query, end_date_query
