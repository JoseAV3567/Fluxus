from django.db import models
from apps.base.mixins import AuditableModelMixin
from apps.base.models import *


class TechnicalCapability(AuditableModelMixin):
    name = models.CharField(max_length=150, verbose_name="Nombre", db_column="nombre")
    description = models.TextField(
        blank=True, null=True, verbose_name="Descripción", db_column="descripcion"
    )
    status = models.BooleanField(
        default=True, verbose_name="Estatus", db_column="estatus"
    )

    class Meta:
        db_table = "FLUXUS_CAT_CAPACIDADES_TECNICAS"
        verbose_name = "Capacidad Técnica"
        verbose_name_plural = "Capacidades Técnicas"

    def __str__(self):
        return self.name


class MaintenanceProgram(AuditableModelMixin):
    maintenance_type = models.CharField(
        max_length=100,
        verbose_name="Tipo de Mantenimiento",
        db_column="tipo_mantenimiento",
    )
    description = models.TextField(
        blank=True, null=True, verbose_name="Descripción", db_column="descripcion"
    )
    scheduled_date = models.DateField(
        verbose_name="Fecha Programada", db_column="fecha_programada"
    )
    performed_date = models.DateField(
        blank=True, null=True, verbose_name="Fecha Realizó", db_column="fecha_realizo"
    )
    performed_by_user = models.ForeignKey(
        "User",
        on_delete=models.RESTRICT,
        blank=True,
        null=True,
        verbose_name="Usuario Realizó",
        db_column="usr_realizo",
        related_name="mantenimientos_realizados",
    )
    status = models.CharField(
        max_length=50, verbose_name="Estatus", db_column="estatus"
    )
    notes = models.TextField(
        blank=True, null=True, verbose_name="Notas", db_column="notas"
    )
    qualification = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name="Calificación",
        db_column="calificacion",
    )
    calibration = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name="Calibración",
        db_column="calibracion",
    )

    class Meta:
        db_table = "FLUXUS_PROG_MANTENIMIENTO"
        verbose_name = "Programa de Mantenimiento"
        verbose_name_plural = "Programas de Mantenimiento"

    def __str__(self):
        return f"{self.maintenance_type} - {self.scheduled_date}"


class LabEquipment(AuditableModelMixin):
    serial_number = models.CharField(
        max_length=100, verbose_name="Número de Serie", db_column="numero_serie"
    )
    status = models.BooleanField(
        default=True, verbose_name="Estatus", db_column="estatus"
    )
    equipment_name = models.CharField(
        max_length=150, verbose_name="Nombre Equipo", db_column="nombre_equipo"
    )
    model = models.CharField(max_length=100, verbose_name="Modelo", db_column="modelo")
    cpu = models.CharField(
        max_length=100, blank=True, null=True, verbose_name="CPU", db_column="cpu"
    )
    ram_memory = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        verbose_name="Memoria RAM",
        db_column="memoria_ram",
    )
    storage = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        verbose_name="Almacenamiento",
        db_column="almacenamiento",
    )
    notes = models.TextField(
        blank=True, null=True, verbose_name="Notas", db_column="notas"
    )
    maintenance = models.ForeignKey(
        MaintenanceProgram,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name="Mantenimiento",
        db_column="id_mantenimiento",
    )

    class Meta:
        db_table = "FLUXUS_CAT_EQP_LABORATORIO"
        verbose_name = "Equipo de Laboratorio"
        verbose_name_plural = "Equipos de Laboratorio"

    def __str__(self):
        return self.equipment_name


class EquipmentTechnicalCapability(AuditableModelMixin):
    lab_equipment = models.ForeignKey(
        LabEquipment,
        on_delete=models.CASCADE,
        verbose_name="Equipo de Laboratorio",
        db_column="id_equipos_laboratorio",
    )
    technical_capability = models.ForeignKey(
        TechnicalCapability,
        on_delete=models.CASCADE,
        verbose_name="Capacidad Técnica",
        db_column="id_cap_tecnicas",
    )

    class Meta:
        db_table = "FLUXUS_DET_EQUIP_CAP_TECNICAS"
        verbose_name = "Detalle Equipo Capacidad"
        verbose_name_plural = "Detalles Equipos Capacidades"

    def __str__(self):
        return f"{self.lab_equipment.equipment_name} - {self.technical_capability.name}"


