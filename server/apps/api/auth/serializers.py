import datetime
from datetime import timedelta

from rest_framework.fields import CharField
from rest_framework.serializers import (
    ModelSerializer,
    Serializer,
    ValidationError,
)
from rest_framework_simplejwt.serializers import (
    TokenObtainPairSerializer,
)
from six import text_type

from apps.api.users.models import Role, User

ADMIN_LIFETIME = datetime.timedelta(hours=1)


class RoleSerializer(ModelSerializer):
    class Meta:
        model = Role
        fields = ("name",)

    def to_representation(self, instance):
        return instance.name


class TokenSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["roles"] = RoleSerializer(instance=user.roles, many=True).data

        return token


class UserCustomSerializer(ModelSerializer):
    roles = RoleSerializer(many=True, read_only=True)

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "roles",
        )


class PasswordSerializer(Serializer):
    password = CharField(
        max_length=128,
        min_length=6,
        write_only=True,
    )
    password2 = CharField(
        max_length=128,
        min_length=6,
        write_only=True,
    )

    def validate(self, attrs):
        if attrs["password"] != attrs["password2"]:
            raise ValidationError({"password": "La contraseña no son iguales"})
