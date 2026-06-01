from django.db import models
from apps.base.mixins import AuditableModelMixin
from apps.base.models import *
from apps.api.client.models import *
from django.db import models
from django.db.models import Q
from django.utils import timezone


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
    name = models.CharField(max_length=600, verbose_name="Nombre", db_column="nombre")
    type = models.CharField(max_length=100, verbose_name="Tipo", db_column="tipo")
    description = models.TextField(
        blank=True, null=True, verbose_name="Descripción", db_column="descripcion"
    )
    rangue = models.CharField(max_length=100, verbose_name="Rango", db_column="rango")

    class Meta:
        db_table = "FLUXUS_CAT_DETERMINACIONES"
        verbose_name = "Determinación"
        verbose_name_plural = "Determinaciones"

    def __str__(self):
        return self.name


class ReferenceMethod(AuditableModelMixin):
    name = models.CharField(max_length=600, verbose_name="Nombre", db_column="nombre")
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

    determinations = models.ManyToManyField(
        Determination,
        related_name="reference_methods",
        db_table="FLUXUS_REL_METODO_DETERMINACION",
        verbose_name="Determinaciones",
        blank=True,
    )

    client = models.ForeignKey(
        Client,
        on_delete=models.RESTRICT,
        to_field="folio",
        related_name="reference_methods",
        verbose_name="Cliente (Dueño)",
        db_column="folio_cliente",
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
    registration_datetime = models.DateTimeField(
        verbose_name="Registro Fecha y Hora",
        db_column="registro fecha_hora",
        default=timezone.now,
    )
    reception_datetime = models.DateTimeField(
        verbose_name="Recepción Fecha y Hora",
        db_column="recepcion fecha_hora",
        default=timezone.now,
    )
    Category = models.CharField(
        max_length=100, verbose_name="Categoria", db_column="categoria"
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
    client = models.ForeignKey(
        Client,
        on_delete=models.RESTRICT,
        to_field="folio",
        related_name="sample_logs",
        verbose_name="Cliente (Dueño)",
        db_column="folio_cliente",
    )
    receiving_user = models.CharField(
        max_length=200,
        verbose_name="Usuario/Persona que Recibe",
        db_column="usuario_recibe",
    )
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
        return f"{self.client.name}"


class ReceivedSample(AuditableModelMixin):
    folio = models.CharField(
        max_length=50, unique=True, verbose_name="Folio", db_column="folio"
    )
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
    pharmaceutical_form = models.ForeignKey(
        PharmaceuticalForm, on_delete=models.RESTRICT, db_column="id_forma_farmaceutica"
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
        return f"{self.generic_name} - Lote: {self.batch} (Folio: {self.reception_log.__str__()})"


class ClientPackage(AuditableModelMixin):
    client = models.ForeignKey(
        Client,
        on_delete=models.RESTRICT,
        to_field="folio",
        related_name="test_packages",
        verbose_name="Cliente",
        db_column="folio_cliente",
    )
    name = models.CharField(
        max_length=255,
        verbose_name="Nombre del paquete",
        db_column="nombre",
    )
    description = models.TextField(
        blank=True,
        null=True,
        verbose_name="Descripción",
        db_column="descripcion",
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name="Activo",
        db_column="activo",
    )

    class Meta:
        db_table = "FLUXUS_PAQUETE_CLIENTE"
        verbose_name = "Paquete de Cliente"
        verbose_name_plural = "Paquetes de Clientes"

    def __str__(self):
        return f"{self.name} - {self.client}"


class ClientPackageSample(AuditableModelMixin):
    package = models.ForeignKey(
        ClientPackage,
        on_delete=models.CASCADE,
        related_name="samples",
        verbose_name="Paquete",
        db_column="id_paquete",
    )
    sample = models.ForeignKey(
        "ReceivedSample",
        on_delete=models.RESTRICT,
        related_name="package_samples",
        verbose_name="Muestra",
        db_column="id_muestra",
    )

    sample_folio = models.CharField(
        max_length=50,
        verbose_name="Folio de muestra",
        db_column="folio_muestra",
    )
    sample_name = models.CharField(
        max_length=255,
        verbose_name="Nombre de muestra",
        db_column="nombre_muestra",
    )
    sample_batch = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name="Lote",
        db_column="lote_muestra",
    )

    class Meta:
        db_table = "FLUXUS_PAQUETE_CLIENTE_MUESTRA"
        verbose_name = "Muestra del Paquete"
        verbose_name_plural = "Muestras del Paquete"
        constraints = [
            models.UniqueConstraint(
                fields=["package", "sample"],
                name="unique_sample_per_client_package",
            )
        ]

    def save(self, *args, **kwargs):
        if self.sample:
            self.sample_folio = self.sample.folio
            self.sample_name = str(self.sample.generic_name)
            self.sample_batch = self.sample.batch

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.package.name} - {self.sample_folio}"


class ClientPackageReferenceMethod(AuditableModelMixin):
    package_sample = models.ForeignKey(
        ClientPackageSample,
        on_delete=models.CASCADE,
        related_name="methods",
        verbose_name="Muestra del paquete",
        db_column="id_paquete_muestra",
    )
    reference_method = models.ForeignKey(
        "ReferenceMethod",
        on_delete=models.RESTRICT,
        related_name="package_methods",
        verbose_name="Método de referencia original",
        db_column="id_metodo_referencia",
    )

    method_name = models.CharField(
        max_length=600,
        verbose_name="Nombre del método",
        db_column="nombre_metodo",
    )
    method_code = models.CharField(
        max_length=100,
        verbose_name="Código del método",
        db_column="codigo_metodo",
    )
    method_reference = models.CharField(
        max_length=200,
        verbose_name="Referencia",
        db_column="referencia_metodo",
    )
    method_validity = models.CharField(
        max_length=100,
        verbose_name="Vigencia",
        db_column="vigencia_metodo",
    )
    method_type = models.CharField(
        max_length=100,
        verbose_name="Tipo de método",
        db_column="tipo_metodo",
    )
    notes = models.TextField(
        blank=True,
        null=True,
        verbose_name="Notas",
        db_column="notas",
    )

    is_active = models.BooleanField(
        default=True,
        verbose_name="Activo en paquete",
        db_column="activo",
    )

    class Meta:
        db_table = "FLUXUS_PAQUETE_CLIENTE_METODO"
        verbose_name = "Método del Paquete"
        verbose_name_plural = "Métodos del Paquete"
        constraints = [
            models.UniqueConstraint(
                fields=["package_sample", "reference_method"],
                name="unique_method_per_package_sample",
            )
        ]

    def save(self, *args, **kwargs):
        if self.reference_method:
            self.method_name = self.reference_method.name
            self.method_code = self.reference_method.code
            self.method_reference = self.reference_method.reference
            self.method_validity = self.reference_method.validity
            self.method_type = self.reference_method.method_type
            self.notes = self.reference_method.notes

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.method_code} - {self.method_name}"


