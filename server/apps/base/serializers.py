from datetime import date, datetime

from django.core.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.serializers import ModelSerializer, RelatedField

from apps.base.models import *

# -----> Status <----- #


class StatusSerializer(ModelSerializer):
    class Meta:
        model = Status
        fields = "__all__"


class StatusSelectSerializer(ModelSerializer):
    def to_representation(self, instance: Status):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = Status
        fields = ("id", "name")
