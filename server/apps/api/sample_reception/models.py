from django.db import models
from apps.base.mixins import AuditableModelMixin
from apps.base.models import *
from apps.api.client.models import *
from django.conf import settings
from django.db import models
from django.core.exceptions import ValidationError
from django.db.models import Q


class GenericName(AuditableModelMixin):
    name = models.CharField(max_length=255, verbose_name="Nombre", db_column="nombre")

    class Meta:
        db_table = "FLUXUS_CAT_NOM_GENERICO"
        verbose_name = "Nombre Genérico"
        verbose_name_plural = "Nombres Genéricos"

    def __str__(self):
        return self.name


class CommercialName(AuditableModelMixin):
    name = models.CharField(max_length=255, verbose_name="Nombre", db_column="nombre")

    class Meta:
        db_table = "FLUXUS_CAT_NOM_COMERCIAL"
        verbose_name = "Nombre Comercial"
        verbose_name_plural = "Nombres Comerciales"

    def __str__(self):
        return self.name


class SampleClassification(AuditableModelMixin):
    name = models.CharField(max_length=255, verbose_name="Nombre", db_column="nombre")

    class Meta:
        db_table = "FLUXUS_CAT_CLASIFICACION_MUESTRAS"
        verbose_name = "Clasificación de Muestra"
        verbose_name_plural = "Clasificaciones de Muestras"

    def __str__(self):
        return self.name


# TODO: elimnar modelo no es ncesario al usar paquetes de muestras resulta redundante
class SampleDetail(AuditableModelMixin):
    generic_name = models.ForeignKey(
        GenericName, on_delete=models.RESTRICT, db_column="id_nombre_generico"
    )
    commercial_name = models.ForeignKey(
        CommercialName, on_delete=models.RESTRICT, db_column="id_nombre_comercial"
    )
    classification = models.ForeignKey(
        SampleClassification,
        on_delete=models.RESTRICT,
        db_column="id_clasificacion_muestra",
    )

    class Meta:
        db_table = "FLUXUS_DET_MUESTRAS"
        verbose_name = "Detalle de Muestra"
        verbose_name_plural = "Detalles de Muestras"

    def __str__(self):
        return f"{self.generic_name} - {self.commercial_name}"


class PharmaceuticalForm(AuditableModelMixin):
    name = models.CharField(max_length=100, verbose_name="Nombre", db_column="nombre")

    class Meta:
        db_table = "FLUXUS_CAT_FORMA_FAR"
        verbose_name = "Forma Farmacéutica"
        verbose_name_plural = "Formas Farmacéuticas"

    def __str__(self):
        return self.name


class ReceptionRegistry(AuditableModelMixin):
    client_sample = models.ForeignKey(
        ClientSample, on_delete=models.RESTRICT, db_column="id_cliente_muestra"
    )
    # batch = models.CharField(max_length=100, verbose_name="Lote", db_column="lote")
    quantity = models.DecimalField(
        max_digits=10, decimal_places=2, verbose_name="Cantidad", db_column="cantidad"
    )
    manufacturing_date = models.DateField(
        verbose_name="Fecha Fabricación", db_column="fecha_fabricacion"
    )
    expiration_date = models.DateField(
        verbose_name="Fecha Caducidad", db_column="fecha_caducidad"
    )
    manufacturer_lab = models.CharField(
        max_length=255,
        verbose_name="Laboratorio Fabricante",
        db_column="laboratorio_fabricante",
    )
    origin_country = models.ForeignKey(
        Country, on_delete=models.RESTRICT, db_column="id_pais_origen"
    )
    concentration = models.CharField(
        max_length=100, verbose_name="Concentración", db_column="concentracion"
    )
    description = models.TextField(
        blank=True, null=True, verbose_name="Descripción", db_column="descripcion"
    )
    sample_control_key = models.CharField(
        max_length=100,
        verbose_name="Clave Control Muestra",
        db_column="clave_control_muestra(numeroanalisis)",
    )
    report_key = models.CharField(
        max_length=100,
        verbose_name="Clave Reporte",
        db_column="clave_reporte(numero_reporte)",
    )
    received_date = models.DateField(
        verbose_name="Fecha Recibida", db_column="fecha_recibida"
    )
    registration_date = models.DateField(
        verbose_name="Fecha Registro", db_column="fecha_registro"
    )
    pharmaceutical_form = models.ForeignKey(
        PharmaceuticalForm, on_delete=models.RESTRICT, db_column="id_forma_farmaceutica"
    )
    sample = models.ForeignKey(
        SampleDetail, on_delete=models.RESTRICT, db_column="id_muestra"
    )
    status = models.ForeignKey(
        Status, on_delete=models.RESTRICT, db_column="id_estatus"
    )

    class Meta:
        db_table = "FLUXUS_REGISTRO_RECEPCION"
        verbose_name = "Registro de Recepción"
        verbose_name_plural = "Registros de Recepción"

    def __str__(self):
        return self.sample_control_key


