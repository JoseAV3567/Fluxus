# -*- apps/api/auth/views.py -*-
import os
from drf_spectacular.utils import extend_schema
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.models import update_last_login
from django.core.cache import cache
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView

from apps.api.auth.serializers import TokenSerializer
from apps.api.users.models import Permission, Role  # Cambio a Permission
from apps.base.models import Status
from apps.api.auth.serializers import *

User = get_user_model()


@extend_schema(tags=["Auth"])
class Login(TokenObtainPairView):
    serializer_class = TokenSerializer

    def post(self, request, *args, **kwargs):
        username = request.data.get("username", "")
        password = request.data.get("password", "")

        # -*- 1. VALIDACIÓN PREVIA DE ESTATUS (Coincidencia con Mixin) -*-
        try:
            user_instance = User.objects.get(username=username)
            # Acceso al campo 'status' en inglés
            status_name = (
                user_instance.status.name
                if hasattr(user_instance.status, "name")
                else str(user_instance.status)
            )

            if status_name.upper() != "ACTIVO":
                return Response(
                    {
                        "error": f"Tu cuenta está {status_name.lower()}, por favor comunícate con un administrador"
                    },
                    status=403,
                )
        except User.DoesNotExist:
            user_instance = None
            pass

        # -*- 2. INTENTO DE AUTENTICACIÓN -*-
        user = authenticate(username=username, password=password)
        cache_key = f"login_attempts_{username}"

        if user:
            # ✅ LOGIN EXITOSO
            cache.delete(cache_key)

            # Actualiza el campo 'last_login' automáticamente
            update_last_login(None, user)

            login_serializer = self.serializer_class(data=request.data)
            if login_serializer.is_valid():
                user_serializer = UserCustomSerializer(user)

                # -*- Recuperación de permisos activos (Uso de Permission y status) -*-
                raw_permissions = (
                    Permission.objects.filter(
                        roles__users=user,  # 'users' es el related_name del modelo
                        status__name__iexact="ACTIVO",
                    )
                    .values_list("name", flat=True)
                    .distinct()
                )

                profile_data = {
                    "permissions": [p.upper() for p in raw_permissions],
                    "roles": [r.upper() for r in user_serializer.data.get("roles", [])],
                    "avatar": {"url": user.avatar.url if user.avatar else None},
                    "email": user.email,
                    "must_change_password": user.changed_your_password,
                }

                response_data = {
                    "token": {
                        "access": login_serializer.validated_data.get("access"),
                        "refresh": login_serializer.validated_data.get("refresh"),
                    },
                    "user": {**user_serializer.data, **profile_data},
                }
                return Response(response_data, status=201)

            return Response({"error": "Error al generar credenciales"}, status=400)

        else:
            # ❌ LOGIN FALLIDO
            if user_instance:
                attempts = cache.get(cache_key, 0)
                attempts += 1
                cache.set(cache_key, attempts, timeout=120)

                # -*- Bloqueo de cuenta tras 5 intentos fallidos -*-
                if attempts >= 5:
                    try:
                        suspended_status = Status.objects.get(name__iexact="SUSPENDIDA")
                        user_instance.status = suspended_status
                        user_instance.save(update_fields=["status"])
                        cache.delete(cache_key)

                        return Response(
                            {
                                "error": "Tu cuenta ha sido suspendida por múltiples intentos fallidos. Por favor comunícate con un administrador."
                            },
                            status=403,
                        )
                    except Status.DoesNotExist:
                        pass

                remaining_attempts = 5 - attempts
                return Response(
                    {
                        "error": f"Credenciales inválidas. Te quedan {remaining_attempts} intentos antes de bloquear la cuenta por seguridad."
                    },
                    status=400,
                )

            return Response({"error": "Usuario o contraseña incorrectos"}, status=400)
