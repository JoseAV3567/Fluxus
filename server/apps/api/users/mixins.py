# -*- apps/api/users/mixins.py -*-
import unicodedata
from django.apps import apps
from django.core.exceptions import ValidationError
from django.contrib.auth.hashers import check_password
from django.utils import timezone
from django.conf import settings
from datetime import timedelta


class UserBehaviorMixin:

    @property
    def avatar_url(self):
        return self.avatar.url if self.avatar else None

    # -*- PROPIEDAD GLOBAL PARA EL INICIO DE SESIÓN -*-
    @property
    def is_active(self):
        """
        Django usa esta propiedad internamente para permitir el inicio de sesión.
        Si esto devuelve False, el usuario NO podrá iniciar sesión, sea quien sea.
        """
        if not self.estatus:
            return False

        estatus_usuario_limpio = (
            unicodedata.normalize("NFKD", self.estatus.name)
            .encode("ASCII", "ignore")
            .decode("utf-8")
            .lower()
        )
        return estatus_usuario_limpio == "activo"

    # -*- LÓGICA DE ACCESO AL PANEL (is_staff) -*-
    @property
    def is_staff(self):
        # 1. REGLA DE ORO: Si el usuario no está "Activo", nadie entra (ni el superusuario).
        if not self.is_active:
            return False

        # 2. Si está activo y es superusuario, entra directo.
        if self.is_superuser:
            return True

        # 3. Si no es superusuario, debe tener el rol "administrador" y ese rol también debe estar activo.
        for role in self.roles.all():
            nombre_rol_limpio = (
                unicodedata.normalize("NFKD", role.name)
                .encode("ASCII", "ignore")
                .decode("utf-8")
                .lower()
            )

            if nombre_rol_limpio == "administrador":
                if role.estatus:
                    nombre_estatus_limpio = (
                        unicodedata.normalize("NFKD", role.estatus.name)
                        .encode("ASCII", "ignore")
                        .decode("utf-8")
                        .lower()
                    )

                    if nombre_estatus_limpio == "activo":
                        return True

        return False

    # ... (El resto de tus métodos get_all_custom_permissions, has_perm, etc. se quedan igual)

    # -*- HELPER DE NORMALIZACIÓN -*-
    def get_all_custom_permissions(self):
        if not hasattr(self, "_cached_custom_perms"):
            perms = set()
            for role in self.roles.prefetch_related("permisos"):
                for p in role.permisos.all():
                    p_norm = (
                        unicodedata.normalize("NFKD", p.nombre)
                        .encode("ASCII", "ignore")
                        .decode("utf-8")
                        .lower()
                    )
                    perms.add(p_norm)
            self._cached_custom_perms = perms
        return self._cached_custom_perms

    def has_module_perms(self, app_label):
        return self.is_superuser or self.is_staff

    # -*- MAPEO DE PERMISOS -*-
    def has_perm(self, perm, obj=None):
        # -*- SUPERUSER: Acceso total e irrestricto -*-
        if self.is_superuser:
            return True

        try:
            app_label, action_model = perm.split(".")
            action = action_model.split("_")[0]
        except ValueError:
            return False

        # -*- PROTECCIÓN ABSOLUTA DE LOS MODELOS DE USUARIOS -*-
        if app_label == "users":
            if action in ["add", "change", "delete"]:
                return False

        # -*- EVALUACIÓN POR ROLES -*-
        mis_permisos = self.get_all_custom_permissions()

        # Si el usuario no tiene ningún permiso, denegamos todo
        if not mis_permisos:
            return False

        # -*- ROL ELIMINAR -*-
        # Solo retorna True si explícitamente tiene el permiso "eliminar"
        if action == "delete":
            return "eliminar" in mis_permisos

        # -*- ROL AGREGAR -*-
        if action == "add":
            return "agregar" in mis_permisos or "subir archivos" in mis_permisos

        # -*- ROL ESCRITURA (Modificar) -*-
        if action == "change":
            return "escritura" in mis_permisos or "subir archivos" in mis_permisos

        # -*- ROL LECTURA -*-
        # Permitimos 'view' si tiene el rol de lectura, o implícitamente si puede hacer algo más
        if action == "view":
            permisos_validos = {
                "lectura",
                "escritura",
                "agregar",
                "eliminar",
                "subir archivos",
            }
            return bool(permisos_validos.intersection(mis_permisos))

        return False

    # -*- LÓGICA DE CONTRASEÑAS Y AVATAR -*-
    @property
    def is_password_expired(self):
        if not self.password_last_changed:
            return False
        dias_vigencia = getattr(settings, "PASSWORD_EXPIRY_DAYS", 90)
        fecha_expiracion = self.password_last_changed + timedelta(days=dias_vigencia)
        return timezone.now() > fecha_expiracion

    @property
    def days_until_expiration(self):
        if not self.password_last_changed:
            return 0
        dias_vigencia = getattr(settings, "PASSWORD_EXPIRY_DAYS", 90)
        fecha_expiracion = self.password_last_changed + timedelta(days=dias_vigencia)
        delta = fecha_expiracion - timezone.now()
        return max(delta.days, 0)

    def set_password(self, raw_password, check_history=True):
        PasswordHistory = apps.get_model("users", "PasswordHistory")

        if check_history and self.pk:
            recent_history = PasswordHistory.objects.filter(user=self).order_by(
                "-date_created"
            )[:5]
            if self.password and check_password(raw_password, self.password):
                raise ValidationError(
                    "No puedes utilizar tu contraseña actual nuevamente."
                )
            for entry in recent_history:
                if check_password(raw_password, entry.password):
                    raise ValidationError(
                        "Esta contraseña ya fue utilizada recientemente."
                    )

        if self.pk and self.password:
            PasswordHistory.objects.create(user=self, password=self.password)

        if self.pk:
            last_five_ids = (
                PasswordHistory.objects.filter(user=self)
                .order_by("-date_created")
                .values_list("id", flat=True)[:5]
            )
            PasswordHistory.objects.filter(user=self).exclude(
                id__in=last_five_ids
            ).delete()

        self.password_last_changed = timezone.now()
        super().set_password(raw_password)
