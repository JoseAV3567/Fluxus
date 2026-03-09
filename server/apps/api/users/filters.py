from django_filters import rest_framework as filters
from apps.api.users.models import *


class CharInFilter(filters.BaseInFilter, filters.CharFilter):
    pass


class UserFilter(filters.FilterSet):
    roles__name = CharInFilter(field_name="roles__name", lookup_expr="in")
    estatus__name = CharInFilter(field_name="estatus__name", lookup_expr="in")
    roles__permisos__nombre = CharInFilter(
        field_name="roles__permisos__nombre", lookup_expr="in"
    )

    class Meta:
        model = User
        fields = ["roles__name", "estatus__name", "roles__permisos__nombre"]

    # --- AGREGAMOS ESTO ---
    @property
    def qs(self):
        # Obtenemos el QuerySet original ya filtrado
        parent_qs = super().qs
        # Le aplicamos distinct() para eliminar los duplicados generados por los JOINs
        return parent_qs.distinct()


class RolesFilter(filters.FilterSet):
    estatus__name = CharInFilter(field_name="estatus__name", lookup_expr="in")
    permisos__nombre = CharInFilter(field_name="permisos__nombre", lookup_expr="in")
    name = CharInFilter(field_name="name", lookup_expr="in")

    class Meta:
        model = Role
        fields = ["estatus__name", "permisos__nombre", "name"]

    @property
    def qs(self):
        return super().qs.distinct()


class PermissionFilter(filters.FilterSet):
    estatus__name = CharInFilter(field_name="estatus__name", lookup_expr="in")
    nombre = CharInFilter(field_name="nombre", lookup_expr="in")

    class Meta:
        model = Permiso
        fields = ["estatus__name", "nombre"]

    @property
    def qs(self):
        return super().qs.distinct()
