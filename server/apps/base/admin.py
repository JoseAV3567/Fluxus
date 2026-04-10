from django.contrib import admin
from apps.base.models import *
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


@admin.register(Country)
class StatusAdmin(ModelAdmin):
    list_display = (
        "id",
        "name",
        "status__name",
    )
    list_filter = ("name",)
    search_fields = ("name",)
    list_display_links = (
        "id",
        "name",
        "status__name",
    )


@admin.register(State)
class StateAdmin(ModelAdmin):
    list_display = (
        "id",
        "name",
        "country__name",
    )
    list_filter = ("country__name",)
    search_fields = ("name", "country__name")
    list_display_links = ("id", "name", "country__name")


@admin.register(City)
class CityAdmin(ModelAdmin):
    list_display = (
        "id",
        "name",
        "state__name"
    )
    list_filter = ("state__name",)
    search_fields = ("name", "state__name")
    list_display_links = (
        "id",
        "name",
    )
