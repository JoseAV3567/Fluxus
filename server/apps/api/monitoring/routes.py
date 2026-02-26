from rest_framework.routers import DefaultRouter
from apps.api.monitoring.controllers.monitoring import *

router = DefaultRouter()


router.register(
    r"humidity-temperature",
    TemperatureHumidityController,
    basename="humidity-temperature",
)


urlpatterns = router.urls
