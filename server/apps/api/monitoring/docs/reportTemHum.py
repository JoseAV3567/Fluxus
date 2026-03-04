import os
import shutil
import json
import openpyxl
from datetime import datetime, timedelta
import io

# --- ESTILOS Y GRÁFICOS GENERALES ---
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.chart import ScatterChart, Reference, Series, LineChart
from openpyxl.chart.label import DataLabelList
from openpyxl.chart.text import RichText
from openpyxl.drawing.text import Paragraph, ParagraphProperties, CharacterProperties
from openpyxl.chart.shapes import GraphicalProperties
from openpyxl.drawing.line import LineProperties
from openpyxl.chart.axis import ChartLines
from openpyxl.drawing.image import Image

# --- IMPORTS ESPECÍFICOS PARA POSICIONAMIENTO POR CM Y ANCLAJE ---
from openpyxl.drawing.spreadsheet_drawing import (
    OneCellAnchor,
    TwoCellAnchor,
    AnchorMarker,
    XDRPositiveSize2D,
)
from openpyxl.drawing.image import Image
from openpyxl.drawing.spreadsheet_drawing import AnchorMarker, TwoCellAnchor


def insertar_imagen_por_coordenadas_exactas(hoja, ruta_imagen):
    img = Image(ruta_imagen)

    CM_A_EMU = 360000
    offset_x_inicio = int(
        1.5 * CM_A_EMU
    )  # 1.5 cm a la derecha desde el borde de la celda
    offset_y_inicio = int(
        0.8 * CM_A_EMU
    )  # 0.8 cm hacia abajo desde el borde de la celda

    _from = AnchorMarker(
        col=2,  # Columna C
        colOff=offset_x_inicio,
        row=12,  # Fila 13
        rowOff=offset_y_inicio,
    )
    ancho_img_cm = 5.0
    alto_img_cm = 5.0

    _to = AnchorMarker(
        col=2,
        colOff=offset_x_inicio + int(ancho_img_cm * CM_A_EMU),
        row=12,
        rowOff=offset_y_inicio + int(alto_img_cm * CM_A_EMU),
    )

    # Anclaje de dos celdas (permite controlar el tamaño exacto del recuadro)
    img.anchor = TwoCellAnchor(_from=_from, to=_to)

    hoja.add_image(img)


# -----------------------------------------------------------------------------

MESES_NOMBRES = {
    1: "Enero",
    2: "Febrero",
    3: "Marzo",
    4: "Abril",
    5: "Mayo",
    6: "Junio",
    7: "Julio",
    8: "Agosto",
    9: "Septiembre",
    10: "Octubre",
    11: "Noviembre",
    12: "Diciembre",
}

COLUMNAS_REGISTROS = {
    1: "D",
    2: "E",
    3: "F",
    4: "G",
    5: "H",
    6: "I",
    7: "J",
    8: "K",
    9: "L",
    10: "M",
    11: "N",
    12: "O",
    13: "P",
    14: "Q",
    15: "R",
    16: "S",
    17: "T",
    18: "U",
    19: "V",
    20: "W",
    21: "X",
    22: "Y",
    23: "Z",
    24: "AA",
    25: "AB",
    26: "AC",
    27: "AD",
    28: "AE",
    29: "AF",
    30: "AG",
    31: "AH",
    32: "AI",
    33: "AJ",
    34: "AK",
    35: "AL",
    36: "AM",
    37: "AN",
    38: "AO",
    39: "AP",
    40: "AQ",
    41: "AR",
    42: "AS",
    43: "AT",
    44: "AU",
    45: "AV",
    46: "AW",
    47: "AX",
    48: "AY",
}


