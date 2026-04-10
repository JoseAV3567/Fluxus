import copy
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import action

from apps.base.viewsets import GenericViewSet
from apps.api.roster.models import Employee
from apps.api.roster.serializers import EmployeeSerializer
from apps.api.roster.utils import EmployeeService
from ..filters import EmployeeFilter

from django.db.models import F, Value
from django.db.models.functions import Concat


@extend_schema(tags=["Employee"])
class EmployeeController(GenericViewSet):
    model = Employee
    filterset_class = EmployeeFilter
    search_fields = ["id", "first_name", "father_last_name"]
    serializers = {"default": EmployeeSerializer}

    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset.select_related(
            "department", "position", "status", "direct_manager"
        ).prefetch_related(
            "medical_records",
            "emergency_contacts",
            "addresses__country",
            "addresses__state",
            "addresses__city",
        )

    def _format_employee_data(self, instance):
        data = self.get_serializer(instance).data

        # Garantizamos que el direct_manager viaje correctamente
        data["direct_manager"] = (
            instance.direct_manager_id if instance.direct_manager else ""
        )

        data["medical_records"] = [
            {
                "blood_type": medical.blood_type or "",
                "chronic_diseases": medical.chronic_diseases or "",
                "allergies": medical.allergies or "",
                "notes": medical.notes or "",
            }
            for medical in instance.medical_records.all()
        ]

        data["emergency_contacts"] = list(
            instance.emergency_contacts.values(
                "name", "relationship", "phone", "second_phone", "email", "address"
            )
        )

        data["addresses"] = [
            {
                "street": addr.street,
                "neighborhood": addr.neighborhood,
                "exterior_number": addr.exterior_number,
                "interior_number": addr.interior_number,
                "zip_code": addr.zip_code,
                "country": (
                    {"label": addr.country.name, "value": addr.country.pk}
                    if addr.country
                    else ""
                ),
                "state": (
                    {"label": addr.state.name, "value": addr.state.pk}
                    if addr.state
                    else ""
                ),
                "city": (
                    {"label": addr.city.name, "value": addr.city.pk}
                    if addr.city
                    else ""
                ),
            }
            for addr in instance.addresses.all()
        ]

        return data

    def _clean_frontend_data(self, raw_data):
        data = copy.deepcopy(raw_data)

        # 1. Limpiamos campos foráneos principales (incluyendo direct_manager)
        for field in ["status", "department", "position", "direct_manager"]:
            if field in data:
                if isinstance(data[field], dict):
                    data[field] = data[field].get("value")

                # CORRECCIÓN VITAL: Si es un string vacío, lo volvemos None
                if data[field] in ["", "null", None]:
                    data[field] = None

        # 2. Limpiamos los campos anidados en direcciones
        if "addresses" in data and isinstance(data["addresses"], list):
            for address in data["addresses"]:
                for field in ["country", "state", "city"]:
                    if field in address:
                        if isinstance(address[field], dict):
                            address[field] = address[field].get("value")
                        if address[field] in ["", "null", None]:
                            address[field] = None

        return data

    def retrieve(self, request, pk=None):
        instance = self.get_object(pk)
        return Response(self._format_employee_data(instance))

    def list(self, request):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)

        if page is not None:
            data = [self._format_employee_data(emp) for emp in page]
            return self.get_paginated_response(data)

        data = [self._format_employee_data(emp) for emp in queryset]
        return Response(data)

    def create(self, request):
        try:
            cleaned_data = self._clean_frontend_data(request.data)
            employee = EmployeeService.save_full_employee(cleaned_data)
            return Response(
                {
                    "message": "Registro y tablas anexas creadas correctamente",
                    # "id": employee.id,
                },
                status=201,
            )
        except Exception as e:
            return Response(
                {"error": "Error al crear el registro", "details": str(e)}, status=400
            )

    def update(self, request, pk=None):
        instance = self.get_object(pk)
        try:
            cleaned_data = self._clean_frontend_data(request.data)
            EmployeeService.save_full_employee(cleaned_data, instance=instance)
            return Response(
                {"message": "Registro y tablas anexas actualizados correctamente"}
            )
        except Exception as e:
            return Response(
                {"error": "Error al actualizar el registro", "details": str(e)},
                status=400,
            )

    def partial_update(self, request, pk=None):
        instance = self.get_object(pk)
        try:
            cleaned_data = self._clean_frontend_data(request.data)
            EmployeeService.save_full_employee(cleaned_data, instance=instance)
            return Response(
                {
                    "message": "Registro y tablas anexas actualizados parcialmente con éxito"
                }
            )
        except Exception as e:
            return Response(
                {
                    "error": "Error al actualizar parcialmente el registro",
                    "details": str(e),
                },
                status=400,
            )

    @action(
        detail=False,
        url_name="select_direct_manager",
        methods=["get"],
        url_path="select_direct_manager",
    )
    def select(self, request):
        base_queryset = Employee.objects.filter(
            status__name="ACTIVO",
            position__name__istartswith="JEFE",
        ).annotate(
            value=F("id"),
            label=Concat(
                "first_name",
                Value(" "),
                "father_last_name",
                Value(" "),
                "mother_last_name",
                Value(" - "),
                "position__name",
            ),
        )
        queryset = self.filter_queryset(base_queryset)
        data = queryset.values("value", "label")
        return Response(list(data))
