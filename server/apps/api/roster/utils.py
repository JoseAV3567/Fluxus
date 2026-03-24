from django.db import transaction
from apps.api.roster.models import Employee, MedicalRecord, EmergencyContact, EmployeeAddress

class EmployeeService:
    
    @staticmethod
    @transaction.atomic
    def save_full_employee(data, instance=None):
        medical_data = data.pop('medical_records', []) 
        contacts_data = data.pop('emergency_contacts', [])
        addresses_data = data.pop('addresses', [])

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

        if instance:
            for attr, value in employee_kwargs.items():
                if value is not None:
                    setattr(instance, attr, value)
            instance.save()
            employee = instance
        else:
            employee = Employee.objects.create(**employee_kwargs)

        # 4. Guardar Datos Médicos (Con herencia de tipo de sangre)
        if instance and medical_data is not None:
            employee.medical_records.all().delete()
            
        # Obtenemos el tipo de sangre de la primera ficha (si existe)
        master_blood_type = ""
        if medical_data and len(medical_data) > 0:
            master_blood_type = medical_data[0].get('blood_type', '')

        for medical in medical_data:
            if any(medical.values()):
                MedicalRecord.objects.create(
                    employee=employee,
                    blood_type=master_blood_type,  # <--- Asignamos el maestro a todas
                    chronic_diseases=medical.get('chronic_diseases', ''),
                    allergies=medical.get('allergies', ''),
                    notes=medical.get('notes', '')
                )

        # 5. Guardar Contactos
        if instance and contacts_data is not None:
            employee.emergency_contacts.all().delete()
        
        for contact in contacts_data:
            if contact.get('name'):
                EmergencyContact.objects.create(employee=employee, **contact)

        # 6. Guardar Direcciones
        if instance and addresses_data is not None:
            employee.addresses.all().delete()
            
        for addr in addresses_data:
            if addr.get('street'):
                c_id = addr.get('country') or None
                s_id = addr.get('state') or None
                city_id = addr.get('city') or None

                EmployeeAddress.objects.create(
                    employee=employee,
                    street=addr.get('street', ''),
                    neighborhood=addr.get('neighborhood', ''),
                    exterior_number=addr.get('exterior_number', ''),
                    interior_number=addr.get('interior_number', ''),
                    zip_code=addr.get('zip_code', ''),
                    country_id=c_id,
                    state_id=s_id,
                    city_id=city_id
                )

        return employee