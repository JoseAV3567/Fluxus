from django_filters import rest_framework as filters
from apps.api.client.models import *


class CharInFilter(filters.BaseInFilter, filters.CharFilter):
    pass


class ClientFilter(filters.FilterSet):
    name = CharInFilter(field_name="name", lookup_expr="in")
    category = CharInFilter(field_name="category", lookup_expr="in")

    class Meta:
        model = Client
        fields = ["name", "status__name", "category", "email"]

    @property
    def qs(self):
        return super().qs.distinct()


class FinancialInformationFilter(filters.FilterSet):
    class Meta:
        model = FinancialInformation
        fields = ["client__name", "currency_type", "rfc"]


class ClientContactFilter(filters.FilterSet):
    name = filters.CharFilter(field_name="name", lookup_expr="icontains")
    client = filters.NumberFilter(field_name="client__id")

    class Meta:
        model = ClientContact
        fields = ["name", "position", "client"]

    @property
    def qs(self):
        return super().qs.distinct()


class ClientAddressFilter(filters.FilterSet):
    class Meta:
        model = ClientAddress
        fields = ["street", "exterior_number", "neighborhood", "client", "city__name"]
