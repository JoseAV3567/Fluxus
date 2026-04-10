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


class EmployeeFilter(filters.FilterSet):
    direct_manager = filters.NumberFilter(field_name="direct_manager__id")
    full_name = filters.CharFilter(field_name="full_name", lookup_expr="icontains")

    class Meta:
        model = Employee
        fields = [
            "first_name",
            "father_last_name",
            "mother_last_name",
            "direct_manager",
            "status__name",
            "department__name",
            "position__name",
        ]

    @property
    def qs(self):
        return super().qs.distinct()