class Area(AuditableModelMixin):
    name = models.CharField(max_length=150, verbose_name="Nombre", db_column="nombre")
    description = models.TextField(
        blank=True, null=True, verbose_name="Descripción", db_column="descripcion"
    )

    class Meta:
        db_table = "FLUXUS_CAT_AREA"
        verbose_name = "Área"
        verbose_name_plural = "Áreas"

    def __str__(self):
        return self.name


class Category(AuditableModelMixin):
    name = models.CharField(max_length=150, verbose_name="Nombre", db_column="nombre")
    description = models.TextField(
        blank=True, null=True, verbose_name="Descripción", db_column="descripcion"
    )

    class Meta:
        db_table = "FLUXUS_CAT_CATEGORIA"
        verbose_name = "Categoría"
        verbose_name_plural = "Categorías"

    def __str__(self):
        return self.name


class SampleType(AuditableModelMixin):
    name = models.CharField(max_length=150, verbose_name="Nombre", db_column="nombre")
    description = models.TextField(
        blank=True, null=True, verbose_name="Descripción", db_column="descripcion"
    )

    class Meta:
        db_table = "FLUXUS_CAT_TIPO_MUESTRA"
        verbose_name = "Tipo de Muestra"
        verbose_name_plural = "Tipos de Muestras"

    def __str__(self):
        return self.name


class Determination(AuditableModelMixin):
    name = models.CharField(max_length=200, verbose_name="Nombre", db_column="nombre")
    status = models.ForeignKey(
        Status, on_delete=models.RESTRICT, db_column="id_estatus"
    )

    class Meta:
        db_table = "FLUXUS_CAT_DETERMINACIONES"
        verbose_name = "Determinación"
        verbose_name_plural = "Determinaciones"

    def __str__(self):
        return self.name


class Specification(AuditableModelMixin):
    name = models.CharField(max_length=200, verbose_name="Nombre", db_column="nombre")
    type = models.CharField(max_length=100, verbose_name="Tipo", db_column="tipo")

    class Meta:
        db_table = "FLUXUS_CAT_ESPESIFICACIONES"
        verbose_name = "Especificación"
        verbose_name_plural = "Especificaciones"

    def __str__(self):
        return self.name


class ReferenceMethod(AuditableModelMixin):
    name = models.CharField(max_length=200, verbose_name="Nombre", db_column="nombre")
    reference = models.CharField(
        max_length=200, verbose_name="Referencia", db_column="referencia"
    )
    code = models.CharField(max_length=100, verbose_name="Código", db_column="codigo")
    validity = models.CharField(
        max_length=100, verbose_name="Vigencia", db_column="vigencia"
    )
    notes = models.TextField(
        blank=True, null=True, verbose_name="Notas", db_column="notas"
    )
    method_type = models.CharField(
        max_length=100, verbose_name="Tipo Método", db_column="tipo_metodo"
    )
    specification = models.ForeignKey(
        Specification, on_delete=models.RESTRICT, db_column="id_espesificacion"
    )

    class Meta:
        db_table = "FLUXUS_CAT_METODO_REFERENCIA"
        verbose_name = "Método de Referencia"
        verbose_name_plural = "Métodos de Referencia"

    def __str__(self):
        return self.name


class TestAssignment(AuditableModelMixin):
    reference_method = models.ForeignKey(
        ReferenceMethod, on_delete=models.RESTRICT, db_column="id_metodo_referencia"
    )
    priority = models.CharField(
        max_length=50,
        verbose_name="Prioridad",
        db_column="prioridad",
    )
    reception_registry = models.ForeignKey(
        ReceptionRegistry, on_delete=models.CASCADE, db_column="id_registro_recepcion"
    )
    assigned_user = models.CharField(
        max_length=100, verbose_name="Usuario Asignó", db_column="usuario_asigno"
    )
    area = models.ForeignKey(Area, on_delete=models.RESTRICT, db_column="id_area")
    sample_type = models.ForeignKey(
        SampleType, on_delete=models.RESTRICT, db_column="id_tipo_muestra"
    )
    determination = models.ForeignKey(
        Determination, on_delete=models.RESTRICT, db_column="id_determinacion"
    )
    category = models.ForeignKey(
        Category, on_delete=models.RESTRICT, db_column="id_categoria"
    )
    commercial_name = models.ForeignKey(
        CommercialName, on_delete=models.RESTRICT, db_column="id_nombre_comercial"
    )

    class Meta:
        db_table = "FLUXUS_ASIGNACION_PRUEBAS"
        verbose_name = "Asignación de Prueba"
        verbose_name_plural = "Asignaciones de Pruebas"

    def __str__(self):
        return f"Asignación {self.id} - {self.reception_registry}"


