from django.contrib import admin
from apps.api.base.models import Status
from unfold.admin import ModelAdmin


@admin.register(Status)
class StatusAdmin(ModelAdmin):
    list_display = ("id", "name", "description", "status_type")
    list_filter = ("name", "status_type")
    search_fields = ("name",)
    list_display_links = ("id", "name", "description", "status_type")
