from django.db import models
from apps.base.choices import *
from unfold.paginator import InfinitePaginator


class Status(models.Model):
    # -*- Al no tener blank=True ni null=True, Django lo hace obligatorio por defecto -*-
    name = models.CharField(
        max_length=100,
        verbose_name="Name",
        db_column="nombre",
        unique=True,
        error_messages={
            "unique": "Ya existe un registro con este Nombre",
            "blank": "El nombre del estatus es obligatorio",  # -*- Mensaje si llega vacío desde un formulario -*-
            "null": "El nombre del estatus no puede ser nulo",  # -*- Mensaje si llega nulo desde la API -*-
        },
    )

    # -*- Este campo es opcional gracias a blank=True y null=True -*-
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
