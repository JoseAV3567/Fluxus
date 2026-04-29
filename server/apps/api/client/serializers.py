from django.db import transaction
from rest_framework import serializers
from rest_framework.serializers import ModelSerializer
from apps.base.mixins import AuditableSerializerMixin
from apps.api.client.models import (
    Client,
    ClientContact,
    ClientAddress,
    ClientSample,
    FinancialInformation,
)


# -*- Client select -*-
class ClientSelectSerializer(ModelSerializer):
    def to_representation(self, instance: Client):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = Client
        fields = ("id", "name")


# -*- ClientContact default -*-
class ClientContactSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.name", read_only=True)

    class Meta:
        model = ClientContact
        fields = "__all__"


# -*- ClientAddress default -*-
class ClientAddressSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.name", read_only=True)
    city_name = serializers.CharField(source="city.name", read_only=True)
    state_name = serializers.CharField(source="state.name", read_only=True)
    country_name = serializers.CharField(source="country.name", read_only=True)

    class Meta:
        model = ClientAddress
        fields = "__all__"


# -*- ClientSample default -*-
class ClientSampleSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.name", read_only=True)

    class Meta:
        model = ClientSample
        fields = "__all__"


# -*- FinancialInformation default -*-
class FinancialInformationSerializer(
    AuditableSerializerMixin, serializers.ModelSerializer
):
    client_name = serializers.CharField(source="client.name", read_only=True)

    class Meta:
        model = FinancialInformation
        fields = "__all__"


class ClientSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    # Definimos los campos anidados.
    # many=True para listas, many=False (o omitirlo) para relaciones 1 a 1 como info financiera.
    contacts = ClientContactSerializer(
        many=True, required=False, source="clientcontact_set"
    )
    addresses = ClientAddressSerializer(
        many=True, required=False, source="clientaddress_set"
    )
    financial_info = FinancialInformationSerializer(
        many=False, required=False, source="financialinformation_set"
    )  # Si es OneToOne o ForeignKey

    status_name = serializers.CharField(source="status.name", read_only=True)

    class Meta:
        model = Client
        fields = "__all__"

    @transaction.atomic
    def create(self, validated_data):

        contacts_data = validated_data.pop("clientcontact_set", [])
        addresses_data = validated_data.pop("clientaddress_set", [])
        financial_data = validated_data.pop("financialinformation_set", None)

        client = Client.objects.create(**validated_data)

        for contact in contacts_data:
            ClientContact.objects.create(client=client, **contact)

        for address in addresses_data:
            ClientAddress.objects.create(client=client, **address)

        if financial_data:
            FinancialInformation.objects.create(client=client, **financial_data)

        return client

    @transaction.atomic
    def update(self, instance, validated_data):
        contacts_data = validated_data.pop("clientcontact_set", None)
        addresses_data = validated_data.pop("clientaddress_set", None)
        financial_data = validated_data.pop("financialinformation_set", None)

        instance = super().update(instance, validated_data)

        if contacts_data is not None:
            instance.clientcontact_set.all().delete()
            for contact in contacts_data:
                ClientContact.objects.create(client=instance, **contact)

        if addresses_data is not None:
            instance.clientaddress_set.all().delete()
            for address in addresses_data:
                ClientAddress.objects.create(client=instance, **address)

        if financial_data is not None:
            FinancialInformation.objects.update_or_create(
                client=instance, defaults=financial_data
            )

        return instance
