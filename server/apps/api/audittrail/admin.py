from django.contrib import admin
from django.utils.html import format_html
from auditlog.models import LogEntry
from auditlog.admin import LogEntryAdmin

try:
    admin.site.unregister(LogEntry)
except admin.sites.NotRegistered:
    pass

@admin.register(LogEntry)
class CustomLogEntryAdmin(LogEntryAdmin):
    list_display = [
        'created', 
        'resource_url', 
        'action', 
        'user_url', 
        'cambios_detallados', # Tu tabla dinámica irá aquí
        'motivo_del_cambio'
    ]
    
    list_filter = ['action', 'content_type', 'actor']
    search_fields = ['additional_data', 'changes']

    def motivo_del_cambio(self, obj):
        if obj.additional_data and isinstance(obj.additional_data, dict):
            return obj.additional_data.get('razon_cambio', 'N/A')
        return 'N/A'
    motivo_del_cambio.short_description = 'Motivo (CFR 21)'

    # --- Método modificado con Tabla HTML ---
    def cambios_detallados(self, obj):
        if not obj.changes:
            return "Creación / Sin cambios"
            
        try:
            changes = obj.changes_dict
            
            # 1. Iniciamos la estructura de la tabla con estilos básicos
            html = """
            <table style="width: 100%; text-align: left; border-collapse: collapse; font-size: 12px;">
                <thead>
                    <tr style="border-bottom: 2px solid #ddd;">
                        <th style="padding: 4px 8px;">Columna Modificada</th>
                        <th style="padding: 4px 8px;">Valor Anterior</th>
                        <th style="padding: 4px 8px;">Valor Nuevo</th>
                    </tr>
                </thead>
                <tbody>
            """
            
            # 2. Iteramos dinámicamente sobre CUALQUIER columna que haya cambiado
            for field, values in changes.items():
                if len(values) == 2:
                    val_viejo = values[0] if values[0] else "N/A"
                    val_nuevo = values[1] if values[1] else "N/A"
                    
                    # 3. Agregamos una fila por cada campo modificado
                    html += f"""
                    <tr style="border-bottom: 1px solid #eee;">
                        <td style="padding: 4px 8px;"><b>{field}</b></td>
                        <td style="padding: 4px 8px; color: #dc3545;"><del>{val_viejo}</del></td>
                        <td style="padding: 4px 8px; color: #198754; font-weight: bold;">{val_nuevo}</td>
                    </tr>
                    """
            
            # 4. Cerramos la tabla
            html += "</tbody></table>"
            return format_html(html)
            
        except Exception:
            return str(obj.changes)
            
    cambios_detallados.short_description = 'Detalle de Modificaciones'