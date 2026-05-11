from django.db import transaction
from rest_framework import serializers
from apps.api.sample_reception.models import *
from apps.base.mixins import AuditableSerializerMixin


# -*- 1. SERIALIZADOR DEL HIJO (Muestras) -*-
class ReceivedSampleSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = ReceivedSample
        exclude = ["reception_log"]


class ReceivedSampleSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    generic_name_description = serializers.CharField(
        source="generic_name.__str__", read_only=True
    )
    sample_full_name = serializers.CharField(source="__str__", read_only=True)

    class Meta:
        model = ReceivedSample
        fields = "__all__"
        extra_kwargs = {"reception_log": {"read_only": True}}


class SampleReceptionLogSerializer(
    AuditableSerializerMixin, serializers.ModelSerializer
):
    samples = ReceivedSampleSerializer(many=True)

    class Meta:
        model = SampleReceptionLog
        fields = "__all__"

    def create(self, validated_data):
        samples_data = validated_data.pop("samples")

        with transaction.atomic():
            reception_log = super().create(validated_data)

            for sample_data in samples_data:
                sample_data.pop("audit_cid", None)
                sample_data.pop("audit_change_reason", None)
                sample_data.pop("audit_notes", None)
                sample_data.pop("audit_user", None)

                ReceivedSample.objects.create(
                    reception_log=reception_log, **sample_data
                )

        return reception_log

    def update(self, instance, validated_data):
        samples_data = validated_data.pop("samples", None)

        with transaction.atomic():
            instance = super().update(instance, validated_data)

            if samples_data is not None:
                instance.samples.all().delete()

                for sample_data in samples_data:
                    sample_data.pop("audit_cid", None)
                    sample_data.pop("audit_change_reason", None)
                    sample_data.pop("audit_notes", None)
                    sample_data.pop("audit_user", None)

                    ReceivedSample.objects.create(reception_log=instance, **sample_data)

        return instance


class GenericNameSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = GenericName
        fields = "__all__"


class CommercialNameSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = CommercialName
        fields = "__all__"


# -*- Serializador optimizado para selectores de permisos -*-
class GenericNameSelectSerializer(serializers.ModelSerializer):
    def to_representation(self, instance: GenericName):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = GenericName
        fields = ["id", "name"]


class PharmaceuticalFormSelectSerializer(serializers.ModelSerializer):
    def to_representation(self, instance: PharmaceuticalForm):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = PharmaceuticalForm
        fields = ["id", "name"]

    class Meta:
        model = CommercialName
        fields = ["id", "name"]


class PharmaceuticalFormSerializer(
    AuditableSerializerMixin, serializers.ModelSerializer
):
    class Meta:
        model = PharmaceuticalForm
        fields = "__all__"