class Analyst(AuditableModelMixin):
    payroll = models.ForeignKey(
        "Payroll",
        on_delete=models.CASCADE,
        verbose_name="Planilla",
        db_column="id_planilla",
    )
    status = models.BooleanField(
        default=True, verbose_name="Estatus", db_column="estatus"
    )
    digital_signature_path = models.FileField(
        upload_to="firmas/",
        blank=True,
        null=True,
        verbose_name="Ruta Firma Digital",
        db_column="ruta_firma_digital",
    )
    analyst_type = models.CharField(
        max_length=100, verbose_name="Tipo Analista", db_column="tipo_analista"
    )

    class Meta:
        db_table = "FLUXUS_CAT_ANALISTAS"
        verbose_name = "Analista"
        verbose_name_plural = "Analistas"

    def __str__(self):
        return f"Analista ID {self.id} - {self.analyst_type}"


class AnalystCapability(AuditableModelMixin):
    name = models.CharField(max_length=150, verbose_name="Nombre", db_column="nombre")
    status = models.BooleanField(
        default=True, verbose_name="Estatus", db_column="estatus"
    )
    expiration_date = models.DateField(
        blank=True, null=True, verbose_name="Vencimiento", db_column="vencimiento"
    )

    class Meta:
        db_table = "FLUXUS_CAP_ANALISTAS"
        verbose_name = "Capacidad de Analista"
        verbose_name_plural = "Capacidades de Analistas"

    def __str__(self):
        return self.name


class AnalysisTechnicalCapability(AuditableModelMixin):
    analyst_capability = models.ForeignKey(
        AnalystCapability,
        on_delete=models.CASCADE,
        verbose_name="Capacidad Analista",
        db_column="id_cap_analista",
    )
    analyst = models.ForeignKey(
        Analyst,
        on_delete=models.CASCADE,
        verbose_name="Analista",
        db_column="id_analista",
    )
    is_expired = models.BooleanField(
        default=False, verbose_name="Vencida", db_column="vencida"
    )
    training_date = models.DateField(
        verbose_name="Fecha Capacitación", db_column="fecha_capacitacion"
    )

    class Meta:
        db_table = "FLUXUS_DET_ANALISIS_CAP_TEC"
        verbose_name = "Análisis Capacidad Técnica"
        verbose_name_plural = "Análisis Capacidades Técnicas"

    def __str__(self):
        return (
            f"Analista: {self.analyst_id} - Capacidad: {self.analyst_capability.name}"
        )


class Programming(AuditableModelMixin):
    analyst = models.ForeignKey(
        Analyst,
        on_delete=models.RESTRICT,
        verbose_name="Analista",
        db_column="id_analista",
    )
    lab_equipment = models.ForeignKey(
        LabEquipment,
        on_delete=models.RESTRICT,
        verbose_name="Equipo Laboratorio",
        db_column="id_equipo_lab",
    )
    registered_by_user = models.ForeignKey(
        "User",
        on_delete=models.RESTRICT,
        verbose_name="Usuario Registro",
        db_column="id_usuario_registro",
        related_name="programaciones_registradas",
    )
    status = models.CharField(
        max_length=50, verbose_name="Estatus", db_column="estatus"
    )
    start_date = models.DateTimeField(
        verbose_name="Fecha Inicio", db_column="fecha_inicio"
    )
    control_key = models.CharField(
        max_length=100, verbose_name="Clave Control", db_column="clave_control"
    )
    end_date = models.DateTimeField(
        verbose_name="Fecha Final Compromiso", db_column="fecha_final"
    )
    supplies = models.TextField(
        blank=True, null=True, verbose_name="Insumos", db_column="insumos"
    )
    client_code = models.CharField(
        max_length=100, verbose_name="Clave Cliente", db_column="clave_cliente"
    )
    secu_analyst = models.IntegerField(
        blank=True, null=True, verbose_name="Analista Secu", db_column="analista_secu"
    )

    class Meta:
        db_table = "FLUXUS_TRA_PROGRAMACION"
        verbose_name = "Programación"
        verbose_name_plural = "Programaciones"

    def __str__(self):
        return self.control_key


class AssignedAnalyst(AuditableModelMixin):
    analyst = models.ForeignKey(
        Analyst,
        on_delete=models.CASCADE,
        verbose_name="Analista",
        db_column="id_analista",
    )
    programming = models.ForeignKey(
        Programming,
        on_delete=models.CASCADE,
        verbose_name="Programación",
        db_column="id_programacion",
    )
    analysis_role = models.CharField(
        max_length=100, verbose_name="Rol en Análisis", db_column="rol_en_analisis"
    )

    class Meta:
        db_table = "FLUXUS_DET_ANALISTAS_ASIGNADOS"
        verbose_name = "Analista Asignado"
        verbose_name_plural = "Analistas Asignados"

    def __str__(self):
        return f"Analista {self.analyst_id} - Rol: {self.analysis_role}"


