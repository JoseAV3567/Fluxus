from django.contrib import admin
from apps.api.roster.models import *
from unfold.admin import ModelAdmin, TabularInline, StackedInline

# --- 1. TABLAS RELACIONADAS COMO PESTAÑAS ---


class MedicalRecordInline(TabularInline):
    model = MedicalRecord
    extra = 1
    tab = True


class EmergencyContactInline(TabularInline):
    model = EmergencyContact
    extra = 1
    tab = True


class EmployeeAddressInline(StackedInline):
    model = EmployeeAddress
    extra = 1
    tab = True


class SupervisionInline(TabularInline):
    model = Supervision
    fk_name = "supervised"
    extra = 0
    tab = True


# --- 2. REGISTRO DE CATÁLOGOS ---


@admin.register(Department)
class DepartmentAdmin(ModelAdmin):
    list_display = ("id", "name", "description", "parent__name")
    search_fields = ("name",)
    list_display_links = ("id", "name", "description")


@admin.register(Position)
class CodeAdmin(ModelAdmin):
    list_display = ("id", "name", "description", "code")
    search_fields = ("name", "code")
    list_display_links = ("id", "name", "description", "code")


# --- 3. REGISTRO DEL EMPLEADO (SIN DIVISIONES EXTRA) ---


@admin.register(Employee)
class EmployeeAdmin(ModelAdmin):
    list_display = (
        "id",
        "first_name",
        "father_last_name",
        "mother_last_name",
        "position",
        "department",
    )
    search_fields = ("first_name", "father_last_name", "rfc", "curp")
    list_display_links = ("id", "first_name", "father_last_name", "mother_last_name")

    # Todo en una sola pestaña principal tal cual tu modelo
    fieldsets = (
        (
            "Información General",
            {
                "classes": [
                    "tab"
                ],  # Mantenemos esto para que sea la primera pestaña y no se mezcle con las de
                "fields": (
                    # Agrupé algunos en la misma línea para que no quede tan largo,
                    # pero siguen el orden exacto de tu models.py
                    ("first_name", "father_last_name", "mother_last_name"),
                    ("gender", "contract_type", "degree"),
                    ("rfc", "curp", "birth_date"),
                    ("department", "position", "status","email"),
                    ("hire_date", "termination_date"),
                    "notes",
                ),
            },
        ),
    )

    inlines = [
        MedicalRecordInline,
        EmergencyContactInline,
        EmployeeAddressInline,
        SupervisionInline,
    ]
