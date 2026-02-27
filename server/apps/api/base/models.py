from django.db import models
from apps.api.base.choices import *
from simple_history.models import HistoricalRecords


class Status(models.Model):
    name = models.CharField(max_length=100, verbose_name="Name", db_column="nombre")
    description = models.TextField(
        blank=True, null=True, verbose_name="Description", db_column="descripcion"
    )
    status_type = models.CharField(
        max_length=50,
        choices=STATUS_TYPE,
        default="GENERAL",
        verbose_name="tipo_estatus",
        db_column="tipo_estatus",
    )
    history = HistoricalRecords()

    class Meta:
        db_table = "FLUXUS_CAT_ESTATUS"
        verbose_name = "Estatus"
        verbose_name_plural = "Estatus"

    def __str__(self):
        return f"{self.name}"