class ProgrammingTracking(AuditableModelMixin):
    receipt_date = models.DateTimeField(
        verbose_name="Fecha Recibo", db_column="fecha_recibo"
    )
    programmed_date = models.DateTimeField(
        verbose_name="Fecha Programó", db_column="fecha_programo"
    )
    time_rec_prog = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name="Tiempo Rec Prog",
        db_column="tiempo_rec_prog",
    )
    received_by_user = models.ForeignKey(
        "User",
        on_delete=models.RESTRICT,
        verbose_name="Usuario Recibió",
        db_column="usuario_recibio",
    )
    programming = models.ForeignKey(
        Programming,
        on_delete=models.CASCADE,
        verbose_name="Programación",
        db_column="id_tra_programacion",
    )

    class Meta:
        db_table = "FLUXUS_DET_SEG_PROGRAMACION"
        verbose_name = "Seguimiento Programación"
        verbose_name_plural = "Seguimientos de Programación"

    def __str__(self):
        return f"Seguimiento Prog: {self.programming_id}"


class ResultReport(AuditableModelMixin):
    programming = models.ForeignKey(
        Programming,
        on_delete=models.CASCADE,
        verbose_name="Programación",
        db_column="id_programacion",
    )
    lab_tracking_id = models.IntegerField(
        verbose_name="ID Seguimiento Laboratorio",
        db_column="id_seguimiento_laboratorio",
    )
    notes = models.TextField(
        blank=True, null=True, verbose_name="Notas", db_column="notas"
    )

    class Meta:
        db_table = "FLUXUS_DET_REPORTE_RESULTADOS"
        verbose_name = "Reporte de Resultados"
        verbose_name_plural = "Reportes de Resultados"

    def __str__(self):
        return f"Reporte Prog: {self.programming_id}"


class Result(AuditableModelMixin):
    result_type = models.CharField(
        max_length=100, verbose_name="Tipo Resultado", db_column="tipo_resultado"
    )
    result_value = models.TextField(verbose_name="Resultado", db_column="resultado")
    measurement_units = models.CharField(
        max_length=50, verbose_name="Unidades Medidas", db_column="unidades_medidas"
    )
    result_report = models.ForeignKey(
        ResultReport,
        on_delete=models.CASCADE,
        verbose_name="Reporte de Resultados",
        db_column="id_det_reporte_resultados",
    )

    class Meta:
        db_table = "FLUXUS_CAT_RESULTADOS"
        verbose_name = "Resultado"
        verbose_name_plural = "Resultados"

    def __str__(self):
        return f"{self.result_type} - {self.result_value} {self.measurement_units}"


class LabSecAnalysis(AuditableModelMixin):
    receipt_date = models.DateTimeField(
        verbose_name="Fecha Recibió", db_column="fecha_recibio"
    )
    test_start_date = models.DateTimeField(
        blank=True,
        null=True,
        verbose_name="Fecha Inicio Pruebas",
        db_column="fecha_inicio_pruebas",
    )
    test_end_date = models.DateTimeField(
        blank=True,
        null=True,
        verbose_name="Fecha Final Pruebas",
        db_column="fecha_final_pruebas",
    )
    received_by_user = models.ForeignKey(
        "User",
        on_delete=models.RESTRICT,
        verbose_name="Usuario Recibió",
        db_column="usuario_recibio",
        related_name="analisis_recibidos",
    )
    reported_by_user = models.ForeignKey(
        "User",
        on_delete=models.RESTRICT,
        verbose_name="Usuario Reportó",
        db_column="usuario_reporto",
        related_name="analisis_reportados",
    )
    registration_date = models.DateTimeField(
        auto_now_add=True, verbose_name="Fecha Registro", db_column="fecha_registro"
    )
    result_category = models.ForeignKey(
        Result,
        on_delete=models.CASCADE,
        verbose_name="Resultado",
        db_column="id_cat_resultados",
    )

    class Meta:
        db_table = "FLUXUS_DET_ANALISIS_SEC_LABORATORIO"
        verbose_name = "Análisis Sec Laboratorio"
        verbose_name_plural = "Análisis Sec Laboratorio"

    def __str__(self):
        return f"Análisis de {self.received_by_user_id}"
