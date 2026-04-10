from rest_framework.routers import DefaultRouter
from apps.api.roster.controllers.department import DepartmentController
from apps.api.roster.controllers.emergencyContact import EmergencyContactController
from apps.api.roster.controllers.employee import EmployeeController
from apps.api.roster.controllers.employeeAddress import EmployeeAddressController
from apps.api.roster.controllers.medicalRecord import MedicalRecordController
from apps.api.roster.controllers.position import PositionController
from apps.api.roster.controllers.supervision import SupervisionController


router = DefaultRouter()

router.register(r"department", DepartmentController, basename="department")
router.register(
    r"emergency-contact", EmergencyContactController, basename="emergency-contact"
)
router.register(r"employee", EmployeeController, basename="employee")
router.register(
    r"employee-address", EmployeeAddressController, basename="employee-address"
)
router.register(r"medical-record", MedicalRecordController, basename="medical-record")
router.register(r"position", PositionController, basename="position")
router.register(r"supervision", SupervisionController, basename="supervision")


urlpatterns = router.urls
