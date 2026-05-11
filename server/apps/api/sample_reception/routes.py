from rest_framework.routers import DefaultRouter
from apps.api.sample_reception.controllers.sampleReceptionLog import (
    SampleReceptionLogController,
)
from apps.api.sample_reception.controllers.genericName import GenericNameController
from apps.api.sample_reception.controllers.commercialName import (
    CommercialNameController,
)
from apps.api.sample_reception.controllers.pharmaceuticalForms import (
    PharmaceuticalFormController,
)

router = DefaultRouter()

router.register(
    r"samples-reception-logs",
    SampleReceptionLogController,
    basename="samples-reception-logs",
)
router.register(
    r"generic-names",
    GenericNameController,
    basename="generic-names",
)
router.register(
    r"commercial-names",
    CommercialNameController,
    basename="commercial-names",
)
router.register(
    r"pharmaceutical-forms",
    PharmaceuticalFormController,
    basename="pharmaceutical-forms",
)

urlpatterns = router.urls
