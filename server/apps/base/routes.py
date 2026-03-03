from rest_framework.routers import DefaultRouter
from apps.base.controllers.status import *

router = DefaultRouter()


router.register(
    r"status",
    StatusController,
    basename="status",
)


urlpatterns = router.urls
