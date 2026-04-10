# -*- apps/api/users/admin.py -*-
from django.contrib import admin, messages
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.http import HttpResponseRedirect
from django.urls import path, reverse
from django.utils.html import format_html
from django.utils import timezone
from unfold.admin import ModelAdmin
from django.utils.safestring import mark_safe

from .models import *
from .forms import RoleAdminForm, UserChangeForm


# -*- 2. ADMIN DE CATÁLOGOS -*-
@admin.register(Permission)
class PermissionAdmin(ModelAdmin):
    list_display = ("id", "name", "status")
    search_fields = ("name",)
    list_filter = ("status",)
    list_display_links = ("id", "name", "status")


@admin.register(Role)
class RoleAdmin(ModelAdmin):
    form = RoleAdminForm
    list_display = ("id", "name", "status", "get_permissions_display")
    search_fields = ("name",)
    filter_horizontal = ("permissions",)

    # -*- Optimización: prefetch_related para cargar permisos en una sola consulta -*-
    def get_queryset(self, request):
        queryset = super().get_queryset(request)
        return queryset.prefetch_related("permissions")

    def get_permissions_display(self, obj):
        return ", ".join([p.name for p in obj.permissions.all()])

    get_permissions_display.short_description = "Permisos Asignados"

    # -*- Desactivar botones nativos para evitar errores visuales en Unfold -*-
    def get_form(self, request, obj=None, **kwargs):
        form = super().get_form(request, obj, **kwargs)
        if "permissions" in form.base_fields:
            form.base_fields["permissions"].widget.can_add_related = False
            form.base_fields["permissions"].widget.can_change_related = False
            form.base_fields["permissions"].widget.can_delete_related = False
            form.base_fields["permissions"].widget.can_view_related = False
        return form


