from datetime import date, datetime

from django.core.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.serializers import ModelSerializer, RelatedField

from apps.api.base.models import *

# -----> Status <----- #


class StatusSerializer(ModelSerializer):
    class Meta:
        model = Status
        fields = "__all__"

