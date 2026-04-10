from rest_framework.serializers import ModelSerializer
from apps.base.models import *
from rest_framework import serializers
from .models import Status
from .mixins import AuditableSerializerMixin  # Importa tu mixin


class StatusSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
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


# -*-  State  -*-
class StateSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = State
        fields = "__all__"


class StateSelectSerializer(ModelSerializer):
    def to_representation(self, instance: State):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = State
        fields = ("id", "name")


# -*-  Country  -*-
class CountrySerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = Country
        fields = "__all__"


class CountrySelectSerializer(ModelSerializer):
    def to_representation(self, instance: Country):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = Country
        fields = ("id", "name")


# -*-  City  -*-
class CitySerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = City
        fields = "__all__"


class CitySelectSerializer(ModelSerializer):
    def to_representation(self, instance: Status):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = City
        fields = ("id", "name")
