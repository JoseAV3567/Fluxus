from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework.exceptions import ValidationError
from django.utils import timezone
from apps.api.users.models import *
from apps.base.mixins import AuditableSerializerMixin


# -*- Serializador para la gestión detallada de permisos -*-
class PermissionSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    status_name = serializers.CharField(source="status.name", read_only=True)

    class Meta:
        model = Permission
        fields = "__all__"


# -*- Serializador optimizado para selectores de permisos -*-
class PermissionSelectSerializer(serializers.ModelSerializer):
    def to_representation(self, instance: Permission):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = Permission
        fields = ["id", "name"]


# -*- Serializador base para creación y actualización de usuarios -*-
class UserDefaultSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)

    def create(self, validated_data):
        # Extrae y hashea la contraseña antes de persistir
        password = validated_data.pop("password", None)
        instance = super().create(validated_data)

        if password:
            instance.set_password(password)
            instance.save()

        return instance

    def update(self, instance, validated_data):
        # Permite actualización parcial de contraseña si se incluye en el payload
        password = validated_data.pop("password", None)
        instance = super().update(instance, validated_data)

        if password:
            instance.set_password(password)
            instance.save()

        return instance

    def to_representation(self, instance: User):
        # Mapeo de la estructura de datos para el cliente (frontend)
        return {
            "id": instance.pk,
            "username": instance.username,
            "email": instance.email,
            "avatar": instance.avatar.url if instance.avatar else None,
            "date_joined": instance.date_joined,
            "updated_at": instance.updated_at,
            "is_superuser": instance.is_superuser,
            "status": {
                "label": instance.status.name if instance.status else None,
                "value": instance.status.pk if instance.status else None,
            },
            "user_permissions": [
                {"label": p.name, "value": p.pk}
                for role in instance.roles.all()
                for p in role.permissions.all()
            ],
            "roles": [{"label": r.name, "value": r.pk} for r in instance.roles.all()],
        }

    class Meta:
        model = User
        fields = "__all__"


# -*- Serializador para selectores de roles -*-
class RoleSelectSerializer(serializers.ModelSerializer):
    def to_representation(self, instance: Role):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = Role
        fields = ("id", "name")


# -*- Serializador detallado de roles con sus permisos asociados -*-
class RoleSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    status_name = serializers.CharField(source="status.name", read_only=True)

    # Campo para LECTURA (devuelve el objeto completo)
    permissions_detail = PermissionSerializer(
        source="permissions", many=True, read_only=True
    )

    # Campo para ESCRITURA (recibe y guarda IDs de permisos)
    permissions = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Permission.objects.all(),
        required=False,  # Para que el partial update funcione sin obligar a mandar permisos
    )

    class Meta:
        model = Role
        # Agregamos ambos campos a la respuesta
        fields = (
            "id",
            "name",
            "status",
            "status_name",
            "permissions",
            "permissions_detail",
            "audit_cid",
            "audit_change_reason",
            "audit_notes",
            "audit_user",
        )


# -*- Serializador de usuario optimizado para vistas de lectura -*-
class UserSerializer(serializers.ModelSerializer):
    roles = serializers.SerializerMethodField()
    permissions = serializers.SerializerMethodField()
    last_login_formatted = serializers.DateTimeField(
        source="last_login", format="%Y-%m-%d %H:%M", read_only=True
    )
    date_joined_formatted = serializers.DateTimeField(
        source="date_joined", format="%Y-%m-%d %H:%M", read_only=True
    )

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "email",
            "avatar",
            "roles",
            "permissions",
            "is_active",
            "last_login_formatted",
            "date_joined_formatted",
            "is_superuser",
        )

    def get_roles(self, obj):
        return [role.name for role in obj.roles.all()]

    def get_permissions(self, obj):
        permission_names = set()
        for role in obj.roles.all():
            for perm in role.permissions.all():
                permission_names.add(perm.name)
        return list(permission_names)


class UserSelectSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username")


# -*- Valida y procesa el cambio de contraseña del usuario autenticado -*-
class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, min_length=8)

    def validate_current_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise ValidationError("La contraseña actual no es válida.")
        return value

    def validate(self, data):
        if data["new_password"] != data["confirm_password"]:
            raise ValidationError(
                {"confirm_password": "Las contraseñas nuevas no coinciden."}
            )
        validate_password(data["new_password"], self.context["request"].user)
        return data

    def save(self):
        user = self.context["request"].user
        user.set_password(self.validated_data["new_password"])
        user.password_last_changed = timezone.now()
        user.save()
        return user


# -*- Serializador para modificaciones administrativas rápidas -*-
class UserPartialUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["username", "email", "roles", "status", "is_superuser"]


class PasswordHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = PasswordHistory
        fields = ["id", "date_created"]


# -*- Listado administrativo detallado con historial y expiración -*-
class UserListSerializer(serializers.ModelSerializer):
    status_name = serializers.CharField(source="status.name", read_only=True)
    days_to_expire = serializers.IntegerField(
        source="days_until_expiration", read_only=True
    )
    expiration_status = serializers.SerializerMethodField()
    password_history = serializers.SerializerMethodField()
    roles = serializers.SerializerMethodField()
    permissions = serializers.SerializerMethodField()
    last_login = serializers.DateTimeField(format="%Y-%m-%d %H:%M", read_only=True)
    date_joined = serializers.DateTimeField(format="%Y-%m-%d %H:%M", read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "avatar",
            "email",
            "status_name",
            "days_to_expire",
            "expiration_status",
            "password_history",
            "roles",
            "permissions",
            "is_superuser",
            "last_login",
            "date_joined",
        ]

    def get_expiration_status(self, obj):
        # Define etiquetas de estado de seguridad de la cuenta
        if not obj.password_last_changed:
            return "SIN DATOS"
        days = obj.days_until_expiration
        if days <= 0:
            return "EXPIRADO"
        elif days <= 7:
            return "soon_to_expire"
        return "ACTIVO"

    def get_password_history(self, obj):
        # Retorna solo las últimas 5 entradas del historial
        history = obj.password_history.all()[:5]
        return PasswordHistorySerializer(history, many=True).data

    def get_roles(self, obj):
        return [role.name for role in obj.roles.all()]

    def get_permissions(self, obj):
        return list(
            {perm.name for role in obj.roles.all() for perm in role.permissions.all()}
        )


# -*- Serializador para la gestión detallada de notificaciones -*-
class NotificationSerializer(serializers.ModelSerializer):
    # status_name = serializers.CharField(source="status.name", read_only=True)

    class Meta:
        model = Notification
        fields = "__all__"