class ClientPackageTest(AuditableModelMixin):
    TEST_SOURCE_CHOICES = [
        ("reference_method", "Método de referencia"),
        ("custom", "Personalizada"),
    ]

    package_method = models.ForeignKey(
        ClientPackageReferenceMethod,
        on_delete=models.CASCADE,
        related_name="tests",
        verbose_name="Método del paquete",
        db_column="id_paquete_metodo",
    )
    determination = models.ForeignKey(
        "Determination",
        on_delete=models.RESTRICT,
        related_name="package_tests",
        verbose_name="Determinación original",
        db_column="id_determinacion",
        null=True,
        blank=True,
    )

    source = models.CharField(
        max_length=50,
        choices=TEST_SOURCE_CHOICES,
        default="reference_method",
        verbose_name="Origen",
        db_column="origen",
    )

    test_name = models.CharField(
        max_length=600,
        verbose_name="Nombre de prueba",
        db_column="nombre_prueba",
    )
    test_type = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name="Tipo",
        db_column="tipo_prueba",
    )
    rangue = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name="Rango",
        db_column="rango",
    )
    description = models.TextField(
        blank=True,
        null=True,
        verbose_name="Descripción",
        db_column="descripcion",
    )

    is_active = models.BooleanField(
        default=True,
        verbose_name="Prueba activa en paquete",
        db_column="activo",
    )

    class Meta:
        db_table = "FLUXUS_PAQUETE_CLIENTE_PRUEBA"
        verbose_name = "Prueba del Paquete"
        verbose_name_plural = "Pruebas del Paquete"
        constraints = [
            models.UniqueConstraint(
                fields=["package_method", "determination"],
                name="unique_determination_per_package_method",
            )
        ]

    def save(self, *args, **kwargs):
        if self.determination and self.source == "reference_method":
            self.test_name = self.determination.name
            self.test_type = self.determination.type
            self.rangue = self.determination.rangue
            self.description = self.determination.description

        super().save(*args, **kwargs)

    def __str__(self):
        return self.test_name
