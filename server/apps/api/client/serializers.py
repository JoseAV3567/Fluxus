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
            "value": instance.folio,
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
    # Asegúrate de que el Serializer use el nombre exacto que esperas recibir de React
    financial_info = FinancialInformationSerializer(many=False, required=False)
    clientcontact_set = ClientContactSerializer(many=True, required=False)
    clientaddress_set = ClientAddressSerializer(many=True, required=False)

    status_name = serializers.CharField(source="status.name", read_only=True)

    class Meta:
        model = Client
        fields = "__all__"

    @transaction.atomic
    def create(self, validated_data):
        # 1. Extraemos usando el nombre definido arriba: "financial_info"
        contacts_data = validated_data.pop("clientcontact_set", [])
        addresses_data = validated_data.pop("clientaddress_set", [])
        financial_data = validated_data.pop("financial_info", None)

        # 2. Creamos el cliente base
        client = Client.objects.create(**validated_data)

        # 3. Creamos los hijos
        for contact in contacts_data:
            ClientContact.objects.create(client=client, **contact)

        for address in addresses_data:
            ClientAddress.objects.create(client=client, **address)

        if financial_data:
            FinancialInformation.objects.create(client=client, **financial_data)

        return client

    @transaction.atomic
    def update(self, instance, validated_data):
        # 1. Extraemos los datos consistentes con los nombres definidos
        contacts_data = validated_data.pop("clientcontact_set", None)
        addresses_data = validated_data.pop("clientaddress_set", None)
        financial_data = validated_data.pop("financial_info", None)

        # 2. Actualizamos la información general del cliente
        instance = super().update(instance, validated_data)

        # 3. Actualizamos contactos
        if contacts_data is not None:
            instance.clientcontact_set.all().delete()
            for contact in contacts_data:
                ClientContact.objects.create(client=instance, **contact)

        # 4. Actualizamos direcciones
        if addresses_data is not None:
            instance.clientaddress_set.all().delete()
            for address in addresses_data:
                ClientAddress.objects.create(client=instance, **address)

        # 5. Actualizamos info financiera (usando update_or_create para OneToOne)
        if financial_data is not None:
            FinancialInformation.objects.update_or_create(
                client=instance, defaults=financial_data
            )

        return instance
