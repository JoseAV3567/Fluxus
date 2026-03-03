from django.contrib import admin
from django.contrib.contenttypes.admin import GenericTabularInline
from django.contrib.contenttypes.fields import GenericForeignKey
from django.utils.html import format_html, format_html_join
from django.utils.safestring import mark_safe
from unfold.admin import ModelAdmin
from auditlog.models import LogEntry
from apps.api.monitoring.models import TemperatureHumidity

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
    list_per_page = 20
    list_max_show_all = 200