class SampleReceptionLog(AuditableModelMixin):
    folio = models.CharField(
        max_length=50, unique=True, verbose_name="Folio", db_column="folio"
    )
    reception_datetime = models.DateTimeField(
        verbose_name="Fecha y Hora", db_column="fecha_hora"
    )
    client = models.ForeignKey(
        Client, 
        on_delete=models.RESTRICT,
        related_name="sample_logs",
        verbose_name="Cliente (Dueño)",
        db_column="id_cliente",
    )
    analysis_request = models.BooleanField(
        default=False,
        verbose_name="Solicitud de Análisis Física",
        db_column="solicitud_analisis",
    )

    # --- Registro de Temperaturas ---
    temperature_1 = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name="Temperatura 1",
        db_column="temperatura_1",
    )
    temperature_2 = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name="Temperatura 2",
        db_column="temperatura_2",
    )
    temperature_3 = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name="Temperatura 3",
        db_column="temperatura_3",
    )
    receiving_user = models.CharField(
        max_length=200,
        null=True,
        blank=True,
        verbose_name="Usuario que Recibe",
        db_column="usuario_recibe",
    )
    receiving_client = models.ForeignKey(
        Client,
        on_delete=models.RESTRICT,
        null=True,
        blank=True,
        related_name="self_received_logs",
        verbose_name="Cliente que Recibe",
        db_column="id_cliente_recibe",
    )
    receiving_courier = models.CharField(
        max_length=150,
        null=True,
        blank=True,
        verbose_name="Mensajería que Recibe",
        db_column="mensajeria_recibe",
    )

    # ESTE YA ERA TEXTO PLANO
    delivering_user = models.CharField(
        max_length=200,
        verbose_name="Usuario/Persona que Entrega",
        db_column="usuario_entrega",
    )
    notes = models.TextField(
        blank=True,
        null=True,
        verbose_name="Notas Generales",
        db_column="notas_generales",
    )

    # --- Registro de Correo Electrónico ---
    send_email = models.BooleanField(
        default=False,
        verbose_name="Enviar Correo de Confirmación",
        db_column="enviar_correo",
    )
    email_subject = models.CharField(
        max_length=255,
        null=True,
        blank=True,
        verbose_name="Asunto del Correo",
        db_column="asunto_correo",
    )
    email_body = models.TextField(
        null=True,
        blank=True,
        verbose_name="Cuerpo del Correo",
        db_column="cuerpo_correo",
    )

    class Meta:
        db_table = "FLUXUS_BITACORA_RECEPCION"
        verbose_name = "Bitácora de Recepción"
        verbose_name_plural = "Bitácoras de Recepción"

    def __str__(self):
        return f"{self.folio} - {self.client}"


class ReceivedSample(AuditableModelMixin):
    reception_log = models.ForeignKey(
        SampleReceptionLog,
        on_delete=models.CASCADE,
        related_name="samples",
        verbose_name="Bitácora de Recepción",
        db_column="id_bitacora_recepcion",
    )

    generic_name = models.ForeignKey(
        GenericName,
        on_delete=models.RESTRICT,
        verbose_name="Nombre Genérico",
        db_column="id_nombre_generico",
    )
    pharmaceutical_form = models.CharField(
        max_length=150,
        verbose_name="Forma Farmacéutica",
        db_column="forma_farmaceutica",
    )
    dose = models.CharField(
        max_length=100, verbose_name="Dosis / Concentración", db_column="dosis"
    )
    quantity = models.DecimalField(
        max_digits=10, decimal_places=2, verbose_name="Cantidad", db_column="cantidad"
    )
    unit = models.CharField(
        max_length=50, verbose_name="Unidad de Medida", db_column="unidad_medida"
    )

    batch = models.CharField(max_length=100, verbose_name="Lote", db_column="lote")
    notes = models.TextField(
        verbose_name="Notas de la Muestra", db_column="notas_muestra"
    )

    class Meta:
        db_table = "FLUXUS_MUESTRA_RECIBIDA"
        verbose_name = "Muestra Recibida"
        verbose_name_plural = "Muestras Recibidas"

    def __str__(self):
        return f"{self.generic_name} - Lote: {self.batch} (Folio: {self.reception_log.folio})"
