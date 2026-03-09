from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework.exceptions import ValidationError
from django.utils import timezone
from apps.api.users.models import User, PasswordHistory
from apps.api.users.models import Role, Permiso

# --- SERIALIZER DE PERMISOS ---
class PermissionSerializer(serializers.ModelSerializer):
    estatus_nombre = serializers.CharField(source="estatus.nombre", read_only=True)

    class Meta:
        model = Permiso
        fields = "__all__"

class PermissionSelectSerializer(serializers.ModelSerializer):
    def to_representation(self, instance: Permiso):
        return {
            "label": instance.nombre,
            "value": instance.pk,
        }

    class Meta:
        model = Permiso
        fields = ["id", "nombre"]

# --- SERIALIZER DE USUARIO POR DEFECTO (CREACIÓN Y ACTUALIZACIÓN) ---
class UserDefaultSerializer(serializers.ModelSerializer):
    # Aseguramos que la contraseña sea write_only para no exponerla nunca por accidente
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = "__all__"

    def create(self, validated_data):
        # 1. Extraemos la contraseña plana
        password = validated_data.pop('password', None)
        
        # 2. Creamos la instancia con el resto de los datos (Django DRF maneja los roles/M2M aquí)
        instance = super().create(validated_data)
        
        # 3. Hasheamos la contraseña y guardamos
        if password:
            instance.set_password(password)
            instance.save()
            
        return instance

    def update(self, instance, validated_data):
        # 1. Extraemos la contraseña plana si viene en la petición (actualización parcial)
        password = validated_data.pop('password', None)
        
        # 2. Actualizamos el resto de los campos
        instance = super().update(instance, validated_data)
        
        # 3. Si se envió una nueva contraseña, la hasheamos
        if password:
            instance.set_password(password)
            instance.save()
            
        return instance

    def to_representation(self, instance: User):
        return {
            "id": instance.pk,
            "username": instance.username,
            "email": instance.email,
            "avatar": instance.avatar.url if instance.avatar else None,
            "date_joined": instance.date_joined,
            "updated_at": instance.updated_at,
            "is_superuser": instance.is_superuser,
            "estatus": {
                "label": instance.estatus.name if instance.estatus else None,
                "value": instance.estatus.pk if instance.estatus else None,
            },
            "user_permissions": [
                {"label": p.nombre, "value": p.pk}
                for role in instance.roles.all()
                for p in role.permisos.all()
            ],
            "roles": [{"label": r.name, "value": r.pk} for r in instance.roles.all()],
        }

# --- SERIALIZER DE ROLES ---
class RoleSelectSerializer(serializers.ModelSerializer):
    def to_representation(self, instance: Role):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = Role
        fields = ("id", "name")

class RoleSerializer(serializers.ModelSerializer):
    estatus_nombre = serializers.CharField(source="estatus.nombre", read_only=True)
    permisos = PermissionSerializer(many=True, read_only=True)

    class Meta:
        model = Role
        fields = ("id", "name", "estatus", "estatus_nombre", "permisos")

# --- SERIALIZER DE USUARIOS (LECTURA) ---
class UserSerializer(serializers.ModelSerializer):
    roles = serializers.SerializerMethodField()
    permisos = serializers.SerializerMethodField()
    lastLogin = serializers.DateTimeField(source="last_login", format="%Y-%m-%d %H:%M", read_only=True)
    dateJoined = serializers.DateTimeField(source="date_joined", format="%Y-%m-%d %H:%M", read_only=True)

    class Meta:
        model = User
        fields = (
            "id", "username", "email", "avatar", "roles", 
            "permisos", "is_active", "lastLogin", "dateJoined", "is_superuser",
        )

    def get_roles(self, obj):
        return [role.name for role in obj.roles.all()]

    def get_permisos(self, obj):
        nombres_permisos = set()
        for role in obj.roles.all():
            for permiso in role.permisos.all():
                nombres_permisos.add(permiso.nombre)
        return list(nombres_permisos)

class UserSelectSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username")

# --- SERIALIZER CAMBIO DE CONTRASEÑA (USUARIO ACTUAL) ---
class ChangePasswordSerializer(serializers.Serializer):
    currentPassword = serializers.CharField(write_only=True)
    newPassword = serializers.CharField(write_only=True, min_length=8)
    confirmPassword = serializers.CharField(write_only=True, min_length=8)

    def validate_currentPassword(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise ValidationError("La contraseña actual no es válida.")
        return value

    def validate(self, data):
        if data["newPassword"] != data["confirmPassword"]:
            raise ValidationError({"confirmPassword": "Las contraseñas nuevas no coinciden."})
        validate_password(data["newPassword"], self.context["request"].user)
        return data

    def save(self):
        user = self.context["request"].user
        user.set_password(self.validated_data["newPassword"])
        user.password_last_changed = timezone.now()
        user.save()
        return user

# --- SERIALIZER PARA ACTUALIZACIÓN PARCIAL (ADMIN) ---
class UserPartialUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["username", "email", "roles", "estatus", "is_superuser"]

class PasswordHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = PasswordHistory
        fields = ["id", "date_created"]

class UserListSerializer(serializers.ModelSerializer):
    status_name = serializers.CharField(source="estatus.name", read_only=True)
    days_to_expire = serializers.IntegerField(source="days_until_expiration", read_only=True)
    expiration_status = serializers.SerializerMethodField()
    password_history = serializers.SerializerMethodField()
    roles = serializers.SerializerMethodField()
    permissions = serializers.SerializerMethodField()
    last_login = serializers.DateTimeField(format="%Y-%m-%d %H:%M", read_only=True)
    date_joined = serializers.DateTimeField(format="%Y-%m-%d %H:%M", read_only=True)

    class Meta:
        model = User
        fields = [
            "id", "username", "avatar", "email", "status_name", "days_to_expire",
            "expiration_status", "password_history", "roles", "permissions", 
            "is_superuser", "last_login", "date_joined",
        ]

    def get_expiration_status(self, obj):
        if not obj.password_last_changed:
            return "SIN DATOS"
        days = obj.days_until_expiration
        if days <= 0:
            return "EXPIRADO"
        elif days <= 7:
            return "soon_to_expire"
        return "ACTIVO"

    def get_password_history(self, obj):
        history = obj.password_history.all()[:5]
        return PasswordHistorySerializer(history, many=True).data

    def get_roles(self, obj):
        return [role.name for role in obj.roles.all()]

    def get_permissions(self, obj):
        return list({permiso.nombre for role in obj.roles.all() for permiso in role.permisos.all()})