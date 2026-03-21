from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import action

from apps.base.viewsets import GenericViewSet
from apps.api.roster.models import Employee
from apps.api.roster.serializers import EmployeeSerializer
from apps.api.roster.utils import EmployeeService 

@extend_schema(tags=["Employee"])
class EmployeeController(GenericViewSet):
    model = Employee
    search_fields = ["id", "first_name", "father_last_name"]
    serializers = {"default": EmployeeSerializer}

    def get_queryset(self):
        """
        Sobrescribimos esto para evitar el problema de N+1 consultas.
        Traemos de un jalón las relaciones y evitamos que la BD sufra en el list.
        """
        queryset = super().get_queryset()
        return queryset.select_related(
            'department', 'position', 'status'
        ).prefetch_related(
            'medical_records', 
            'emergency_contacts', 
            'addresses__country', 
            'addresses__state', 
            'addresses__city'
        )

    def _format_employee_data(self, instance):
        """
        Función auxiliar para empaquetar al empleado con todas sus tablas.
        Así reciclamos código para el GET por ID y para el GET general (List).
        """
        data = self.get_serializer(instance).data
        
        # Pegamos los Datos Médicos
        medical = instance.medical_records.first()
        data['medical_record'] = {
            'blood_type': medical.blood_type if medical else "",
            'chronic_diseases': medical.chronic_diseases if medical else "",
            'allergies': medical.allergies if medical else "",
            'notes': medical.notes if medical else "",
        }

        # Pegamos los Contactos de Emergencia
        data['emergency_contacts'] = list(instance.emergency_contacts.values(
            'name', 'relationship', 'phone', 'second_phone', 'email', 'address'
        ))

        # Pegamos las Direcciones
        data['addresses'] = [
            {
                'street': addr.street,
                'neighborhood': addr.neighborhood,
                'exterior_number': addr.exterior_number,
                'interior_number': addr.interior_number,
                'zip_code': addr.zip_code,
                'country': addr.country.name if addr.country else "",
                'state': addr.state.name if addr.state else "",
                'city': addr.city.name if addr.city else "",
            } for addr in instance.addresses.all()
        ]
        
        return data

    def retrieve(self, request, pk=None):
        """GET por ID"""
        instance = self.get_object(pk)
        return Response(self._format_employee_data(instance))

    def list(self, request):
        """GET (Lista completa)"""
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        
        # Si tienes paginación activada
        if page is not None:
            data = [self._format_employee_data(emp) for emp in page]
            return self.get_paginated_response(data)

        # Si no hay paginación
        data = [self._format_employee_data(emp) for emp in queryset]
        return Response(data)

    def create(self, request):
        """POST: Crea todo usando el Service"""
        try:
            employee = EmployeeService.save_full_employee(request.data.copy())
            return Response(
                {"message": "Registro y tablas anexas creadas correctamente", "id": employee.id},
                status=201,
            )
        except Exception as e:
            return Response({"error": "Error al crear el registro", "details": str(e)}, status=400)

    def update(self, request, pk=None):
        """PATCH/PUT: Actualiza todo usando el Service"""
        instance = self.get_object(pk)
        try:
            EmployeeService.save_full_employee(request.data.copy(), instance=instance)
            return Response({"message": "Registro y tablas anexas actualizados correctamente"})
        except Exception as e:
            return Response({"error": "Error al actualizar el registro", "details": str(e)}, status=400)

    def destroy(self, request, pk=None):
        """DELETE"""
        data = self.get_object(pk)
        try:
            data.delete()
            return Response({"message": "Registro eliminado correctamente"})
        except Exception:
            return Response({"error": "No se puede eliminar el registro porque está siendo utilizado en algún lado"}, status=400)