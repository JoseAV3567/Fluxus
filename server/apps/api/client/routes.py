from rest_framework.routers import DefaultRouter

from apps.api.client.controllers.client import ClientController
from apps.api.client.controllers.clientFinancialInformation import (
    ClientFinancialInformationController,
)
from apps.api.client.controllers.clientContact import ClientContactController
from apps.api.client.controllers.clientAddress import ClientAddressController

router = DefaultRouter()

router.register(r"client", ClientController, basename="client")
router.register(
    r"financial-information",
    ClientFinancialInformationController,
    basename="client-financial-information",
)
router.register(r"client-contact", ClientContactController, basename="client-contact")
router.register(r"client-address", ClientAddressController, basename="client-address")


urlpatterns = router.urls
