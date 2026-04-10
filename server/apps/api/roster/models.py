from django.db import models
from django.utils.translation import gettext_lazy as _
from apps.base.models import Status, Country, State, City
from apps.api.users.models import User
from apps.api.roster.choice import *
from django.utils import timezone
from django.conf import settings
from django.db.models import Q, F, CheckConstraint
from django.core.exceptions import ValidationError
from apps.base.mixins import AuditableModelMixin


class Department(AuditableModelMixin):
    name = models.CharField(_("Nombre"), max_length=255, db_column="nombre")
    description = models.TextField(
        _("Descripción"), db_column="descripción", blank=True, null=True
    )
    class Meta:
        db_table = '"dbo"."FLUXUS_CAT_DEPARTAMENTO"'
        managed = True
        verbose_name = _("Departamento")
        verbose_name_plural = _("Departamentos")

    def __str__(self):
        if self.parent:
            return f"{self.name} (Subdepartamento de {self.parent.name})"
        return self.name


class Position(AuditableModelMixin):
    name = models.CharField(_("Nombre"), max_length=255, db_column="nombre")
    description = models.TextField(
        _("Descripción"), db_column="descripción", blank=True, null=True
    )
    code = models.CharField(_("Código"), max_length=50, db_column="codigo")

    class Meta:
        db_table = '"dbo"."FLUXUS_CAT_PUESTOS"'
        managed = True
        verbose_name = _("Puesto")
        verbose_name_plural = _("Puestos")

    def __str__(self):
        return self.name


class Employee(AuditableModelMixin):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="employee_profile",
        db_column="id_usuario",
        verbose_name=_("Usuario de Sistema"),
    )
    first_name = models.CharField(
        _("Nombres"),
        max_length=255,
        db_column="nombres",
    )
    father_last_name = models.CharField(
        _("Apellido Paterno"),
        max_length=255,
        db_column="ape_paterno",
    )
    mother_last_name = models.CharField(
        _("Apellido Materno"),
        max_length=255,
        db_column="ape_materno",
    )
    gender = models.CharField(
        _("Género"),
        max_length=50,
        choices=GENDER_CHOICES,
        db_column="genero",
    )
    contract_type = models.CharField(
        _("Tipo de Contrato"),
        max_length=100,
        db_column="tipo_contrato",
    )
    degree = models.CharField(
        _("Grado"),
        max_length=100,
        db_column="grado",
    )
    rfc = models.CharField(
        _("RFC"),
        max_length=13,
        db_column="rfc",
    )
    curp = models.CharField(
        _("CURP"),
        max_length=18,
        db_column="curp",
    )
    birth_date = models.DateField(
        _("Fecha de Nacimiento"),
        db_column="fecha_nacimiento",
        null=True,
        blank=True,
    )
    notes = models.TextField(
        _("Notas"),
        db_column="notas",
        blank=True,
        null=True,
    )

    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        db_column="id_departamento",
        verbose_name=_("Departamento"),
    )
    hire_date = models.DateField(
        _("Fecha de Alta"), db_column="feccha_alta", default=timezone.now
    )
    termination_date = models.DateField(
        _("Fecha de Baja"), db_column="fecha_baja", blank=True, null=True
    )
    position = models.ForeignKey(
        Position,
        on_delete=models.PROTECT,
        db_column="id_puesto",
        verbose_name=_("Puesto"),
    )
    status = models.ForeignKey(
        Status,
        on_delete=models.PROTECT,
        db_column="id_estatus",
        verbose_name=_("Estatus"),
    )
    email = models.EmailField(
        _("Correo Electrónico"),
        max_length=255,
        db_column="correo",
    )
    direct_manager = models.ForeignKey(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="subordinates",
        db_column="id_jefe_directo",
        verbose_name=_("Jefe Directo"),
        limit_choices_to={"position__name__istartswith": "JEFE"},
    )

    class Meta:
        db_table = '"dbo"."FLUXUS_CAT_PLANILLA"'
        managed = True
        verbose_name = _("Empleado")
        verbose_name_plural = _("Empleados")
        constraints = [
            CheckConstraint(
                # Cambiamos "check=" por "condition="
                condition=~Q(id=F("direct_manager")),
                name="employee_cannot_be_own_manager",
            )
        ]

    def __str__(self):
        return f"{self.first_name} {self.father_last_name} - {self.position.name}"

    # 3. AGREGA EL MÉTODO CLEAN PARA VALIDACIÓN DE DJANGO
    def clean(self):
        super().clean()
        # Verificamos que el empleado ya exista (tenga ID) y que el ID del jefe sea el mismo que el suyo
        if self.id and self.direct_manager_id == self.id:
            raise ValidationError(
                {"direct_manager": _("Un empleado no puede ser su propio jefe.")}
            )


