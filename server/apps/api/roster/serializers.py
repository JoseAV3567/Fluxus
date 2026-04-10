from datetime import date, datetime

from django.core.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.serializers import ModelSerializer, RelatedField
from apps.base.mixins import *
from apps.api.roster.models import *


# -*-  Department default  -*-
class DepartmentSerializer(AuditableSerializerMixin, serializers.ModelSerializer):

    class Meta:
        model = Department
        fields = "__all__"


# -*-  Department select  -*-
class DepartmentSelectSerializer(ModelSerializer):
    def to_representation(self, instance: Department):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = Department
        fields = ("id", "name")


# -*-  Emergency-contact default  -*-
class EmergencyContactSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = EmergencyContact
        fields = "__all__"


# -*-  Employee default  -*-
class EmployeeSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    status_name = serializers.CharField(source="status.name", read_only=True)
    department_name = serializers.CharField(source="department.name", read_only=True)
    position_name = serializers.CharField(source="position.name", read_only=True)

    class Meta:
        model = Employee
        fields = "__all__"


# -*-  Employee-Address default  -*-
class EmployeeAddressSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = EmployeeAddress
        fields = "__all__"


# -*-  Medical-Record default  -*-
class MedicalRecordSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = MedicalRecord
        fields = "__all__"


# -*-  Position default  -*-
class PositionSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = Position
        fields = "__all__"


# -*-  Position select  -*-
class PositionSelectSerializer(ModelSerializer):
    def to_representation(self, instance: Position):
        return {
            "label": instance.name,
            "value": instance.pk,
        }

    class Meta:
        model = Position
        fields = ("id", "name")


# -*-  Position default  -*-
class SupervisionSerializer(AuditableSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = Supervision
        fields = "__all__"
