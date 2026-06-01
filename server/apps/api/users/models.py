# apps/api/users/models.py
from django.db import models
from django.contrib.auth.models import (
    AbstractBaseUser,
    BaseUserManager,
    PermissionsMixin,
)
from django.utils.translation import gettext_lazy as _
from django.core.exceptions import ValidationError
from django.utils import timezone
from django.apps import apps

from apps.base.models import Status
from .utils import user_profile_path
from .mixins import UserBehaviorMixin
from apps.api.users.choices import *
from apps.base.mixins import AuditableModelMixin


class Permission(AuditableModelMixin):
    name = models.CharField(max_length=255, db_column="nombre", unique=True)
    status = models.ForeignKey(
        Status,
        on_delete=models.PROTECT,
        db_column="id_estatus",
        verbose_name=_("Status"),
    )

    class Meta:
        db_table = "FLUXUS_CAT_PERMISOS"
        managed = True

    def __str__(self):
        return self.name


class Role(AuditableModelMixin):
    name = models.CharField(_("Name"), max_length=255, db_column="nombre", unique=True)
    status = models.ForeignKey(
        Status,
        on_delete=models.PROTECT,
        db_column="id_estatus",
        verbose_name=_("Status"),
    )
    permissions = models.ManyToManyField(
        Permission, related_name="roles", db_table="FLUXUS_DET_PERMISOS_ROLES"
    )

    class Meta:
        db_table = "FLUXUS_CAT_ROLES"
        managed = True

    def __str__(self):
        return self.name


class UserManager(BaseUserManager):
    def create_user(self, username, email, password=None, **extra_fields):
        if not username:
            raise ValueError("The user must have a username.")
        if not email:
            raise ValueError("The user must have an email address.")

        email = self.normalize_email(email)

        if "status" not in extra_fields:
            default_status = Status.objects.first()
            if default_status:
                extra_fields["status"] = default_status

        user = self.model(username=username, email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, username, email, password=None, **extra_fields):
        extra_fields.setdefault("is_superuser", True)
        return self.create_user(username, email, password, **extra_fields)


class User(AuditableModelMixin, UserBehaviorMixin, AbstractBaseUser, PermissionsMixin):
    username = models.CharField(max_length=255, unique=True, db_column="nombre")
    email = models.EmailField(max_length=255, unique=True, db_column="email")

    changed_your_password = models.BooleanField(
        default=False,
        db_column="cambio_pass",
        verbose_name="Cambio su contraseña",
    )

    avatar = models.ImageField(
        upload_to=user_profile_path,
        null=True,
        blank=True,
        db_column="foto_perfil",
        verbose_name=_("Profile Picture"),
    )

    date_joined = models.DateTimeField(
        _("Registration date"), auto_now_add=True, db_column="fecha_registro"
    )
    updated_at = models.DateTimeField(
        _("Last update"), auto_now=True, db_column="fecha_modificacion"
    )
    password = models.CharField(max_length=255, db_column="contrasena")
    is_superuser = models.BooleanField(default=False, db_column="super_administrador")

    status = models.ForeignKey(
        Status,
        on_delete=models.PROTECT,
        db_column="id_estatus",
        verbose_name=_("Status"),
    )
    roles = models.ManyToManyField(
        Role,
        related_name="users",
        db_table="FLUXUS_DET_ROLES_USUARIOS",
    )
    password_last_changed = models.DateTimeField(
        _("Last password change"),
        null=True,
        blank=True,
        db_column="fecha_ultimo_cambio_pass",
    )
    last_logout = models.DateTimeField(
        _("Último cierre de sesión"),
        null=True,
        blank=True,
        db_column="ultimo_cierre_sesion",
    )

    last_logout_type = models.CharField(
        _("Tipo de cierre de sesión"),
        max_length=50,
        null=True,
        blank=True,
        db_column="tipo_cierre_sesion",
    )

    objects = UserManager()
    USERNAME_FIELD = "username"
    REQUIRED_FIELDS = ["email"]

    class Meta:
        db_table = "FLUXUS_CAT_USUARIOS"
        managed = True

    def save(self, *args, **kwargs):
        is_new = self.pk is None

        if not self.password_last_changed:
            self.password_last_changed = timezone.now()

        super().save(*args, **kwargs)

        if is_new and self.password:
            PasswordHistoryModel = apps.get_model("users", "PasswordHistory")
            PasswordHistoryModel.objects.create(user=self, password=self.password)


class PasswordHistory(AuditableModelMixin):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="password_history",
        db_column="id_usuario",
    )
    password = models.CharField(max_length=255, db_column="contrasena")
    date_created = models.DateTimeField(auto_now_add=True, db_column="fecha_creacion")

    class Meta:
        db_table = "FLUXUS_HISTORIAL_CONTRASENAS"
        managed = True
        ordering = ["-date_created"]

    def __str__(self):
        return f"History for {self.user.username} at {self.date_created}"


class Notification(AuditableModelMixin):
    type_notification = models.CharField(
        max_length=255,
        db_column="tipo_notificacion",
        verbose_name=_("Notification Type"),
        choices=TYPE_NOTIFICATIONS_CHOICES,
    )
    title = models.CharField(
        max_length=255, db_column="titulo", verbose_name=_("Title")
    )
    description = models.TextField(
        db_column="descripcion", verbose_name=_("Description")
    )
    is_read = models.BooleanField(
        default=False, db_column="leida", verbose_name=_("Is Read")
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="notifications",
        db_column="id_usuario",
        verbose_name=_("User"),
    )
    creation_date = models.DateTimeField("Fecha de creación", auto_now_add=True)

    class Meta:
        db_table = "FLUXUS_CAT_NOTIFICACIONES"
        managed = True
        verbose_name = _("Notification")
        verbose_name_plural = _("Notifications")

    def __str__(self):
        return f"{self.title} - {self.user.username}"
