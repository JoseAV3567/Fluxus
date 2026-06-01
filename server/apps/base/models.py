# models.py
from django.db import models
from .mixins import AuditableModelMixin


class Status(AuditableModelMixin):
    name = models.CharField(
        max_length=100,
        verbose_name="Name",
        db_column="nombre",
        unique=True,
        error_messages={
            "unique": "Ya existe un registro con este Nombre",
            "blank": "El nombre del estatus es obligatorio",
            "null": "El nombre del estatus no puede ser nulo",
        },
    )

    description = models.TextField(
        blank=True,
        null=True,
        verbose_name="Description",
        db_column="descripcion",
    )

    class Meta:
        db_table = "FLUXUS_CAT_ESTATUS"
        verbose_name = "Estatus"
        verbose_name_plural = "Estatus"

    def __str__(self):
        return f"{self.name}"


class Country(AuditableModelMixin):
    name = models.CharField(max_length=100, verbose_name="Nombre", db_column="nombre")
    status = models.ForeignKey(Status, on_delete=models.CASCADE, db_column="id_estatus")

    class Meta:
        db_table = "FLUXUS_CAT_PAIS"
        verbose_name = "Pais"
        verbose_name_plural = "Paises"

    def __str__(self):
        return self.name


class State(AuditableModelMixin):
    name = models.CharField(max_length=100, verbose_name="Nombre", db_column="nombre")
    country = models.ForeignKey(Country, on_delete=models.CASCADE, db_column="id_pais")

    class Meta:
        db_table = "FLUXUS_CAT_ESTADO"
        verbose_name = "Estado"
        verbose_name_plural = "Estados"

    def __str__(self):
        return self.name


class City(AuditableModelMixin):
    name = models.CharField(max_length=100, verbose_name="Nombre", db_column="nombre")
    state = models.ForeignKey(State, on_delete=models.CASCADE, db_column="id_estados")

    class Meta:
        db_table = "FLUXUS_CAT_CIUDAD"
        verbose_name = "Ciudad"
        verbose_name_plural = "Ciudades"

    def __str__(self):
        return self.name


class SupervisionDetail(AuditableModelMixin):
    name = models.CharField(max_length=255, verbose_name="Nombre", db_column="nombre")
    # Asumiendo que es un booleano o un texto corto dependiendo de tu lógica de negocio
    supervised = models.CharField(
        max_length=50, verbose_name="Supervisada", db_column="supervisada"
    )
    supervision_number = models.CharField(
        max_length=100, verbose_name="Número de Supervisión", db_column="num_superviso"
    )
    supervision_date = models.DateField(
        verbose_name="Fecha de Supervisión", db_column="fecha_supervision"
    )
    supervision_type = models.CharField(
        max_length=100, verbose_name="Tipo de Supervisión", db_column="tipo_supervision"
    )
    # Al no tener línea de llave foránea clara, lo dejo como IntegerField (o puede ser CharField)
    entity_id = models.IntegerField(verbose_name="ID Entidad", db_column="entidad_id")

    class Meta:
        db_table = "FLUXUS_DET_SUPER"
        verbose_name = "Detalle de Supervisión"
        verbose_name_plural = "Detalles de Supervisión"

    def __str__(self):
        return self.name


class IncidentTracking(AuditableModelMixin):
    incident_date = models.DateTimeField(
        verbose_name="Fecha de Incidencia", db_column="fecha_incidencia"
    )
    reporting_user = models.CharField(
        max_length=150,
        verbose_name="Usuario que Reportó",
        db_column="usuario_reporto_incidencia",
    )
    notes = models.TextField(
        blank=True, null=True, verbose_name="Notas", db_column="notas"
    )
    # Asumiendo que es la ruta de un archivo o un FileField
    attachment = models.FileField(
        upload_to="incidencias/",
        blank=True,
        null=True,
        verbose_name="Adjunto",
        db_column="adjunto",
    )
    incident_type = models.CharField(
        max_length=100, verbose_name="Tipo de Incidencia", db_column="tipo_incidencia"
    )
    entity_id = models.IntegerField(verbose_name="ID Entidad", db_column="entidad_id")

    class Meta:
        db_table = "FLUXUS_SEGUIMIENTO_INCIDENCIAS"
        verbose_name = "Seguimiento de Incidencia"
        verbose_name_plural = "Seguimientos de Incidencias"

    def __str__(self):
        return f"Incidencia {self.id} - {self.incident_type}"


class IncidentAssignment(AuditableModelMixin):
    assignment_date = models.DateTimeField(
        verbose_name="Fecha de Asignación", db_column="fecha_asignacion"
    )
    assigned_user = models.CharField(
        max_length=150, verbose_name="Usuario Asignado", db_column="usuario_asignado"
    )
    resolution_date = models.DateTimeField(
        blank=True,
        null=True,
        verbose_name="Fecha de Solución",
        db_column="fecha_solucion_incidencia",
    )
    notes = models.TextField(
        blank=True, null=True, verbose_name="Notas", db_column="notas"
    )
    resolution_description = models.TextField(
        blank=True,
        null=True,
        verbose_name="Descripción de Solución",
        db_column="descripcion_solucion",
    )
    attachments = models.FileField(
        upload_to="incidencias_soluciones/",
        blank=True,
        null=True,
        verbose_name="Adjuntos",
        db_column="adjuntos",
    )
    incident_tracking = models.ForeignKey(
        IncidentTracking, on_delete=models.CASCADE, db_column="id_seg_incidencias"
    )

    class Meta:
        db_table = "FLUXUS_ASIG_INCIDENCIAS"
        verbose_name = "Asignación de Incidencia"
        verbose_name_plural = "Asignaciones de Incidencias"

    def __str__(self):
        return f"Asignación {self.id} para Incidencia {self.incident_tracking_id}"
