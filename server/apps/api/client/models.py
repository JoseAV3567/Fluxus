from django.db import models
from apps.base.mixins import AuditableModelMixin
from apps.base.models import *
from django.utils.translation import gettext_lazy as _


# Create your models here.
class Client(AuditableModelMixin):
    name = models.CharField(
        max_length=255, verbose_name="Nombre Cliente", db_column="nombre_cliente"
    )
    folio = models.CharField(
        max_length=50, unique=True, verbose_name="Folio", db_column="folio"
    )
    status = models.ForeignKey(Status, on_delete=models.RESTRICT, db_column="estatus")
    phone = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        verbose_name="Teléfono",
        db_column="telefono",
    )
    email = models.EmailField(
        blank=True, null=True, verbose_name="Correo", db_column="correo"
    )
    category = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name="Categoría Cliente",
        db_column="categoria_cliente",
    )

    notes = models.TextField(
        _("Notas"),
        db_column="notas",
        blank=True,
        null=True,
    )

    class Meta:
        db_table = "FLUXUS_CAT_CLIENTES"
        verbose_name = "Cliente"
        verbose_name_plural = "Clientes"

    def __str__(self):
        return self.name


class ClientContact(AuditableModelMixin):
    name = models.CharField(max_length=255, verbose_name="Nombre", db_column="nombre")
    position = models.CharField(
        max_length=150, blank=True, null=True, verbose_name="Puesto", db_column="puesto"
    )
    phone = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        verbose_name="Teléfono",
        db_column="telefono",
    )
    title = models.CharField(
        max_length=50, blank=True, null=True, verbose_name="Título", db_column="titulo"
    )
    treatment = models.CharField(
        max_length=50, blank=True, null=True, verbose_name="Trato", db_column="trato"
    )
    email = models.EmailField(
        blank=True, null=True, verbose_name="Email", db_column="email"
    )
    client = models.ForeignKey(Client, on_delete=models.CASCADE, db_column="id_cliente")

    class Meta:
        db_table = "FLUXUS_DET_CONTACTOS_CLIENTE"
        verbose_name = "Contacto de Cliente"
        verbose_name_plural = "Contactos de Clientes"

    def __str__(self):
        return self.name


class ClientAddress(AuditableModelMixin):
    street = models.CharField(max_length=255, verbose_name="Calle", db_column="calle")
    neighborhood = models.CharField(
        max_length=255, verbose_name="Colonia", db_column="colonia"
    )
    delegation = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        verbose_name="Delegación",
        db_column="delegacion",
    )
    city = models.ForeignKey(City, on_delete=models.RESTRICT, db_column="id_ciudad")
    state = models.ForeignKey(State, on_delete=models.RESTRICT, db_column="id_estado")
    country = models.ForeignKey(Country, on_delete=models.RESTRICT, db_column="id_pais")
    zip_code = models.CharField(
        max_length=20, verbose_name="Código Postal", db_column="codigo_postal"
    )
    client = models.ForeignKey(Client, on_delete=models.CASCADE, db_column="id_cliente")
    address_type = models.CharField(
        max_length=100, verbose_name="Tipo Dirección", db_column="tipo_direccion"
    )
    interior_number = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        verbose_name="Número Interior",
        db_column="numero_interior",
    )
    exterior_number = models.CharField(
        max_length=50, verbose_name="Número Exterior", db_column="numero_exterior"
    )

    class Meta:
        db_table = "FLUXUS_DET_DIRECCIONES_CLIENTE"
        verbose_name = "Dirección de Cliente"
        verbose_name_plural = "Direcciones de Clientes"

    def __str__(self):
        return f"{self.street} {self.exterior_number}"


class ClientSample(AuditableModelMixin):
    letter_name = models.CharField(
        max_length=255, verbose_name="Nombre Carta", db_column="nombre_carta"
    )
    client_code = models.CharField(
        max_length=100, verbose_name="Clave Cliente", db_column="clave_cliente"
    )
    client = models.ForeignKey(Client, on_delete=models.CASCADE, db_column="id_cliente")
    required_date = models.DateField(
        verbose_name="Fecha Requerida", db_column="fecha_requerida"
    )

    class Meta:
        db_table = "FLUXUS_CLIENTE_MUESTRA"
        verbose_name = "Muestra de Cliente"
        verbose_name_plural = "Muestras de Clientes"

    def __str__(self):
        return self.letter_name


class FinancialInformation(AuditableModelMixin):
    account_number = models.CharField(
        max_length=100, verbose_name="Número de Cuenta", db_column="numero_cuenta"
    )
    currency_type = models.CharField(
        max_length=50, verbose_name="Tipo de Moneda", db_column="tipo_moneda"
    )
    credit_limit = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        verbose_name="Límite de Crédito",
        db_column="limite_credi",
    )
    rfc = models.CharField(max_length=20, verbose_name="RFC", db_column="rfc")
    # Referencia al modelo Client que creamos en el paso anterior
    client = models.OneToOneField(
        Client,
        on_delete=models.CASCADE,
        db_column="id_cliente",
        related_name="financial_info",
    )

    class Meta:
        db_table = "FLUXUS_DET_INFORMACION_FINANCIERA"
        verbose_name = "Información Financiera"
        verbose_name_plural = "Información Financiera"

    def __str__(self):
        return f"{self.rfc} - Cliente ID {self.client_id}"
