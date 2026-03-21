from datetime import date, datetime

from django.core.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.serializers import ModelSerializer, RelatedField

from apps.api.roster.models import *


# -*-  Department default  -*-
class DepartmentSerializer(ModelSerializer):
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
class EmergencyContactSerializer(ModelSerializer):
    class Meta:
        model = EmergencyContact
        fields = "__all__"


# -*-  Employee default  -*-
class EmployeeSerializer(ModelSerializer):
    class Meta:
        model = Employee
        fields = "__all__"


# -*-  Employee-Address default  -*-
class EmployeeAddressSerializer(ModelSerializer):
    class Meta:
        model = EmployeeAddress
        fields = "__all__"


# -*-  Medical-Record default  -*-
class MedicalRecordSerializer(ModelSerializer):
    class Meta:
        model = MedicalRecord
        fields = "__all__"


# -*-  Position default  -*-
class PositionSerializer(ModelSerializer):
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
class SupervisionSerializer(ModelSerializer):
    class Meta:
        model = Supervision
        fields = "__all__"


# # -*-  State  -*-
# class StateSerializer(ModelSerializer):
#     class Meta:
#         model = State
#         fields = "__all__"


# class StateSelectSerializer(ModelSerializer):
#     def to_representation(self, instance: State):
#         return {
#             "label": instance.name,
#             "value": instance.pk,
#         }

#     class Meta:
#         model = State
#         fields = ("id", "name")


# # -*-  Country  -*-
# class CountrySerializer(ModelSerializer):
#     class Meta:
#         model = Country
#         fields = "__all__"


# class CountrySelectSerializer(ModelSerializer):
#     def to_representation(self, instance: Country):
#         return {
#             "label": instance.name,
#             "value": instance.pk,
#         }

#     class Meta:
#         model = Country
#         fields = ("id", "name")


# # -*-  City  -*-
# class CitySerializer(ModelSerializer):
#     class Meta:
#         model = City
#         fields = "__all__"


# class CitySelectSerializer(ModelSerializer):
#     def to_representation(self, instance: Status):
#         return {
#             "label": instance.name,
#             "value": instance.pk,
#         }

#     class Meta:
#         model = City
#         fields = ("id", "name")
