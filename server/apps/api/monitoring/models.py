from django.db import models
from unfold.paginator import InfinitePaginator


class TemperatureHumidity(models.Model):
    temperature = models.FloatField(verbose_name="Temperature", db_column="temperatura")
    humidity = models.FloatField(verbose_name="Humidity", db_column="humedad")
    timestamp = models.DateTimeField(
        auto_now_add=True, verbose_name="Timestamp", db_column="fecha_hora_captura"
    )
    locations = models.CharField(
        max_length=255, verbose_name="Ubication", db_column="ubicacion"
    )
    instruments = models.CharField(
        max_length=255, verbose_name="Instrument", db_column="instrumento"
    )
    paginator = InfinitePaginator
    show_full_result_count = True

    class Meta:
        db_table = "FLUXUS_CAT_TEMPERATURA_HUMEDAD"
        verbose_name = "Temperature and Humidity"
        verbose_name_plural = "Temperature and Humidity"

    def __str__(self):
        return f"Temp: {self.temperature}°C, Humidity: {self.humidity}%, Time: {self.timestamp}"
