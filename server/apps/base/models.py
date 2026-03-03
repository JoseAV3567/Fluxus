from django.db import models
from apps.base.choices import *
from simple_history.models import HistoricalRecords
from unfold.paginator import InfinitePaginator


class Status(models.Model):
    name = models.CharField(
        max_length=100,
        verbose_name="Name",
        db_column="nombre",
        unique=True,
        error_messages={"unique": "Ya existe un registro con este Nombre"},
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
