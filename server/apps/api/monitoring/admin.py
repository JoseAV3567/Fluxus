from django.contrib import admin
from django.contrib.contenttypes.admin import GenericTabularInline
from django.contrib.contenttypes.fields import GenericForeignKey
from django.utils.html import format_html, format_html_join
from django.utils.safestring import mark_safe
from unfold.admin import ModelAdmin
from auditlog.models import LogEntry
from apps.api.monitoring.models import TemperatureHumidity

# ==========================================
# 1. TRUCO DE MEMORIA PARA EL INLINE
# ==========================================
if not hasattr(LogEntry, "content_object"):
    GenericForeignKey("content_type", "object_pk").contribute_to_class(
        LogEntry, "content_object"
    )

# ==========================================
# 2. DESREGISTRAR EL LOGENTRY ORIGINAL
# ==========================================
try:
    admin.site.unregister(LogEntry)
except admin.sites.NotRegistered:
    pass


# ==========================================
# 3. MIXIN PARA UNIFICAR EL DISEÑO DE CAMBIOS
# ==========================================
class AuditLogFormatMixin:
    @admin.display(description="Cambios Realizados")
    def ver_cambios_detallados(self, obj):
        if not obj.changes:
            return "Sin cambios"

        try:
            cambios = obj.changes_dict
            detalles_html = []

            for campo, valores in cambios.items():
                if isinstance(valores, list) and len(valores) == 2:
                    valor_viejo, valor_nuevo = valores

                    # Uso correcto y seguro de format_html pasando argumentos
                    html_line = format_html(
                        "<strong>{}:</strong> <del style='color: #ef4444;'>{}</del> ➔ <span style='color: #22c55e; font-weight: bold;'>{}</span>",
                        campo.capitalize(),
                        str(valor_viejo),
                        str(valor_nuevo),
                    )
                    detalles_html.append(html_line)
                else:
                    # Captura los cambios de ManyToMany (que auditlog suele registrar distinto)
                    html_line = format_html(
                        "<strong>{}:</strong> {}", campo.capitalize(), str(valores)
                    )
                    detalles_html.append(html_line)

            # Unimos los fragmentos HTML ya seguros
            return mark_safe("<br>".join(detalles_html))
        except Exception:
            return obj.changes


# ==========================================
# 4. NUESTRO ADMIN DE LOGS PERSONALIZADO
# ==========================================
@admin.register(LogEntry)
class CustomLogEntryAdmin(AuditLogFormatMixin, ModelAdmin):
    list_display = (
        "fecha_creacion",
        "recurso_modificado",
        "accion_realizada",
        "ver_cambios_detallados",
        "usuario_responsable",
    )
    list_filter = ("action",)
    search_fields = ("object_repr", "changes")

    # --- Permisos: SOLO LECTURA ---
    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    # --- Traducciones ---
    @admin.display(description="Fecha de Creación")
    def fecha_creacion(self, obj):
        return obj.timestamp

    @admin.display(description="Recurso")
    def recurso_modificado(self, obj):
        return obj.object_repr

    @admin.display(description="Acción")
    def accion_realizada(self, obj):
        acciones = {0: "Crear", 1: "Actualizar", 2: "Eliminar", 3: "Acceso"}
        return acciones.get(obj.action, "Desconocido")

    @admin.display(description="Usuario")
    def usuario_responsable(self, obj):
        return obj.actor if obj.actor else "Sistema"


# ==========================================
# 5. INLINE PARA LA PANTALLA DE EDICIÓN
# ==========================================
class AuditLogInline(AuditLogFormatMixin, GenericTabularInline):
    model = LogEntry
    extra = 0
    # ¡Aquí estaba el problema visual! Cambiamos 'changes' por nuestra función.
    readonly_fields = (
        "actor",
        "action",
        "ver_cambios_detallados",
        "timestamp",
        "remote_addr",
    )

    ct_field = "content_type"
    ct_fk_field = "object_pk"

    def has_add_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


# ==========================================
# 6. ADMIN DE TEMPERATURE & HUMIDITY
# ==========================================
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
