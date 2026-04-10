from rest_framework.routers import DefaultRouter

from apps.api.audittrail.controller import AuditLogController

router = DefaultRouter()
router.register(r"audit", AuditLogController, basename="audit")
urlpatterns = router.urls
