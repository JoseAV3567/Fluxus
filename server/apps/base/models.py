from django.db import models
from unfold.paginator import InfinitePaginator

class Status(models.Model):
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

    paginator = InfinitePaginator
    show_full_result_count = True

    class Meta:
        db_table = "FLUXUS_CAT_ESTATUS"
        verbose_name = "Estatus"
        verbose_name_plural = "Estatus"

    def __str__(self):
        return f"{self.name}"


class Country(models.Model):
    name = models.CharField(max_length=100, verbose_name="Nombre", db_column="nombre")
    status = models.ForeignKey(Status, on_delete=models.CASCADE, db_column="id_estatus")

    class Meta:
        db_table = "FLUXUS_CAT_PAIS"
        verbose_name = "Pais"
        verbose_name_plural = "Paises"

    def __str__(self):
        return self.name


class State(models.Model):
    name = models.CharField(max_length=100, verbose_name="Nombre", db_column="nombre")
    country = models.ForeignKey(Country, on_delete=models.CASCADE, db_column="id_pais")

    class Meta:
        db_table = "FLUXUS_CAT_ESTADO"
        verbose_name = "Estado"
        verbose_name_plural = "Estados"

    def __str__(self):
        return self.name


class City(models.Model):
    name = models.CharField(max_length=100, verbose_name="Nombre", db_column="nombre")
    state = models.ForeignKey(State, on_delete=models.CASCADE, db_column="id_estados")

    class Meta:
        db_table = "FLUXUS_CAT_CIUDAD"
        verbose_name = "Ciudad"
        verbose_name_plural = "Ciudades"

    def __str__(self):
        return self.name

