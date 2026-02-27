# apps/api/users/models.py
from django.db import models
from django.contrib.auth.models import (
    AbstractBaseUser,
    BaseUserManager,
    PermissionsMixin,
)
from django.utils.translation import gettext_lazy as _
from apps.api.base.models import Status
from .utils import user_profile_path
from .mixins import UserBehaviorMixin
from simple_history.models import HistoricalRecords


# --->  MODELO DE PERMISOS <---
class Permiso(models.Model):
    nombre = models.CharField(max_length=255, db_column="nombre")
    estatus = models.ForeignKey(
        Status,
        on_delete=models.PROTECT,
        db_column="id_estatus",
        verbose_name=_("Estatus"),
        blank=True,
        null=True,
    )
    history = HistoricalRecords()

    class Meta:
        db_table = "FLUXUS_CAT_PERMISOS"
        managed = True

    def __str__(self):
        return self.nombre


# --->  MODELO DE ROLES <---
class Role(models.Model):
    name = models.CharField("Nombre", max_length=255, db_column="nombre")
    estatus = models.ForeignKey(
        Status,
        on_delete=models.PROTECT,
        db_column="id_estatus",
        verbose_name=_("Estatus"),
        blank=True,
        null=True,
    )
    permisos = models.ManyToManyField(
        Permiso, related_name="roles", db_table="FLUXUS_DET_PERMISOS_ROLES"
    )
    history = HistoricalRecords()

    class Meta:
        db_table = "FLUXUS_CAT_ROLES"
        managed = True

    def __str__(self):
        return self.name


# --->  MODELO DE MANAGER EN EL QUE SE CREA EL USUARIO Y VALIDA EMAIL <---
class UserManager(BaseUserManager):
    def create_user(self, username, email, password=None, **extra_fields):
        if not username:
            raise ValueError("El usuario debe tener un nombre de usuario.")
        if not email:
            raise ValueError("El usuario debe tener un correo electrónico.")

        email = self.normalize_email(email)
        if "estatus" not in extra_fields:
            estatus_default = Status.objects.first()
            if estatus_default:
                extra_fields["estatus"] = estatus_default

        user = self.model(username=username, email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, username, email, password=None, **extra_fields):
        extra_fields.setdefault("is_superuser", True)
        return self.create_user(username, email, password, **extra_fields)


# ---> Heredamos de UserBehaviorMixin <---
class User(UserBehaviorMixin, AbstractBaseUser, PermissionsMixin):
    username = models.CharField(max_length=255, unique=True, db_column="nombre")
    email = models.EmailField(max_length=255, unique=True, db_column="email")

    # Usamos la función importada de utils.py
    avatar = models.ImageField(
        upload_to=user_profile_path,
        null=True,
        blank=True,
        db_column="foto_perfil",
        verbose_name=_("Foto de Perfil"),
    )

    date_joined = models.DateTimeField(
        _("Fecha de registro"), auto_now_add=True, db_column="fecha_registro"
    )
    updated_at = models.DateTimeField(
        _("Última actualización"), auto_now=True, db_column="fecha_modificacion"
    )
    password = models.CharField(max_length=255, db_column="contrasena")
    is_superuser = models.BooleanField(default=False, db_column="super_administrador")

    estatus = models.ForeignKey(
        Status,
        on_delete=models.PROTECT,
        db_column="id_estatus",
        null=True,
        verbose_name=_("Estatus"),
        blank=True,
    )
    roles = models.ManyToManyField(
        Role,
        related_name="usuarios",
        db_table="FLUXUS_DET_ROLES_USUARIOS",
    )
    password_last_changed = models.DateTimeField(
        _("Último cambio de contraseña"),
        null=True,
        blank=True,
        db_column="fecha_ultimo_cambio_pass",
    )
    history = HistoricalRecords()
    # signature agregar para subir imagen

    objects = UserManager()
    USERNAME_FIELD = "username"
    REQUIRED_FIELDS = ["email"]

    class Meta:
        db_table = "FLUXUS_CAT_USUARIOS"
        managed = True


# ---> Heredamos Historial de contraseñas <---
class PasswordHistory(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="password_history",
        db_column="id_usuario",
    )
    password = models.CharField(max_length=255, db_column="contrasena")
    date_created = models.DateTimeField(auto_now_add=True, db_column="fecha_creacion")
    history = HistoricalRecords()

    class Meta:
        db_table = "FLUXUS_HISTORIAL_CONTRASENAS"
        managed = True
        ordering = ["-date_created"]

    def __str__(self):
        return f"History for {self.user.username} at {self.date_created}"