# -*- 3. ADMIN DE USUARIO -*-
@admin.register(User)
class CustomUserAdmin(BaseUserAdmin, ModelAdmin):
    form = UserChangeForm

    list_display = (
        "avatar_preview",
        "username",
        "email",
        "status",
        "expiration_info",
        "security_options",
    )
    list_display_links = ("avatar_preview", "username")
    list_filter = ("status", "is_superuser", "roles")
    search_fields = ("username", "email")
    readonly_fields = (
        "avatar_preview_large",
        "last_login",
        "date_joined",
        "password_last_changed",
    )

    filter_horizontal = ("roles",)

    fieldsets = (
        (
            "Información Personal y Avatar",
            {
                "fields": (
                    "avatar_preview_large",
                    "avatar",
                    "email",
                    "status",
                    "changed_your_password",
                )
            },
        ),
        (
            "Credenciales y Seguridad",
            {
                "fields": (
                    "username",
                    "new_password",
                    "confirm_password",
                    "password_last_changed",
                    "roles",
                    "is_superuser",
                ),
                "description": "Si deseas cambiar la contraseña, escribe la nueva arriba. El sistema validará el historial de las últimas 5.",
            },
        ),
        (
            "Metadatos",
            {"fields": ("last_login", "date_joined"), "classes": ("collapse",)},
        ),
    )

    # -*- A. RUTAS PARA ACCIONES DE SEGURIDAD -*-

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path(
                "reset-default/<int:user_id>/",
                self.admin_site.admin_view(self.reset_default_view),
                name="user_reset_default",
            ),
            path(
                "restore-history/<int:user_id>/<int:history_id>/",
                self.admin_site.admin_view(self.restore_history_view),
                name="user_restore_history",
            ),
        ]
        return custom_urls + urls

    # -*- B. LÓGICA DE ACCIONES (VISTAS) -*-

    def reset_default_view(self, request, user_id):
        """Asigna contraseña genérica saltando validación de historial."""
        user = self.get_object(request, user_id)
        if user:
            temp_pass = f"{user.username}Fluxus{user.id}"
            # Se usa check_history=False para permitir el reseteo administrativo
            user.set_password(temp_pass, check_history=False)
            user.save()

            messages.success(
                request,
                format_html(
                    "Contraseña de <b>{}</b> reseteada a: <code>{}</code>",
                    user.username,
                    temp_pass,
                ),
            )
        return HttpResponseRedirect(request.META.get("HTTP_REFERER", "/admin/"))

    def restore_history_view(self, request, user_id, history_id):
        """Restaura un hash de contraseña previo del historial."""
        try:
            user = self.get_object(request, user_id)
            history_entry = PasswordHistory.objects.get(pk=history_id, user=user)

            # Resguardar contraseña actual antes de restaurar
            if user.password:
                PasswordHistory.objects.create(user=user, password=user.password)

            user.password = history_entry.password
            user.password_last_changed = timezone.now()
            user.save()

            # -*- Mantenimiento: limpiar historial antiguo excedente -*-
            last_five_ids = (
                PasswordHistory.objects.filter(user=user)
                .order_by("-date_created")
                .values_list("id", flat=True)[:5]
            )
            PasswordHistory.objects.filter(user=user).exclude(
                id__in=last_five_ids
            ).delete()

            messages.success(
                request,
                f"Contraseña restaurada (Versión del {history_entry.date_created.strftime('%d/%m/%Y')})",
            )
        except Exception as e:
            messages.error(request, f"Error al restaurar: {str(e)}")

        return HttpResponseRedirect(request.META.get("HTTP_REFERER", "/admin/"))

    # -*- C. COMPONENTES VISUALES (UI) -*-

    def expiration_info(self, obj):
        """Muestra visualmente los días restantes de la contraseña."""
        if not obj.password_last_changed:
            return mark_safe(
                '<span style="color: #991b1b; font-size: 11px;">⚠ Sin fecha</span>'
            )

        days_left = obj.days_until_expiration

        if days_left <= 0:
            color, text, bg = "#ef4444", "Expirada", "#fee2e2"
        elif days_left <= 7:
            color, text, bg = "#f59e0b", f"{days_left} días", "#fef3c7"
        else:
            color, text, bg = "#10b981", f"{days_left} días", "#d1fae5"

        return format_html(
            '<div style="background-color: {}; color: {}; padding: 3px 8px; border-radius: 12px; font-size: 11px; font-weight: bold; text-align: center; width: fit-content;">{}</div>',
            bg,
            color,
            text,
        )

    expiration_info.short_description = "Caducidad"

    def security_options(self, obj):
        """Menú de acciones rápidas para reset y restauración."""
        url_reset = reverse("admin:user_reset_default", args=[obj.pk])
        history = obj.password_history.all().order_by("-date_created")[:5]

        if history:
            options_html = ""
            for item in history:
                url_restore = reverse(
                    "admin:user_restore_history", args=[obj.pk, item.pk]
                )
                date_str = item.date_created.strftime("%d/%b %H:%M")
                options_html += (
                    f'<option value="{url_restore}">Versión {date_str}</option>'
                )

            select_html = f"""
                <select onchange="if(this.value && confirm('¿Restaurar esta versión?')) window.location.href=this.value;" 
                        style="width: 100%; border: 1px solid #d1d5db; border-radius: 6px; padding: 4px; font-size: 10px; cursor:pointer;">
                    <option value="" disabled selected>↺ Historial ({history.count()})</option>
                    {options_html}
                </select>
            """
        else:
            select_html = '<div style="font-size: 10px; color: #9ca3af; text-align: center;">Sin historial</div>'

        return format_html(
            """
            <div style="display: flex; flex-direction: column; gap: 6px; width: 140px;">
                <a href="{}" onclick="return confirm('¿Resetear a clave por defecto?');"
                   style="background-color: #fee2e2; color: #991b1b; padding: 4px; border-radius: 6px; text-decoration: none; font-size: 10px; font-weight: bold; text-align: center; border: 1px solid #fecaca;">
                   ⚠ RESET DEFAULT
                </a>
                {}
            </div>
            """,
            url_reset,
            mark_safe(select_html),
        )

    security_options.short_description = "Gestión Claves"

    def avatar_preview(self, obj):
        if obj.avatar:
            return format_html(
                '<img src="{}" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1px solid #e5e7eb;" />',
                obj.avatar.url,
            )
        return mark_safe(
            '<div style="width: 32px; height: 32px; border-radius: 50%; background: #f3f4f6; display: flex; align-items: center; justify-content: center; font-size: 9px; color: #9ca3af;">N/A</div>'
        )

    avatar_preview.short_description = "Avatar"

    def avatar_preview_large(self, obj):
        if obj.avatar:
            return format_html(
                '<div style="display: flex; justify-content: center; margin-bottom: 10px;">'
                '<img src="{}" style="width: 150px; height: 150px; border-radius: 50%; object-fit: cover; border: 4px solid #fff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);" />'
                "</div>",
                obj.avatar.url,
            )
        return mark_safe(
            '<div style="text-align: center; color: #9ca3af; padding: 10px;">Sin imagen</div>'
        )

    avatar_preview_large.short_description = "Vista Previa"


@admin.register(Notification)
class NotificationAdmin(ModelAdmin):
    list_display = (
        "id",
        "title",
        "description",
        "is_read",
        "user",
    )
    search_fields = ("title",)
    list_filter = ("is_read",)
    list_display_links = ("id", "title", "is_read")