class MedicalRecord(AuditableModelMixin):
    employee = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE,
        related_name="medical_records",
        db_column="id_planilla",
        verbose_name=_("Empleado"),
    )
    blood_type = models.CharField(
        _("Tipo de Sangre"),
        db_column="tipo_sangre",
        choices=BLOOD_TYPE_CHOICES,
    )
    chronic_diseases = models.TextField(
        _("Enfermedades Crónicas"),
        db_column="enfermedades_cronicas",
        blank=True,
        null=True,
        choices=CHRONIC_DISEASE_CHOICES,
    )
    allergies = models.TextField(
        _("Alergias"),
        db_column="alergias",
        blank=True,
        null=True,
        choices=ALLERGY_CHOICES,
    )
    notes = models.TextField(
        _("Notas"),
        db_column="notas",
        blank=True,
        null=True,
    )

    class Meta:
        db_table = '"dbo"."FLUXUS_DATOS_MEDICOS"'
        managed = True
        verbose_name = _("Dato Médico")
        verbose_name_plural = _("Datos Médicos")

    def __str__(self):
        return f"Datos Médicos - {self.employee}"


class EmergencyContact(AuditableModelMixin):
    name = models.CharField(_("Nombre"), max_length=255, db_column="nombre")
    relationship = models.CharField(
        _("Parentesco"), choices=RELATIONSHIP_CHOICES, db_column="paretesco"
    )
    phone = models.CharField(_("Teléfono"), max_length=20, db_column="telefono")
    second_phone = models.CharField(
        _("Segundo Teléfono"),
        max_length=20,
        db_column="segundo_telefono",
        blank=True,
        null=True,
    )
    email = models.EmailField(
        _("Correo Electrónico"), max_length=255, db_column="correo"
    )
    employee = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE,
        related_name="emergency_contacts",
        db_column="id_planilla",
        verbose_name=_("Empleado"),
    )
    address = models.TextField(
        _("Dirección"),
        max_length=255,
        db_column="direccion",
        blank=True,
        null=True,
    )

    class Meta:
        db_table = '"dbo"."FLUXUS_CAT_CONTACTOS_EMERGENCIA"'
        managed = True
        verbose_name = _("Contacto de Emergencia")
        verbose_name_plural = _("Contactos de Emergencia")

    def __str__(self):
        return f"{self.name} ({self.employee})"


class EmployeeAddress(AuditableModelMixin):
    street = models.CharField(_("Calle"), max_length=255, db_column="calle")
    neighborhood = models.CharField(_("Colonia"), max_length=255, db_column="colonia")

    city = models.ForeignKey(
        City,
        on_delete=models.PROTECT,
        db_column="id_ciudad",
        verbose_name=_("Municipio"),
    )
    state = models.ForeignKey(
        State, on_delete=models.PROTECT, db_column="id_estado", verbose_name=_("Estado")
    )
    country = models.ForeignKey(
        Country, on_delete=models.PROTECT, db_column="id_pais", verbose_name=_("País")
    )

    zip_code = models.CharField(
        _("Código Postal"), max_length=10, db_column="codigo_postal"
    )
    exterior_number = models.CharField(
        _("Número Exterior"), max_length=50, db_column="numero_exterior"
    )
    interior_number = models.CharField(
        _("Número Interior"),
        max_length=50,
        db_column="numero_interior",
        blank=True,
        null=True,
    )
    employee = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE,
        related_name="addresses",
        db_column="id_planilla",
        verbose_name=_("Empleado"),
    )

    class Meta:
        db_table = '"dbo"."FLUXUS_DET_DIRECCIONES_PLANILLA"'
        managed = True
        verbose_name = _("Dirección del Empleado")
        verbose_name_plural = _("Direcciones del Empleado")

    def __str__(self):
        return f"{self.street} {self.exterior_number}, {self.city}"


class Supervision(AuditableModelMixin):
    name = models.CharField(_("Nombre"), max_length=255, db_column="nombre")
    supervised = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE,
        related_name="supervisions_received",
        db_column="supervisado",
        verbose_name=_("Supervisado"),
    )
    supervisor = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name="supervisions_given",
        db_column="usu_superviso",
        verbose_name=_("Supervisor"),
    )
    supervision_date = models.DateTimeField(
        _("Fecha de Supervisión"), db_column="fecha_supervision"
    )
    supervision_type = models.CharField(
        _("Tipo de Supervisión"), max_length=100, db_column="tipo_supervision"
    )
    entity_id = models.IntegerField(_("ID Entidad"), db_column="entidad_id")

    class Meta:
        db_table = '"dbo"."FLUXUS_DET_SUPER"'
        managed = True
        verbose_name = _("Supervisión")
        verbose_name_plural = _("Supervisiones")

    def __str__(self):
        return self.name
