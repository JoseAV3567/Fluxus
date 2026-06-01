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
    generic_name_description = serializers.StringRelatedField(
        source="generic_name", read_only=True
    )
    pharmaceutical_form_description = serializers.StringRelatedField(
        source="pharmaceutical_form", read_only=True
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
    folios_list = serializers.SerializerMethodField()

    class Meta:
        model = SampleReceptionLog
        fields = "__all__"

    def get_folios_list(self, obj):
        return [str(sample.folio) for sample in obj.samples.all()]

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


class SampleTypeSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = SampleType
        fields = "__all__"


class SampleTypeSelectSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    def to_representation(self, instance: SampleType):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = SampleType
        fields = ["id", "name"]


class AreaSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = Area
        fields = "__all__"


class AreaSelectSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    def to_representation(self, instance: Area):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = Area
        fields = ["id", "name"]


class CategoriesSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"


class CategoriesSelectSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    def to_representation(self, instance: Category):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = Category
        fields = ["id", "name"]


class ReferenceMethodSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = ReferenceMethod
        fields = "__all__"


class ReferenceMethodSelectSerializer(
    AuditableSerializerMixin, serializers.ModelSerializer
):
    def to_representation(self, instance: ReferenceMethod):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = ReferenceMethod
        fields = ["id", "name"]


class DeterminationsSelectSerializer(
    AuditableSerializerMixin, serializers.ModelSerializer
):
    def to_representation(self, instance: Determination):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = Determination
        fields = ["id", "name"]


class DeterminationsSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = Determination
        fields = "__all__"


class ReferenceMethodSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    determinations = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Determination.objects.all(),
        required=False,
        write_only=True,
    )

    determinations_data = DeterminationsSerializer(
        source="determinations",
        many=True,
        read_only=True,
    )

    client_label = serializers.CharField(source="client.name", read_only=True)

    class Meta:
        model = ReferenceMethod
        fields = "__all__"

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["determinations"] = data.pop("determinations_data", [])
        return data


class ClientPackagesSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = ClientPackage
        fields = "__all__"


class ClientPackagesSelectSerializer(
    AuditableSerializerMixin, serializers.ModelSerializer
):
    def to_representation(self, instance: ClientPackage):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = ClientPackage
        fields = ["id", "name"]
