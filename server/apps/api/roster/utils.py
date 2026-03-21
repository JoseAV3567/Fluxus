from django.db import transaction
from apps.api.roster.models import Employee, MedicalRecord, EmergencyContact, EmployeeAddress
from apps.base.models import Country, State, City

class EmployeeService:
    
    @staticmethod
    @transaction.atomic
    def save_full_employee(data, instance=None):
        # 1. Extraemos los datos anidados
        medical_data = data.pop('medical_record', {})
        contacts_data = data.pop('emergency_contacts', [])
        addresses_data = data.pop('addresses', [])

        # 2. Arreglamos las llaves foráneas del empleado (department, position, status)
        # DRF espera id_departamento_id o similares si usamos **data directo, 
        # pero es más seguro asignarlos manualmente si vienen como strings o ints.
        employee_kwargs = {
            'first_name': data.get('first_name'),
            'father_last_name': data.get('father_last_name'),
            'mother_last_name': data.get('mother_last_name'),
            'gender': data.get('gender'),
            'contract_type': data.get('contract_type'),
            'degree': data.get('degree'),
            'rfc': data.get('rfc'),
            'curp': data.get('curp'),
            'birth_date': data.get('birth_date') or None,
            'hire_date': data.get('hire_date') or None,
            'termination_date': data.get('termination_date') or None,
            'notes': data.get('notes'),
            'email': data.get('email'),
            'department_id': data.get('department'),
            'position_id': data.get('position'),
            'status_id': data.get('status'),
        }

        # 3. Creamos o actualizamos al Empleado base
        if instance:
            for attr, value in employee_kwargs.items():
                if value is not None:
                    setattr(instance, attr, value)
            instance.save()
            employee = instance
        else:
            employee = Employee.objects.create(**employee_kwargs)

        # 4. Guardar Datos Médicos (update_or_create es genial para esto)
        if medical_data and any(medical_data.values()):
            MedicalRecord.objects.update_or_create(
                employee=employee,
                defaults={
                    'blood_type': medical_data.get('blood_type', ''),
                    'chronic_diseases': medical_data.get('chronic_diseases', ''),
                    'allergies': medical_data.get('allergies', ''),
                    'notes': medical_data.get('notes', ''),
                }
            )

        # 5. Guardar Contactos (Si es update, borramos los viejos y creamos los nuevos)
        if instance and contacts_data:
            employee.emergency_contacts.all().delete()
        
        for contact in contacts_data:
            if contact.get('name'):
                EmergencyContact.objects.create(employee=employee, **contact)

        # 6. Guardar Direcciones (Convirtiendo el texto del frontend a IDs)
        if instance and addresses_data:
            employee.addresses.all().delete()
            
        for addr in addresses_data:
            if addr.get('street'):
                country_obj, _ = Country.objects.get_or_create(name=addr.get('country', 'MÉXICO').upper())
                state_obj, _ = State.objects.get_or_create(name=addr.get('state', '').upper())
                city_obj, _ = City.objects.get_or_create(name=addr.get('city', '').upper())

                EmployeeAddress.objects.create(
                    employee=employee,
                    street=addr.get('street', ''),
                    neighborhood=addr.get('neighborhood', ''),
                    exterior_number=addr.get('exterior_number', ''),
                    interior_number=addr.get('interior_number', ''),
                    zip_code=addr.get('zip_code', ''),
                    country=country_obj,
                    state=state_obj,
                    city=city_obj
                )

        return employee