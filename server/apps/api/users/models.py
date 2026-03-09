# apps/api/users/models.py
from django.db import models
from django.contrib.auth.models import (
    AbstractBaseUser,
    BaseUserManager,
    PermissionsMixin,
)
from django.utils.translation import gettext_lazy as _
from django.core.exceptions import ValidationError
from django.utils import timezone  # <-- IMPORTANTE: Agregado para el método save
from django.apps import apps       # <-- IMPORTANTE: Agregado para el método save

from apps.base.models import Status
from .utils import user_profile_path
from .mixins import UserBehaviorMixin


class Permiso(models.Model):
    nombre = models.CharField(max_length=255, db_column="nombre")
    estatus = models.ForeignKey(
        Status,
        on_delete=models.PROTECT,
        db_column="id_estatus",
        verbose_name=_("Estatus"),
    )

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
    )
    permisos = models.ManyToManyField(
        Permiso, related_name="roles", db_table="FLUXUS_DET_PERMISOS_ROLES"
    )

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
        verbose_name=_("Estatus"),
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
    # signature agregar para subir imagen

    objects = UserManager()
    USERNAME_FIELD = "username"
    REQUIRED_FIELDS = ["email"]

    class Meta:
        db_table = "FLUXUS_CAT_USUARIOS"
        managed = True

    # ---> MÉTODO SAVE MODIFICADO PARA INICIALIZAR CONTRASEÑA E HISTORIAL <---
    def save(self, *args, **kwargs):
        es_nuevo = self.pk is None  # Detectamos si es la primera vez que se guarda

        # 1. Aseguramos que la fecha del último cambio no sea nula al crear
        if not self.password_last_changed:
            self.password_last_changed = timezone.now()

        # 2. Guardamos el usuario normalmente para que Django le asigne un 'pk' (ID)
        super().save(*args, **kwargs)

        # 3. Si es un usuario nuevo, guardamos su contraseña inicial en el historial
        if es_nuevo and self.password:
            PasswordHistory = apps.get_model("users", "PasswordHistory")
            PasswordHistory.objects.create(user=self, password=self.password)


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

    class Meta:
        db_table = "FLUXUS_HISTORIAL_CONTRASENAS"
        managed = True
        ordering = ["-date_created"]

    def __str__(self):
        return f"History for {self.user.username} at {self.date_created}"