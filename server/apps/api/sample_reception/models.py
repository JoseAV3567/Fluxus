from django.db import models
from apps.base.mixins import AuditableModelMixin
from apps.base.models import *
from apps.api.client.models import *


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


class SampleDetail(AuditableModelMixin):
    generic_name = models.ForeignKey(
        GenericName, on_delete=models.RESTRICT, db_column="id_nombre_generico"
    )
    # commercial_name = models.ForeignKey(
    #     CommercialName, on_delete=models.RESTRICT, db_column="id_nombre_comercial"
    # )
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
    batch = models.CharField(max_length=100, verbose_name="Lote", db_column="lote")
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
