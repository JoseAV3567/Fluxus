# -*- apps/api/users/filters.py -*-
from django_filters import rest_framework as filters
from apps.api.users.models import *


class CharInFilter(filters.BaseInFilter, filters.CharFilter):
    pass


# -*- Filtros para la entidad Usuario -*-
class UserFilter(filters.FilterSet):
    # Filtros por nombre de rol, nombre de estatus y nombre de permisos
    roles__name = CharInFilter(field_name="roles__name", lookup_expr="in")
    status__name = CharInFilter(field_name="status__name", lookup_expr="in")
    roles__permissions__name = CharInFilter(
        field_name="roles__permissions__name", lookup_expr="in"
    )

    class Meta:
        model = User
        fields = ["roles__name", "status__name", "roles__permissions__name"]

    @property
    def qs(self):
        # -*- Se aplica distinct para evitar duplicados por los JOINs de roles/permisos -*-
        parent_qs = super().qs
        return parent_qs.distinct()


# -*- Filtros para la entidad Rol -*-
class RolesFilter(filters.FilterSet):
    status__name = CharInFilter(field_name="status__name", lookup_expr="in")
    permissions__name = CharInFilter(field_name="permissions__name", lookup_expr="in")
    name = CharInFilter(field_name="name", lookup_expr="in")

    class Meta:
        model = Role
        fields = ["status__name", "permissions__name", "name"]

    @property
    def qs(self):
        return super().qs.distinct()


# -*- Filtros para la entidad Permiso -*-
class PermissionFilter(filters.FilterSet):
    status__name = CharInFilter(field_name="status__name", lookup_expr="in")
    name = CharInFilter(field_name="name", lookup_expr="in")

    class Meta:
        model = Permission
        fields = ["status__name", "name"]

    @property
    def qs(self):
        return super().qs.distinct()


class NotificationFilter(filters.FilterSet):
    user__name = CharInFilter(field_name="user__username", lookup_expr="in")

    class Meta:
        model = Notification
        fields = ["user__name", "type_notification", "creation_date", "is_read"]

    @property
    def qs(self):
        return super().qs.distinct()
