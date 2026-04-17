from django.contrib import admin
from .models import (
    Client,
    ClientContact,
    ClientAddress,
    ClientSample,
    GenericName,
    CommercialName,
    SampleClassification,
    SampleDetail,
    PharmaceuticalForm,
    ReceptionRegistry,
    Area,
    Category,
    SampleType,
    Determination,
    Specification,
    ReferenceMethod,
    TestAssignment,
)


@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    list_display = ("name", "phone", "email", "category", "status")
    search_fields = ("name", "email", "phone")
    list_filter = ("status", "category")


@admin.register(ReceptionRegistry)
class ReceptionRegistryAdmin(admin.ModelAdmin):
    list_display = ("sample_control_key", "batch", "received_date", "status")
    search_fields = ("sample_control_key", "batch", "report_key")
    list_filter = ("received_date", "status", "origin_country")


@admin.register(TestAssignment)
class TestAssignmentAdmin(admin.ModelAdmin):
    list_display = ("id", "reception_registry", "assigned_user", "priority", "area")
    search_fields = ("assigned_user",)
    list_filter = ("priority", "area", "category", "sample_type")


@admin.register(ClientAddress)
class ClientAddressAdmin(admin.ModelAdmin):
    list_display = ("street", "exterior_number", "neighborhood", "client", "city")
    search_fields = ("street", "neighborhood", "zip_code")


@admin.register(ClientContact)
class ClientContactAdmin(admin.ModelAdmin):
    list_display = ("name", "position", "phone", "client")
    search_fields = ("name", "email", "phone")


@admin.register(ClientSample)
class ClientSampleAdmin(admin.ModelAdmin):
    list_display = ("letter_name", "client_code", "client", "required_date")
    search_fields = ("letter_name", "client_code")
