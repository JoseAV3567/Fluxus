# -*- apps/api/users/mixins.py -*-
import unicodedata
from django.apps import apps
from django.core.exceptions import ValidationError
from django.contrib.auth.hashers import check_password
from django.utils import timezone
from django.conf import settings
from django.utils.translation import gettext_lazy as _
from datetime import timedelta


class UserBehaviorMixin:

    @property
    def avatar_url(self):
        return self.avatar.url if self.avatar else None

    # -*- Determina si el usuario puede iniciar sesión según su estado -*-
    @property
    def is_active(self):
        if not self.status:
            return False

        # Se normaliza para comparar contra el valor "activo" de la BD
        clean_user_status = (
            unicodedata.normalize("NFKD", self.status.name)
            .encode("ASCII", "ignore")
            .decode("utf-8")
            .lower()
        )
        return clean_user_status == "activo"

    # -*- Define si el usuario tiene acceso al panel de administración -*-
    @property
    def is_staff(self):
        if not self.is_active:
            return False

        if self.is_superuser:
            return True

        for role in self.roles.all():
            clean_role_name = (
                unicodedata.normalize("NFKD", role.name)
                .encode("ASCII", "ignore")
                .decode("utf-8")
                .lower()
            )

            # El rol debe ser "administrador" y estar en estado "activo"
            if clean_role_name == "administrador":
                if role.status:
                    clean_status_name = (
                        unicodedata.normalize("NFKD", role.status.name)
                        .encode("ASCII", "ignore")
                        .decode("utf-8")
                        .lower()
                    )
                    if clean_status_name == "activo":
                        return True
        return False

    # -*- Recupera y cachea los nombres de permisos personalizados del usuario -*-
    def get_all_custom_permissions(self):
        if not hasattr(self, "_cached_custom_perms"):
            perms = set()
            for role in self.roles.prefetch_related("permissions"):
                for p in role.permissions.all():
                    p_norm = (
                        unicodedata.normalize("NFKD", p.name)
                        .encode("ASCII", "ignore")
                        .decode("utf-8")
                        .lower()
                    )
                    perms.add(p_norm)
            self._cached_custom_perms = perms
        return self._cached_custom_perms

    def has_module_perms(self, app_label):
        return self.is_superuser or self.is_staff

    # -*- Mapeo de acciones de Django a los strings de permisos en español -*-
    def has_perm(self, perm, obj=None):
        if self.is_superuser:
            return True

        try:
            app_label, action_model = perm.split(".")
            action = action_model.split("_")[0]
        except ValueError:
            return False

        # Restricción de seguridad: no modificar usuarios vía admin si no es superuser
        if app_label == "users":
            if action in ["add", "change", "delete"]:
                return False

        my_permissions = self.get_all_custom_permissions()

        if not my_permissions:
            return False

        # Validación contra los valores literales de la base de datos
        if action == "delete":
            return "eliminar" in my_permissions

        if action == "add":
            return "agregar" in my_permissions or "subir archivos" in my_permissions

        if action == "change":
            return "escritura" in my_permissions or "subir archivos" in my_permissions

        if action == "view":
            valid_permissions = {
                "lectura",
                "escritura",
                "agregar",
                "eliminar",
                "subir archivos",
            }
            return bool(valid_permissions.intersection(my_permissions))

        return False

    # -*- Verifica si la contraseña ha superado los días de validez configurados -*-
    @property
    def is_password_expired(self):
        if not self.password_last_changed:
            return False
        expiry_days = getattr(settings, "PASSWORD_EXPIRY_DAYS", 90)
        expiration_date = self.password_last_changed + timedelta(days=expiry_days)
        return timezone.now() > expiration_date

    # -*- Calcula cuántos días restan antes de que expire la contraseña -*-
    @property
    def days_until_expiration(self):
        if not self.password_last_changed:
            return 0
        expiry_days = getattr(settings, "PASSWORD_EXPIRY_DAYS", 90)
        expiration_date = self.password_last_changed + timedelta(days=expiry_days)
        delta = expiration_date - timezone.now()
        return max(delta.days, 0)

    def set_password(self, raw_password, check_history=True):
        password_history_model = apps.get_model("users", "PasswordHistory")

        if check_history and self.pk:
            # 1. Verificar si es la contraseña actual
            if self.password and check_password(raw_password, self.password):
                super().set_password(raw_password)
                self.password_last_changed = timezone.now()
                return  # Salimos para no ejecutar la lógica de historial ni el error

            # 2. Verificar contra el historial de las últimas 5
            recent_history = password_history_model.objects.filter(user=self).order_by(
                "-date_created"
            )[:5]
            for entry in recent_history:
                if check_password(raw_password, entry.password):
                    raise ValidationError(
                        _("Esta contraseña ya fue utilizada recientemente.")
                    )

        # 3. Guardar en el historial solo si es una contraseña NUEVA
        if self.pk and self.password:
            password_history_model.objects.create(user=self, password=self.password)

        # 4. Limpieza de historial (mantener solo 5)
        if self.pk:
            last_five_ids = (
                password_history_model.objects.filter(user=self)
                .order_by("-date_created")
                .values_list("id", flat=True)[:5]
            )
            password_history_model.objects.filter(user=self).exclude(
                id__in=last_five_ids
            ).delete()

        self.password_last_changed = timezone.now()
        super().set_password(raw_password)
