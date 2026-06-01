import openpyxl
from openpyxl.styles import Font
import tempfile
from io import BytesIO
from openpyxl.drawing.image import Image as ExcelImage
from pathlib import Path
from django.utils.timezone import localtime

from ..models import SampleReceptionLog


def generate_excel_by_date_range(start_date, end_date):
    template_file = (
        Path(__file__).resolve().parent.parent / "templates" / "FA3GT061.xlsx"
    )

    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".xlsx")
    temp_output_path = temp_file.name
    temp_file.close()

    try:
        logs = (
            SampleReceptionLog.objects.prefetch_related("samples")
            .filter(reception_datetime__date__range=[start_date, end_date])
            .order_by("reception_datetime")
        )

        if not logs.exists():
            return None

        data_rows = []

        months = {
            1: "Ene",
            2: "Feb",
            3: "Mar",
            4: "Abr",
            5: "May",
            6: "Jun",
            7: "Jul",
            8: "Ago",
            9: "Sep",
            10: "Oct",
            11: "Nov",
            12: "Dic",
        }

        for log in logs:
            if log.reception_datetime:
                dt = localtime(log.reception_datetime)
                date_time = (
                    f"{dt.day:02d}/{months[dt.month]}/{str(dt.year)[-2:]}"
                    f"\n{dt.strftime('%H:%M')}"
                )
            else:
                date_time = "S/F"

            receiver = log.receiving_user or "S/R"
            delivering = log.delivering_user or "S/E"

            client_str = (
                str(log.client).replace(" - ", "\n")
                if " - " in str(log.client)
                else str(log.client)
            )

            samples_list = log.samples.all()

            if not samples_list.exists():
                full_notes = "Folio: S/F"

                if log.Category:
                    full_notes += f"\nDestino: {log.Category}"

                if log.notes:
                    full_notes += f"\nNotas: {log.notes}"

                data_rows.append(
                    {
                        "date_time": date_time,
                        "client_str": client_str,
                        "sample_description": "Sin muestras registradas",
                        "delivering_user": delivering,
                        "receiver": receiver,
                        "full_notes": full_notes,
                        "analysis_request": log.analysis_request,
                        "send_email": log.send_email,
                        "match_data": False,
                    }
                )
            else:
                for sample in samples_list:
                    qty = (
                        int(sample.quantity)
                        if sample.quantity == int(sample.quantity)
                        else sample.quantity
                    )

                    pharm_form = (
                        sample.pharmaceutical_form.name
                        if sample.pharmaceutical_form
                        else "S/F"
                    )

                    sample_description = (
                        f"{sample.generic_name}, {sample.dose}, {pharm_form}, "
                        f"lote: {sample.batch}, {qty} {sample.unit}"
                    )

                    full_notes = f"Folio: {sample.folio}"

                    if log.Category:
                        full_notes += f"\nDestino: {log.Category}"

                    if log.notes:
                        full_notes += f"\nGeneral: {log.notes}"

                    if sample.notes:
                        full_notes += f"\nMuestra: {sample.notes}"

                    data_rows.append(
                        {
                            "date_time": date_time,
                            "client_str": client_str,
                            "sample_description": sample_description,
                            "delivering_user": delivering,
                            "receiver": receiver,
                            "full_notes": full_notes,
                            "analysis_request": log.analysis_request,
                            "send_email": log.send_email,
                            "match_data": True,
                        }
                    )

        workbook = openpyxl.load_workbook(str(template_file))
        base_sheet = workbook.active
        base_sheet.title = "Pág 1"

        needed_pages = max(1, (len(data_rows) + 9) // 10)
        sheets = [base_sheet]

        for i in range(1, needed_pages):
            new_sheet = workbook.copy_worksheet(base_sheet)
            new_sheet.title = f"Pág {i + 1}"

            for image in base_sheet._images:
                if hasattr(image.ref, "getvalue"):
                    img_bytes = image.ref.getvalue()
                else:
                    image.ref.seek(0)
                    img_bytes = image.ref.read()
                    image.ref.seek(0)

                new_image = ExcelImage(BytesIO(img_bytes))
                new_image.width = image.width
                new_image.height = image.height
                new_sheet.add_image(new_image, image.anchor)

            sheets.append(new_sheet)

        arial_9_font = Font(name="Arial", size=9)

        def assign_value(active_sheet, column, value, row):
            cell = f"{column}{row}"

            try:
                active_sheet[cell] = value
                active_sheet[cell].font = arial_9_font
            except AttributeError as e:
                if "MergedCell" in str(e):
                    print(f"⚠️ Aviso: La celda {cell} está combinada.")
                else:
                    raise e

        for page_idx, current_sheet in enumerate(sheets):
            start_idx = page_idx * 10
            end_idx = start_idx + 10
            chunk = data_rows[start_idx:end_idx]

            current_row = 3

            for data in chunk:
                assign_value(current_sheet, "A", data["date_time"], current_row)
                assign_value(current_sheet, "B", data["client_str"], current_row)
                assign_value(
                    current_sheet, "D", data["sample_description"], current_row
                )
                assign_value(current_sheet, "G", data["delivering_user"], current_row)
                assign_value(current_sheet, "H", data["receiver"], current_row)
                assign_value(current_sheet, "J", data["full_notes"], current_row)

                request_row = (
                    current_row if data["analysis_request"] else current_row + 1
                )
                assign_value(current_sheet, "C", "X", request_row)

                match_row = current_row if data["match_data"] else current_row + 1
                assign_value(current_sheet, "F", "X", match_row)

                notice_row = current_row if data["send_email"] else current_row + 1
                assign_value(current_sheet, "I", "X", notice_row)

                current_row += 2

        workbook.save(temp_output_path)
        return temp_output_path

    except FileNotFoundError:
        print(f"❌ Error: No se encuentra '{template_file}'.")
        return None

    except Exception as e:
        print(f"❌ Error inesperado: {e}")
        return None
