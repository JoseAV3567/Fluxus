from django.contrib import admin
from apps.api.monitoring.models import TemperatureHumidity
from unfold.admin import ModelAdmin


@admin.register(TemperatureHumidity)
class TemperatureHumidityAdmin(ModelAdmin):
    list_display = (
        "id",
        "temperature",
        "humidity",
        "timestamp",
        "locations",
        "instruments",
    )
    list_filter = ("temperature", "humidity", "locations")
    search_fields = ("locations",)
    list_display_links = ("id", "temperature", "humidity", "locations", "instruments")

    list_per_page = 15
    list_max_show_all = 200
