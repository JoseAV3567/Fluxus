from datetime import date, datetime

from django.core.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.serializers import ModelSerializer, RelatedField

from apps.api.monitoring.models import *

# -*- Tabla de temperatura y humedad -*-
class TemperatureHumiditySerializer(ModelSerializer):
    class Meta:
        model = TemperatureHumidity
        fields = "__all__"
