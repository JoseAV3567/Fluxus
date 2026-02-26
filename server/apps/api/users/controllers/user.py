import os
from drf_spectacular.utils import extend_schema
from django.contrib.auth import authenticate
from rest_framework.response import Response
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
)
from apps.api.users.serializers import *

@extend_schema(tags=["Auth"])
class Login(TokenObtainPairView):
    serializer_class = TokenSerializer

    def post(self, request, *args, **kwargs):
        username = request.data.get("username", "")
        password = request.data.get("password", "")
        user = authenticate(username=username, password=password)
        print(user)

        if user:
            login_serializer = self.serializer_class(data=request.data)
            if login_serializer.is_valid():
                user_serializer = UserCustomSerializer(user)
                profile = {}
                if "administrador" in user_serializer.data["roles"]:
                    profile["avatar"] = {
                        "url": user.avatar.url if user.avatar else None,
                    }
                    profile["email"] = user_serializer.data["email"]
                    # alumn = Alumn.objects.get(user=user)
                    # profile["alumn"] = alumn.pk
                    # profile["name"] = alumn.full_name
                    # profile["career"] = {
                    #     "id": alumn.group.career.pk,
                    #     "name": alumn.group.career.name,
                    # }
                    # profile["group"] = alumn.group.group
                    # profile["quarter"] = alumn.group.quarter
                    # profile["shift"] = alumn.group.shift
                    # profile["period"] = {
                    #     "id": alumn.group.period.pk,
                    #     "name": alumn.group.period.name,
                    # }

                    # if alumn.photo:
                    #     if os.path.exists(
                    #         f"media/alumns/photos/{os.path.basename(alumn.photo.url)}"
                    #     ):
                    #         profile["photo"] = alumn.photo.url
                    # else:
                    #     profile["photo"] = None

                data = {
                    "token": {
                        "access": login_serializer.validated_data.get("access"),
                        "refresh": login_serializer.validated_data.get("refresh"),
                    },
                    "user": {
                        **user_serializer.data,
                        **profile,
                    },
                }

                return Response(data, status=201)
            return Response(
                {"error": "Usuario o contraseña incorrectos"},
                status=400,
            )
        return Response(
            {"error": "Usuario o contraseña incorrectos"},
            status=400,
        )
