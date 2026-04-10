from django.db import transaction
from apps.api.roster.models import (
    Employee,
    MedicalRecord,
    EmergencyContact,
    EmployeeAddress,
)
from .serializers import (
    EmployeeSerializer,
    EmployeeAddressSerializer,
    MedicalRecordSerializer,
    EmergencyContactSerializer,
)


class EmployeeService:

    @staticmethod
    @transaction.atomic
    def save_full_employee(data, instance=None):
        # 1. Extraer las listas de datos anidados
        medical_data = data.pop("medical_records", [])
        contacts_data = data.pop("emergency_contacts", [])
        addresses_data = data.pop("addresses", [])

        # 2. Extraer los campos de auditoría del primer nivel
        # Usamos pop() si no quieres que el EmployeeSerializer intente validarlos,
        # o get() si el EmployeeSerializer ya los tiene definidos.
        audit_kwargs = {
            "audit_cid": data.get("audit_cid"),
            "audit_change_reason": data.get("audit_change_reason"),
            "audit_notes": data.get("audit_notes"),
            "audit_user": data.get("audit_user"),
        }
        # Limpiamos los que vengan como None por si acaso
        audit_kwargs = {k: v for k, v in audit_kwargs.items() if v is not None}

        # --- VALIDACIÓN DE API ---
        manager_id = data.get("direct_manager")
        if instance and manager_id and str(manager_id) == str(instance.id):
            raise Exception("Un empleado no puede ser su propio jefe.")

        # 3. Guardar al Empleado (Pasando los datos de auditoría)
        employee_serializer = EmployeeSerializer(instance=instance, data=data)
        employee_serializer.is_valid(raise_exception=True)
        employee_instance = employee_serializer.save(**audit_kwargs)

        # --- 4. FUNCIÓN AUXILIAR PARA GUARDAR/ACTUALIZAR ANIDADOS ---
        def save_nested_records(model_class, serializer_class, nested_data_list):
            # Opcional: Obtener los IDs que vienen en el request
            # incoming_ids = [
            #     item.get("id") for item in nested_data_list if item.get("id")
            # ]

            # # Si quieres que se borren los registros que el usuario quitó en el frontend:
            # if instance:
            #     model_class.objects.filter(employee=employee_instance).exclude(
            #         id__in=incoming_ids
            #     ).delete()

            for item in nested_data_list:
                if any(item.values()):
                    item["employee"] = employee_instance.id
                    item_id = item.get(
                        "id"
                    )  # Buscamos si el frontend mandó el ID del registro

                    nested_instance = None
                    if item_id:
                        # Si hay ID, buscamos el registro existente para hacer UPDATE
                        nested_instance = model_class.objects.filter(
                            id=item_id, employee=employee_instance
                        ).first()

                    # Al pasar instance=nested_instance, DRF sabe si hacer UPDATE o INSERT
                    serializer = serializer_class(instance=nested_instance, data=item)
                    serializer.is_valid(raise_exception=True)

                    # Guardamos inyectando los campos de auditoría extraídos
                    serializer.save(**audit_kwargs)

        # 5. Ejecutar la actualización de los anidados
        save_nested_records(MedicalRecord, MedicalRecordSerializer, medical_data)
        save_nested_records(EmergencyContact, EmergencyContactSerializer, contacts_data)
        save_nested_records(EmployeeAddress, EmployeeAddressSerializer, addresses_data)

        return employee_instance
