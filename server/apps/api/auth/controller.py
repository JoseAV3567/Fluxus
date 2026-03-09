import os
from drf_spectacular.utils import extend_schema
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.models import update_last_login # <-- IMPORTANTE: Importamos esta función
from django.core.cache import cache
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView

from apps.api.auth.serializers import *
from apps.api.users.models import *
from apps.base.models import Status

User = get_user_model()

@extend_schema(tags=["Auth"])
class Login(TokenObtainPairView):
    serializer_class = TokenSerializer

    def post(self, request, *args, **kwargs):
        username = request.data.get("username", "")
        password = request.data.get("password", "")

        # --- 1. VALIDACIÓN PREVIA DE ESTATUS ---
        try:
            user_instance = User.objects.get(username=username)
            estatus_actual = (
                user_instance.estatus.name
                if hasattr(user_instance.estatus, "name")
                else str(user_instance.estatus)
            )

            if estatus_actual.upper() != "ACTIVO":
                return Response(
                    {"error": f"Tu cuenta esta {estatus_actual.lower()} porfavor comunicate con un administrador"},
                    status=403,
                )
        except User.DoesNotExist:
            user_instance = None
            pass

        # --- 2. INTENTO DE AUTENTICACIÓN ---
        user = authenticate(username=username, password=password)
        cache_key = f"login_attempts_{username}"

        if user:
            # ✅ LOGIN EXITOSO
            cache.delete(cache_key)

            # --- REGISTRAR EL ÚLTIMO ACCESO ---
            # Esto actualiza el campo 'last_login' de AbstractBaseUser con la fecha y hora actual
            update_last_login(None, user) 

            login_serializer = self.serializer_class(data=request.data)
            if login_serializer.is_valid():
                user_serializer = UserCustomSerializer(user)

                raw_permissions = (
                    Permiso.objects.filter(
                        roles__usuarios=user, estatus__name__iexact="ACTIVO"
                    )
                    .values_list("nombre", flat=True)
                    .distinct()
                )

                profile_data = {
                    "permissions": [p.upper() for p in raw_permissions],
                    "roles": [r.upper() for r in user_serializer.data.get("roles", [])],
                    "avatar": {"url": user.avatar.url if user.avatar else None},
                    "email": user.email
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
            # ❌ LOGIN FALLIDO (Se mantiene exactamente igual que antes)
            if user_instance:
                intentos = cache.get(cache_key, 0)
                intentos += 1
                cache.set(cache_key, intentos, timeout=120)

                if intentos >= 5:
                    try:
                        estatus_suspendida = Status.objects.get(name__iexact="SUSPENDIDA")
                        user_instance.estatus = estatus_suspendida
                        user_instance.save(update_fields=['estatus'])
                        cache.delete(cache_key)
                        
                        return Response(
                            {"error": "Tu cuenta ha sido suspendida por múltiples intentos fallidos. Por favor comunícate con un administrador."},
                            status=403
                        )
                    except Status.DoesNotExist:
                        pass
                
                intentos_restantes = 5 - intentos
                return Response(
                    {"error": f"Credenciales inválidas. Te quedan {intentos_restantes} intentos antes de bloquear la cuenta por seguridad."},
                    status=400
                )

            return Response({"error": "Usuario o contraseña incorrectos"}, status=400)