# -*- apps/api/users/filters.py -*-
from django_filters import rest_framework as filters
from apps.api.roster.models import *


class CharInFilter(filters.BaseInFilter, filters.CharFilter):
    pass


# -*- Filtros para la entidad Rol -*-
class DepartmentFilter(filters.FilterSet):
    name = CharInFilter(field_name="name", lookup_expr="in")

    class Meta:
        model = Department
        fields = ["name", "description"]

    @property
    def qs(self):
        return super().qs.distinct()


class PositionFilter(filters.FilterSet):
    name = CharInFilter(field_name="name", lookup_expr="in")

    class Meta:
        model = Position
        fields = ["name", "description"]

    @property
    def qs(self):
        return super().qs.distinct()


