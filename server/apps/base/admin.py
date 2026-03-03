from django.contrib import admin
from apps.base.models import Status
from unfold.admin import ModelAdmin


@admin.register(Status)
class StatusAdmin(ModelAdmin):
    list_display = (
        "id",
        "name",
        "description",
    )
    list_filter = ("name",)
    search_fields = ("name",)
    list_display_links = (
        "id",
        "name",
        "description",
    )
