import os
from drf_spectacular.utils import extend_schema
from django.contrib.auth import authenticate
from rest_framework.response import Response
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
)
from apps.api.users.serializers import *
from apps.api.users.models import *


@extend_schema(tags=["Users"])
class Login(TokenObtainPairView):
    serializer_class = TokenSerializer

    def post(self, request, *args, **kwargs):
        username = request.data.get("username", "")
        password = request.data.get("password", "")
        user = authenticate(username=username, password=password)

        if user:
            login_serializer = self.serializer_class(data=request.data)
            if login_serializer.is_valid():
                user_serializer = UserCustomSerializer(user)

                # --- Extract Permissions and Roles in UPPERCASE ---
                # Fetch unique permission names and convert to uppercase
                raw_permissions = (
                    Permiso.objects.filter(
                        roles__usuarios=user, estatus__name__iexact="ACTIVO"
                    )
                    .values_list("nombre", flat=True)
                    .distinct()
                )

                permissions_uppercase = [p.upper() for p in raw_permissions]

                # Convert roles from serializer to uppercase
                roles_uppercase = [
                    r.upper() for r in user_serializer.data.get("roles", [])
                ]

                profile_data = {
                    "permissions": permissions_uppercase,
                    "roles": roles_uppercase,
                }

                # --- Internal logic check (Case-insensitive thanks to .upper()) ---
                if "ADMINISTRADOR" in roles_uppercase:
                    profile_data["avatar"] = {
                        "url": user.avatar.url if user.avatar else None,
                    }
                    profile_data["email"] = user.email

                # Prepare final response data
                response_data = {
                    "token": {
                        "access": login_serializer.validated_data.get("access"),
                        "refresh": login_serializer.validated_data.get("refresh"),
                    },
                    "user": {
                        **user_serializer.data,
                        **profile_data,
                    },
                }

                return Response(response_data, status=201)

            # Client-facing error message in Spanish
            return Response({"error": "Credenciales inválidas"}, status=400)

        # Client-facing error message in Spanish
        return Response({"error": "Usuario o contraseña incorrectos"}, status=400)
