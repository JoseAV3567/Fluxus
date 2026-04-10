# -*- apps/api/users/filters.py -*-
from django_filters import rest_framework as filters
from apps.base.models import *


class CharInFilter(filters.BaseInFilter, filters.CharFilter):
    pass


# -*- Filtros para la entidad estatus -*-
class StatusFilter(filters.FilterSet):
    class Meta:
        model = Status
        fields = ["name", "description"]


# -*- Filtros para la entidad Rol -*-
class StateFilter(filters.FilterSet):
    name = CharInFilter(field_name="name", lookup_expr="in")

    class Meta:
        model = State
        fields = ["name", "country__name", "country__id"]

    @property
    def qs(self):
        return super().qs.distinct()


# -*- Filtros para la entidad Permiso -*-
class CountryFilter(filters.FilterSet):
    name = CharInFilter(field_name="name", lookup_expr="in")

    class Meta:
        model = Country
        fields = [
            "status__name",
            "name",
        ]

    @property
    def qs(self):
        return super().qs.distinct()


class CityFilter(filters.FilterSet):
    name = CharInFilter(field_name="name", lookup_expr="in")

    class Meta:
        model = City
        fields = ["name", "state__name", "state__id"]

    @property
    def qs(self):
        return super().qs.distinct()