def generate_report_excel(ruta_plantilla: str, ruta_destino: str, datos_json_str: str):
    """
    Genera un reporte Excel con gráfica bloqueada, posicionada en C13
    y con tamaño definido en CENTÍMETROS.
    """

    # --- VALIDACIÓN INICIAL ---
    if not os.path.exists(ruta_plantilla):
        raise FileNotFoundError(f"No se encontró la plantilla en: {ruta_plantilla}")

    if not os.path.exists(ruta_plantilla):
        raise FileNotFoundError(f"No se encontró la plantilla en: {ruta_plantilla}")

    # Parseo seguro de JSON (por si ya llega como lista)
    if isinstance(datos_json_str, str):
        lista_registros = json.loads(datos_json_str)
    else:
        lista_registros = datos_json_str

    lista_registros.sort(key=lambda x: x["fecha_captura"])

    # --- LÓGICA NUEVA: DETECTAR MEMORIA RAM VS DISCO ---
    es_memoria = hasattr(ruta_destino, "write") and hasattr(ruta_destino, "seek")

    if es_memoria:
        # Si es para el email (RAM), copiamos los bits manualmente
        with open(ruta_plantilla, "rb") as f:
            ruta_destino.write(f.read())
        ruta_destino.seek(0)
        libro = openpyxl.load_workbook(ruta_destino)
    else:
        # Si es ruta de archivo normal (Disco)
        shutil.copyfile(ruta_plantilla, ruta_destino)
        libro = openpyxl.load_workbook(ruta_destino)

    # hoja = libro.active
    hoja = libro.active

    # -------------------------------------------------------------------------
    # 1. ESTILOS Y CABECERAS
    # -------------------------------------------------------------------------
    fuente_datos = Font(name="Arial", size=24)
    alineacion_centrada = Alignment(
        textRotation=90, horizontal="center", vertical="center"
    )
    espaciado_relleno = " " * 14
    relleno_negro = PatternFill(
        start_color="000000", end_color="000000", fill_type="solid"
    )

    hoja["AI8"] = f"{espaciado_relleno}NA{espaciado_relleno}"
    hoja["AI8"].font = fuente_datos
    hoja["AS2"] = "CÓDIGO: IN-384"
    hoja["AK4"] = "LABORATORIO: NA"
    hoja["AK5"] = "AREA: SITE"
    hoja["AK6"] = "VIGENCIA DE CALIBRACIÓN: JUNIO/2026"
    hoja["D37"].fill = relleno_negro

    if not lista_registros:
        libro.save(ruta_destino)
        return ruta_destino

    # -------------------------------------------------------------------------
    # 2. PROCESAMIENTO DE FECHAS Y DATOS
    # -------------------------------------------------------------------------

    raw_fecha = lista_registros[0]["fecha_captura"]
    if isinstance(raw_fecha, str):
        fecha_inicio_obj = datetime.strptime(raw_fecha, "%Y-%m-%d")
    else:
        fecha_inicio_obj = datetime(raw_fecha.year, raw_fecha.month, raw_fecha.day)

    columnas_base_letras = [
        "D",
        "G",
        "J",
        "M",
        "P",
        "S",
        "V",
        "Y",
        "AB",
        "AE",
        "AH",
        "AK",
        "AN",
        "AQ",
        "AT",
        "AW",
    ]

    # Llenado de cabeceras de días
    for i, letra in enumerate(columnas_base_letras):
        nueva_fecha = fecha_inicio_obj + timedelta(days=i)
        hoja[f"{letra}10"] = f"{nueva_fecha.day:02d}"

    mapeo_bloque = {"mañana": 0, "mediodia": 1, "tarde": 2}

    for registro in lista_registros:
        # NUEVA LÓGICA COMPATIBLE:
        raw_fecha_reg = registro["fecha_captura"]
        if isinstance(raw_fecha_reg, str):
            fecha_reg = datetime.strptime(raw_fecha_reg, "%Y-%m-%d")
        else:
            fecha_reg = datetime(
                raw_fecha_reg.year, raw_fecha_reg.month, raw_fecha_reg.day
            )

        diferencia_dias = (fecha_reg - fecha_inicio_obj).days
        # print(fecha_reg)
        # print(diferencia_dias)

        if 0 <= diferencia_dias < len(columnas_base_letras):
            bloque = registro.get("bloque_horario", "mañana")
            offset = mapeo_bloque.get(bloque, 0)
            indice_columna = (diferencia_dias * 3) + offset + 1

            # print(indice_columna)

            if indice_columna in COLUMNAS_REGISTROS:
                col_letra = COLUMNAS_REGISTROS[indice_columna]
                hora_limpia = str(registro["hora_captura"])
                # print(hora_limpia)

                try:
                    val_temp = float(registro["temperatura"])
                    val_hum = float(registro["humedad"])
                except (ValueError, TypeError):
                    val_temp = 0
                    val_hum = 0

                # Llenado de celdas
                celdas_valores = {
                    "11": (hora_limpia, None),
                    "29": (val_temp, None),
                    "58": (val_hum, None),
                    "59": ("JVE", None),
                }

                for fila, (valor, _) in celdas_valores.items():
                    celda = hoja[f"{col_letra}{fila}"]
                    celda.value = valor
                    celda.font = fuente_datos
                    celda.alignment = alineacion_centrada

        # Actualizar Mes y Año en el reporte
        hoja["D8"] = (
            f"{espaciado_relleno}{MESES_NOMBRES[fecha_reg.month]}{espaciado_relleno}"
        )
        hoja["T8"] = f"{espaciado_relleno}{fecha_reg.year}{espaciado_relleno}"

    # -------------------------------------------------------------------------
    # 3. CONFIGURACIÓN COMPARTIDA DE GRÁFICAS (Propiedades de Fuente)
    # -------------------------------------------------------------------------
    font_props_lbl = CharacterProperties(sz=2200, b=False)
    font_props_axis = CharacterProperties(sz=1800, b=False)

    # -------------------------------------------------------------------------
    # 4. GRÁFICA DE TEMPERATURA
    # -------------------------------------------------------------------------
    chart = LineChart()
    chart.title = None
    chart.displayBlanksAs = "span"
    chart.legend = None

    y_values = Reference(hoja, min_col=4, min_row=29, max_col=51)
    x_values = Reference(hoja, min_col=4, min_row=12, max_col=51)

    serie_temp = Series(y_values, title="Temperatura")
    serie_temp.marker.symbol = "circle"
    serie_temp.graphicalProperties.line.noFill = False

    # Etiquetas de datos
    serie_temp.dLbls = DataLabelList()
    serie_temp.dLbls.showVal = True
    serie_temp.dLbls.showCatName = False
    serie_temp.dLbls.showSerName = False
    serie_temp.dLbls.showLegendKey = False
    serie_temp.dLbls.dLblPos = "t"
    serie_temp.dLbls.txPr = RichText(
        p=[
            Paragraph(
                pPr=ParagraphProperties(defRPr=font_props_lbl),
                endParaRPr=font_props_lbl,
            )
        ]
    )

    chart.series.append(serie_temp)
    chart.set_categories(x_values)

    # Ejes Temperatura
    chart.x_axis.tickLblPos = "none"
    chart.x_axis.majorTickMark = "none"
    chart.x_axis.minorTickMark = "none"
    chart.x_axis.spPr = GraphicalProperties(ln=LineProperties(noFill=True))
    chart.x_axis.majorGridlines = ChartLines()

    chart.y_axis.tickLblPos = "nextTo"
    chart.y_axis.delete = False
    chart.y_axis.majorTickMark = "out"
    chart.y_axis.scaling.min = 10
    chart.y_axis.scaling.max = 40
    chart.y_axis.majorUnit = 5
    chart.y_axis.txPr = RichText(
        p=[Paragraph(pPr=ParagraphProperties(defRPr=font_props_axis))]
    )
    chart.y_axis.majorGridlines = ChartLines()

    # Líneas límite (30° y 32°) - Usando celdas auxiliares
    for col_idx in range(4, 52):
        hoja.cell(row=500, column=col_idx).value = 30
        hoja.cell(row=501, column=col_idx).value = 32

    s_30 = Series(
        Reference(hoja, min_col=4, min_row=500, max_col=51), title="Alerta (30°)"
    )
    s_30.graphicalProperties.line = LineProperties(solidFill="FFA500", w=38500)
    chart.series.append(s_30)

    s_32 = Series(
        Reference(hoja, min_col=4, min_row=501, max_col=51), title="Espec (32°)"
    )
    s_32.graphicalProperties.line = LineProperties(solidFill="FF0000", w=38500)
    chart.series.append(s_32)

    # Anclaje Temperatura: C13 a Final (ej. AW) fila 27
    _from = AnchorMarker(col=2, colOff=0, row=12, rowOff=0)
    _to = AnchorMarker(col=51, colOff=0, row=27, rowOff=0)
    chart.anchor = TwoCellAnchor(_from=_from, to=_to, editAs="twoCell")
    hoja.add_chart(chart)

    # -------------------------------------------------------------------------
    # 5. GRÁFICA DE HUMEDAD
    # -------------------------------------------------------------------------
    chart_hum = LineChart()
    chart_hum.title = None
    chart_hum.displayBlanksAs = "span"
    chart_hum.legend = None
    chart_hum.varyColors = False

    y_values_hum = Reference(hoja, min_col=4, min_row=58, max_col=51)
    x_values_hum = Reference(hoja, min_col=4, min_row=12, max_col=51)

    serie_hum = Series(y_values_hum, title="Humedad")
    serie_hum.marker.symbol = "circle"
    serie_hum.graphicalProperties.line.noFill = False

    serie_hum.dLbls = DataLabelList()
    serie_hum.dLbls.showVal = True
    serie_hum.dLbls.showCatName = False
    serie_hum.dLbls.showSerName = False
    serie_hum.dLbls.showLegendKey = False
    serie_hum.dLbls.dLblPos = "t"
    serie_hum.dLbls.txPr = RichText(
        p=[
            Paragraph(
                pPr=ParagraphProperties(defRPr=font_props_lbl),
                endParaRPr=font_props_lbl,
            )
        ]
    )

    chart_hum.series.append(serie_hum)
    chart_hum.set_categories(x_values_hum)

    # Ejes Humedad
    chart_hum.x_axis.tickLblPos = "none"
    chart_hum.x_axis.majorTickMark = "none"
    chart_hum.x_axis.minorTickMark = "none"
    chart_hum.x_axis.spPr = GraphicalProperties(ln=LineProperties(noFill=True))
    chart_hum.x_axis.majorGridlines = ChartLines()

    chart_hum.y_axis.tickLblPos = "nextTo"
    chart_hum.y_axis.delete = False
    chart_hum.y_axis.majorTickMark = "out"
    chart_hum.y_axis.scaling.min = 30
    chart_hum.y_axis.scaling.max = 70
    chart_hum.y_axis.majorUnit = 10
    chart_hum.y_axis.txPr = RichText(
        p=[Paragraph(pPr=ParagraphProperties(defRPr=font_props_axis))]
    )
    chart_hum.y_axis.majorGridlines = ChartLines()

    # Anclaje Humedad: C30 a C46
    _from_hum = AnchorMarker(col=2, colOff=0, row=30, rowOff=0)
    _to_hum = AnchorMarker(col=51, colOff=0, row=56, rowOff=0)
    chart_hum.anchor = TwoCellAnchor(_from=_from_hum, to=_to_hum, editAs="twoCell")
    hoja.add_chart(chart_hum)

    # -------------------------------------------------------------------------
    # 6. PROTECCIÓN Y CIERRE
    # -------------------------------------------------------------------------
    hoja.protection.sheet = True
    hoja.protection.objects = True
    hoja.protection.scenarios = True

    if es_memoria:
        # --- SOLUCIÓN ERROR "ARCHIVO DAÑADO" ---
        # 1. Creamos un buffer temporal NUEVO y LIMPIO.
        buffer_temporal = io.BytesIO()

        # 2. Guardamos el Excel en este buffer virgen (sin residuos de la plantilla).
        libro.save(buffer_temporal)

        # 3. Copiamos el contenido limpio al buffer de destino original.
        ruta_destino.seek(0)
        ruta_destino.truncate(0)
        ruta_destino.write(buffer_temporal.getvalue())

        # 4. Rebobinamos para que el email pueda leerlo desde el byte 0.
        ruta_destino.seek(0)

        # Limpiamos el temporal
        buffer_temporal.close()
    else:
        # Si es disco duro, guardamos normal
        libro.save(ruta_destino)
        libro.close()

    return ruta_destino
