from django.contrib import admin, messages
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.http import HttpResponseRedirect
from django.urls import path, reverse
from django.utils.html import format_html
from django.utils import timezone
from unfold.admin import ModelAdmin
from apps.api.users.models import Role, Permiso, User
from django.utils.safestring import mark_safe

from .models import User, Role, Permiso, PasswordHistory
from .forms import RoleAdminForm, UserChangeForm

# -*- 2. ADMIN DE CATÁLOGOS -*-


@admin.register(Permiso)
class PermisoAdmin(ModelAdmin):
    list_display = ("id", "nombre", "estatus")
    search_fields = ("nombre",)
    list_filter = ("estatus",)
    list_display_links = ("id", "nombre", "estatus")


@admin.register(Role)
class RoleAdmin(ModelAdmin):  # <-- Asegúrate de que esté usando el ModelAdmin de Unfold
    list_display = ("id", "name", "estatus", "get_permisos")
    search_fields = ("name",)
    filter_horizontal = ("permisos",)

    # -*- Optimización (MUY IMPORTANTE): prefetch_related carga los permisos en una sola consulta extra -*-
    def get_queryset(self, request):
        queryset = super().get_queryset(request)
        return queryset.prefetch_related("permisos")

    def get_permisos(self, obj):
        return ", ".join([p.nombre for p in obj.permisos.all()])

    get_permisos.short_description = "Permisos Asignados"

    # -*- Apagamos los botones nativos de Django (lápiz, cruz, ojo, más) para arreglar el bug visual de Unfold -*-
    def get_form(self, request, obj=None, **kwargs):
        form = super().get_form(request, obj, **kwargs)
        if "permisos" in form.base_fields:
            form.base_fields["permisos"].widget.can_add_related = False
            form.base_fields["permisos"].widget.can_change_related = False
            form.base_fields["permisos"].widget.can_delete_related = False
            form.base_fields["permisos"].widget.can_view_related = False
        return form


# -*- 3. ADMIN DE USUARIO (ACTUALIZADO) -*-


