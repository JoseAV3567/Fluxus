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

    def validate(self, attrs):
        data = super(TokenObtainPairSerializer, self).validate(attrs)

        refresh = self.get_token(self.user)
        data["refresh"] = text_type(refresh)

        roles = [
            "ASPIRANTE",
            "	ASPIRANTE POSGRADO",
            "ALUMNO",
            "ALUMNO POSGRADO",
            "DOCENTE",
            "DOCENTE POSGRADO",
        ]

        if not self.user.roles.filter(name__in=roles):
            new_token = refresh.access_token
            new_token.set_exp(lifetime=ADMIN_LIFETIME)
            data["access"] = text_type(new_token)
        else:
            data["access"] = text_type(refresh.access_token)

        return data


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
