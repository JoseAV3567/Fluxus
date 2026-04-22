from django.db import models

# Create your models here.
from django.db import models

# ==========================================
# CAPACIDADES TÉCNICAS Y EQUIPOS
# ==========================================

class FluxusCatCapacidadesTecnicas(models.Model):
    nombre = models.CharField(max_length=150)
    descripcion = models.TextField(blank=True, null=True)
    estatus = models.BooleanField(default=True)

    class Meta:
        db_table = 'FLUXUS_CAT_CAPACIDADES_TECNICAS'

class FluxusProgMantenimiento(models.Model):
    tipo_mantenimiento = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True, null=True)
    fecha_programada = models.DateField()
    fecha_realizo = models.DateField(blank=True, null=True)
    usr_realizo = models.ForeignKey('FluxusCatUsuarios', on_delete=models.SET_NULL, null=True, related_name='mantenimientos_realizados')
    estatus = models.CharField(max_length=50)
    notas = models.TextField(blank=True, null=True)
    calificacion = models.CharField(max_length=100, blank=True, null=True)
    calibracion = models.CharField(max_length=100, blank=True, null=True)

    class Meta:
        db_table = 'FLUXUS_PROG_MANTENIMIENTO'

class FluxusCatEqpLaboratorio(models.Model):
    numero_serie = models.CharField(max_length=100)
    estatus = models.BooleanField(default=True)
    nombre_equipo = models.CharField(max_length=150)
    modelo = models.CharField(max_length=100)
    cpu = models.CharField(max_length=100, blank=True, null=True)
    memoria_ram = models.CharField(max_length=50, blank=True, null=True)
    almacenamiento = models.CharField(max_length=50, blank=True, null=True)
    notas = models.TextField(blank=True, null=True)
    id_mantenimiento = models.ForeignKey(FluxusProgMantenimiento, on_delete=models.SET_NULL, null=True)

    class Meta:
        db_table = 'FLUXUS_CAT_EQP_LABORATORIO'

class FluxusDetEquipCapTecnicas(models.Model):
    id_equipos_laboratorio = models.ForeignKey(FluxusCatEqpLaboratorio, on_delete=models.CASCADE)
    id_cap_tecnicas = models.ForeignKey(FluxusCatCapacidadesTecnicas, on_delete=models.CASCADE)

    class Meta:
        db_table = 'FLUXUS_DET_EQUIP_CAP_TECNICAS'

# ==========================================
# ANALISTAS Y CAPACIDADES
# ==========================================

class FluxusCatAnalistas(models.Model):
    id_planilla = models.ForeignKey('FluxusCatPlanilla', on_delete=models.CASCADE)
    estatus = models.BooleanField(default=True)
    ruta_firma_digital = models.FileField(upload_to='firmas_analistas/', blank=True, null=True)
    tipo_analista = models.CharField(max_length=100)

    class Meta:
        db_table = 'FLUXUS_CAT_ANALISTAS'

class FluxusCapAnalistas(models.Model):
    nombre = models.CharField(max_length=150)
    estatus = models.BooleanField(default=True)
    vencimiento = models.DateField(blank=True, null=True)

    class Meta:
        db_table = 'FLUXUS_CAP_ANALISTAS'

class FluxusDetAnalisisCapTec(models.Model):
    id_cap_analista = models.ForeignKey(FluxusCapAnalistas, on_delete=models.CASCADE)
    id_analista = models.ForeignKey(FluxusCatAnalistas, on_delete=models.CASCADE)
    vencida = models.BooleanField(default=False)
    fecha_capacitacion = models.DateField()

    class Meta:
        db_table = 'FLUXUS_DET_ANALISIS_CAP_TEC'

# ==========================================
# PROGRAMACIÓN
# ==========================================

class FluxusTraProgramacion(models.Model):
    id_analista = models.ForeignKey(FluxusCatAnalistas, on_delete=models.PROTECT)
    id_equipo_lab = models.ForeignKey(FluxusCatEqpLaboratorio, on_delete=models.PROTECT)
    id_usuario_registro = models.ForeignKey('FluxusCatUsuarios', on_delete=models.PROTECT, related_name='programaciones_registradas')
    estatus = models.CharField(max_length=50)
    fecha_inicio = models.DateTimeField()
    clave_control = models.CharField(max_length=100) # num analisis
    fecha_final = models.DateTimeField() # compromiso
    insumos = models.TextField(blank=True, null=True)
    clave_cliente = models.CharField(max_length=100) # num cliente
    analista_secu = models.IntegerField(blank=True, null=True)

    class Meta:
        db_table = 'FLUXUS_TRA_PROGRAMACION'

class FluxusDetAnalistasAsignados(models.Model):
    id_analista = models.ForeignKey(FluxusCatAnalistas, on_delete=models.CASCADE)
    id_programacion = models.ForeignKey(FluxusTraProgramacion, on_delete=models.CASCADE)
    rol_en_analisis = models.CharField(max_length=100)

    class Meta:
        db_table = 'FLUXUS_DET_ANALISTAS_ASIGNADOS'

class FluxusDetSegProgramacion(models.Model):
    fecha_recibo = models.DateTimeField()
    fecha_programo = models.DateTimeField()
    tiempo_rec_prog = models.CharField(max_length=100, blank=True, null=True) # Puede ser DurationField dependiendo de cómo lo midan
    usuario_recibio = models.ForeignKey('FluxusCatUsuarios', on_delete=models.PROTECT)
    id_tra_programacion = models.ForeignKey(FluxusTraProgramacion, on_delete=models.CASCADE)

    class Meta:
        db_table = 'FLUXUS_DET_SEG_PROGRAMACION'

# ==========================================
# RESULTADOS Y ANÁLISIS DE LABORATORIO
# ==========================================

class FluxusDetReporteResultados(models.Model):
    id_programacion = models.ForeignKey(FluxusTraProgramacion, on_delete=models.CASCADE)
    id_seguimiento_laboratorio = models.IntegerField() # Asumiendo que es un ID a otra tabla no mostrada o un identificador interno
    notas = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'FLUXUS_DET_REPORTE_RESULTADOS'

class FluxusCatResultados(models.Model):
    tipo_resultado = models.CharField(max_length=100)
    resultado = models.TextField()
    unidades_medidas = models.CharField(max_length=50)
    id_det_reporte_resultados = models.ForeignKey(FluxusDetReporteResultados, on_delete=models.CASCADE)

    class Meta:
        db_table = 'FLUXUS_CAT_RESULTADOS'

class FluxusDetAnalisisSecLaboratorio(models.Model):
    fecha_recibio = models.DateTimeField()
    fecha_inicio_pruebas = models.DateTimeField(blank=True, null=True)
    fecha_final_pruebas = models.DateTimeField(blank=True, null=True)
    usuario_recibio = models.ForeignKey('FluxusCatUsuarios', on_delete=models.PROTECT, related_name='analisis_recibidos')
    usuario_reporto = models.ForeignKey('FluxusCatUsuarios', on_delete=models.PROTECT, related_name='analisis_reportados')
    fecha_registro = models.DateTimeField(auto_now_add=True)
    id_cat_resultados = models.ForeignKey(FluxusCatResultados, on_delete=models.CASCADE)

    class Meta:
        db_table = 'FLUXUS_DET_ANALISIS_SEC_LABORATORIO'