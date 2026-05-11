import openpyxl
import tempfile
from pathlib import Path
from django.utils.timezone import localtime
from ..models import SampleReceptionLog


def generate_excel_by_id(report_id):
    archivo_plantilla = (
        Path(__file__).resolve().parent.parent / "templates" / "FA3GT061.xlsx"
    )

    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".xlsx")
    temp_output_path = temp_file.name
    temp_file.close()

    try:
        log = SampleReceptionLog.objects.prefetch_related("samples").get(pk=report_id)
        muestras = log.samples.all()

        workbook = openpyxl.load_workbook(str(archivo_plantilla))
        hoja = workbook.active

        # Iniciamos en la fila 3 (primer registro de "Sí")
        fila_actual = 3

        def asignar_valor(columna, valor, fila):
            celda = f"{columna}{fila}"
            try:
                hoja[celda] = valor
            except AttributeError as e:
                if "MergedCell" in str(e):
                    print(
                        f"⚠️ Aviso: La celda {celda} está combinada, se omitió su escritura."
                    )
                else:
                    raise e

        # --- Formateo idéntico al documento físico ---

        # 1. Fecha y Hora (Ej: 28/abr/26 \n 10:08)
        meses = {
            1: "ene",
            2: "feb",
            3: "mar",
            4: "abr",
            5: "may",
            6: "jun",
            7: "jul",
            8: "ago",
            9: "sep",
            10: "oct",
            11: "nov",
            12: "dic",
        }

        if log.reception_datetime:
            dt = localtime(log.reception_datetime)
            fecha_hora = f"{dt.day:02d}/{meses[dt.month]}/{str(dt.year)[-2:]}\n{dt.strftime('%H:%M')}"
        else:
            fecha_hora = "S/F"

        # 2. Determinar quién recibe
        receptor = log.receiving_user or ""
        if not receptor:
            if log.receiving_client:
                receptor = str(log.receiving_client)
            elif log.receiving_courier:
                receptor = log.receiving_courier

        # 3. Formateo de Cliente (Si tiene "ID - Nombre", lo partimos en dos líneas)
        cliente_str = (
            str(log.client).replace(" - ", "\n")
            if " - " in str(log.client)
            else str(log.client)
        )

        # 4. Llenar el Excel
        if not muestras.exists():
            # Caso sin muestras registradas
            asignar_valor("A", fecha_hora, fila_actual)
            asignar_valor("B", cliente_str, fila_actual)

            # Checkbox Solicitud Análisis
            fila_solicitud = fila_actual if log.analysis_request else fila_actual + 1
            asignar_valor("C", "X", fila_solicitud)

            asignar_valor("D", "Sin muestras registradas", fila_actual)
            asignar_valor(
                "F", "X", fila_actual + 1
            )  # Default 'No' coinciden si no hay muestra
            asignar_valor("G", log.delivering_user, fila_actual)
            asignar_valor("H", receptor, fila_actual)

            # Checkbox Aviso al cliente
            fila_aviso = fila_actual if log.send_email else fila_actual + 1
            asignar_valor("I", "X", fila_aviso)

            asignar_valor(
                "J", f"{log.folio}\n{log.notes or 'Sin observaciones'}", fila_actual
            )

        else:
            # Iterar sobre las muestras
            for muestra in muestras:
                # Formato de Muestra: genérico, dosis, forma, \n lote: X, cant unidad
                # Quitamos decimales a la cantidad si es un entero (ej: 5.00 -> 5)
                cant = (
                    int(muestra.quantity)
                    if muestra.quantity == int(muestra.quantity)
                    else muestra.quantity
                )
                descripcion_muestra = f"{muestra.generic_name}, {muestra.dose}, {muestra.pharmaceutical_form},\nlote: {muestra.batch}, {cant} {muestra.unit}"

                # Notas para la columna J
                notas_completas = f"{log.folio}"
                if log.notes:
                    notas_completas += f"\n{log.notes}"
                if muestra.notes:
                    notas_completas += f"\nMuestra: {muestra.notes}"

                # --- Asignación de Valores ---

                # Celdas combinadas (Siempre a fila_actual)
                asignar_valor("A", fecha_hora, fila_actual)
                asignar_valor("B", cliente_str, fila_actual)
                asignar_valor("D", descripcion_muestra, fila_actual)
                asignar_valor("G", log.delivering_user, fila_actual)
                asignar_valor("H", receptor, fila_actual)
                asignar_valor("J", notas_completas, fila_actual)

                # Checkboxes (Decidimos si va en la fila superior "Sí" o inferior "No")

                # Col C: Solicitud de análisis
                fila_solicitud = (
                    fila_actual if log.analysis_request else fila_actual + 1
                )
                asignar_valor("C", "X", fila_solicitud)

                # Col F: Coinciden Datos (Por defecto marcamos "Sí" en fila_actual)
                asignar_valor("F", "X", fila_actual)

                # Col I: Aviso al cliente
                fila_aviso = fila_actual if log.send_email else fila_actual + 1
                asignar_valor("I", "X", fila_aviso)

                # Avanzamos DOS filas para brincar al siguiente bloque de registro
                fila_actual += 2

        workbook.save(temp_output_path)
        return temp_output_path

    except SampleReceptionLog.DoesNotExist:
        print(f"❌ Error: No se encontró la bitácora de recepción con ID {report_id}.")
        return None
    except FileNotFoundError:
        print(f"❌ Error: No se encuentra '{archivo_plantilla}'.")
        return None
    except Exception as e:
        print(f"❌ Error inesperado: {e}")
        return None