@admin.register(User)
class CustomUserAdmin(BaseUserAdmin, ModelAdmin):
    form = UserChangeForm

    list_display = (
        "avatar_preview",
        "username",
        "email",
        "estatus",
        "vigencia_info",
        "opciones_seguridad",
    )
    list_display_links = ("avatar_preview", "username")
    list_filter = ("estatus", "is_superuser", "roles")
    search_fields = ("username", "email")
    readonly_fields = (
        "avatar_preview_large",
        "last_login",
        "date_joined",
        "password_last_changed",
    )

    # -*- Interfaz para agregar/quitar Roles fácilmente -*-
    filter_horizontal = ("roles",)

    fieldsets = (
        (
            "Información Personal y Avatar",
            {"fields": ("avatar_preview_large", "avatar", "email", "estatus")},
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
                "description": "Si deseas cambiar la contraseña, escribe la nueva abajo. El sistema validará que no sea una de las últimas 5.",
            },
        ),
        (
            "Metadatos",
            {"fields": ("last_login", "date_joined"), "classes": ("collapse",)},
        ),
    )

    # -*- A. RUTAS PERSONALIZADAS (URLs) -*-

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path(
                "reset-default/<int:user_id>/",
                self.admin_site.admin_view(self.view_reset_default),
                name="user_reset_default",
            ),
            path(
                "restore-history/<int:user_id>/<int:history_id>/",
                self.admin_site.admin_view(self.view_restore_history),
                name="user_restore_history",
            ),
        ]
        return custom_urls + urls

    # -*- B. LÓGICA DE VISTAS (Actions) -*-

    def view_reset_default(self, request, user_id):
        """Asigna una contraseña genérica SIN validar historial."""
        user = self.get_object(request, user_id)
        if user:
            nuevo_pass = f"{user.username}Fluxus{user.id}"

            # -*- Al pasar check_history=False, saltamos la validación de las últimas 5 pero SÍ se guarda la actual en el historial -*-
            user.set_password(nuevo_pass, check_history=False)
            user.save()

            messages.success(
                request,
                format_html(
                    "Contraseña de <b>{}</b> reseteada a: <code>{}</code><br>Vigencia reiniciada.",
                    user.username,
                    nuevo_pass,
                ),
            )
        return HttpResponseRedirect(request.META.get("HTTP_REFERER", "/admin/"))

    def view_restore_history(self, request, user_id, history_id):
        """Restaura una contraseña antigua (Hash directo)."""
        try:
            user = self.get_object(request, user_id)
            history_item = PasswordHistory.objects.get(pk=history_id, user=user)

            # -*- Guardamos la contraseña ACTUAL en el historial antes de quitarla -*-
            if user.password:
                PasswordHistory.objects.create(user=user, password=user.password)

            # -*- Restauramos el Hash antiguo directamente sin usar set_password() -*-
            user.password = history_item.password
            user.password_last_changed = timezone.now()
            user.save()

            # -*- Limpiamos historial si excede 5 versiones -*-
            last_five = (
                PasswordHistory.objects.filter(user=user)
                .order_by("-date_created")
                .values_list("id", flat=True)[:5]
            )
            PasswordHistory.objects.filter(user=user).exclude(id__in=last_five).delete()

            messages.success(
                request,
                f"Contraseña restaurada exitosamente (Versión del {history_item.date_created.strftime('%d/%m/%Y')})",
            )
        except Exception as e:
            messages.error(request, f"Error al restaurar: {str(e)}")

        return HttpResponseRedirect(request.META.get("HTTP_REFERER", "/admin/"))

    # -*- C. RENDERIZADO VISUAL (UI Methods) -*-

    def vigencia_info(self, obj):
        if not obj.password_last_changed:
            # -*- Usar mark_safe para HTML estático -*-
            return mark_safe(
                '<span style="color: #991b1b; font-weight: bold; font-size: 11px;">⚠ Sin fecha</span>'
            )

        dias_restantes = obj.days_until_expiration

        if dias_restantes <= 0:
            color = "#ef4444"
            texto = "Expirada"
            bg = "#fee2e2"
        elif dias_restantes <= 7:
            color = "#f59e0b"
            texto = f"{dias_restantes} días"
            bg = "#fef3c7"
        else:
            color = "#10b981"
            texto = f"{dias_restantes} días"
            bg = "#d1fae5"

        return format_html(
            '<div style="background-color: {}; color: {}; padding: 3px 8px; border-radius: 12px; font-size: 11px; font-weight: bold; text-align: center; width: fit-content;">{}</div>',
            bg,
            color,
            texto,
        )

    vigencia_info.short_description = "Caducidad"

    def opciones_seguridad(self, obj):
        url_reset = reverse("admin:user_reset_default", args=[obj.pk])
        historial = obj.password_history.all().order_by("-date_created")[:5]

        if historial:
            options_html = ""
            for item in historial:
                url_restore = reverse(
                    "admin:user_restore_history", args=[obj.pk, item.pk]
                )
                fecha = item.date_created.strftime("%d/%b %H:%M")
                options_html += (
                    f'<option value="{url_restore}">Versión {fecha}</option>'
                )

            select_ui = f"""
                <select onchange="if(this.value && confirm('¿Restaurar esta versión?')) window.location.href=this.value;" 
                        style="width: 100%; border: 1px solid #d1d5db; border-radius: 6px; padding: 4px; font-size: 10px; cursor:pointer;">
                    <option value="" disabled selected>↺ Historial ({historial.count()})</option>
                    {options_html}
                </select>
            """
        else:
            select_ui = '<div style="font-size: 10px; color: #9ca3af; text-align: center; padding: 2px;">Sin historial</div>'

        # -*- Pasar select_ui por mark_safe en lugar de format_html -*-
        return format_html(
            """
            <div style="display: flex; flex-direction: column; gap: 6px; width: 140px;">
                <a href="{}" onclick="return confirm('¿Resetear a clave por defecto? Esta acción ignora el historial.');"
                   style="background-color: #fee2e2; color: #991b1b; padding: 4px; border-radius: 6px; 
                          text-decoration: none; font-size: 10px; font-weight: bold; text-align: center; border: 1px solid #fecaca; transition: 0.2s;"
                   onmouseover="this.style.backgroundColor='#fecaca'" onmouseout="this.style.backgroundColor='#fee2e2'">
                   ⚠ RESET DEFAULT
                </a>
                {}
            </div>
            """,
            url_reset,
            mark_safe(select_ui),
        )

    opciones_seguridad.short_description = "Gestión Claves"

    def avatar_preview(self, obj):
        if obj.avatar:
            return format_html(
                '<img src="{}" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1px solid #e5e7eb;" />',
                obj.avatar.url,
            )

        # -*- Usar mark_safe -*-
        return mark_safe(
            '<div style="width: 32px; height: 32px; border-radius: 50%; background: #f3f4f6; display: flex; align-items: center; justify-content: center; font-size: 9px; color: #9ca3af;">N/A</div>'
        )

    avatar_preview.short_description = "Avatar"

    def avatar_preview_large(self, obj):
        if obj.avatar:
            return format_html(
                """
                <div style="display: flex; justify-content: center; margin-bottom: 10px;">
                    <img src="{}" style="width: 150px; height: 150px; border-radius: 50%; object-fit: cover; border: 4px solid #fff; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);" />
                </div>
                """,
                obj.avatar.url,
            )

        # -*- Usar mark_safe -*-
        return mark_safe(
            '<div style="text-align: center; color: #9ca3af; padding: 10px;">Sin imagen</div>'
        )

    avatar_preview_large.short_description = "Vista Previa"
