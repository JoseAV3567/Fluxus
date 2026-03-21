from rest_framework.routers import DefaultRouter
from apps.base.controllers.status import StatusController
from apps.base.controllers.state import StateController
from apps.base.controllers.country import CountryController
from apps.base.controllers.city import CityController


router = DefaultRouter()


router.register(
    r"status",
    StatusController,
    basename="status",
)

router.register(
    r"state",
    StateController,
    basename="state",
)

router.register(
    r"country",
    CountryController,
    basename="country",
)

router.register(
    r"city",
    CityController,
    basename="city",
)


urlpatterns = router.urls
