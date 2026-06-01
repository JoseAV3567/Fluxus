# -*- apps/api/users/filters.py -*-
from django_filters import rest_framework as filters
from apps.api.sample_reception.models import *


class CharInFilter(filters.BaseInFilter, filters.CharFilter):
    pass


# -*- Filtros para la entidad SampleReceptionLog -*-
class SampleReceptionLogFilter(filters.FilterSet):
    # TODO: Descomentar filtros en el caso de que se necesiten
    # roles__name = CharInFilter(field_name="roles__name", lookup_expr="in")
    # status__name = CharInFilter(field_name="status__name", lookup_expr="in")

    class Meta:
        model = SampleReceptionLog
        fields = [
            "client__name",
        ]

    @property
    def qs(self):
        parent_qs = super().qs
        return parent_qs.distinct()


# -*- Filtros para la entidad GenericName -*-
class GenericNameFilter(filters.FilterSet):
    class Meta:
        model = GenericName
        fields = ["id", "name"]


# -*- Filtros para la entidad CommercialName -*-
class CommercialNameFilter(filters.FilterSet):

    class Meta:
        model = CommercialName
        fields = ["id", "name"]


class PharmaceuticalFormFilter(filters.FilterSet):

    class Meta:
        model = PharmaceuticalForm
        fields = ["id", "name"]


class SampleTypeFilter(filters.FilterSet):

    class Meta:
        model = SampleType
        fields = ["id", "name", "description"]


class AreasFilter(filters.FilterSet):

    class Meta:
        model = Area
        fields = ["id", "name", "description"]


class CategoriesFilter(filters.FilterSet):

    class Meta:
        model = Category
        fields = ["id", "name", "description"]


class ReferenceMethodFilter(filters.FilterSet):

    class Meta:
        model = ReferenceMethod
        fields = [
            "id",
            "name",
        ]


class DeterminationsFilter(filters.FilterSet):

    class Meta:
        model = Determination
        fields = [
            "id",
            "name",
        ]


class ClientPackagesFilter(filters.FilterSet):

    class Meta:
        model = ClientPackage
        fields = [
            "id",
            "name",
            "description",
        ]
