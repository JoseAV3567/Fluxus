from rest_framework.routers import DefaultRouter
from apps.api.sample_reception.controllers.sampleReceptionLog import (
    SampleReceptionLogController,
)
from apps.api.sample_reception.controllers.genericName import GenericNameController
from apps.api.sample_reception.controllers.commercialNames import (
    CommercialNameController,
)
from apps.api.sample_reception.controllers.pharmaceuticalForms import (
    PharmaceuticalFormController,
)
from apps.api.sample_reception.controllers.samplesType import SampleTypeController
from apps.api.sample_reception.controllers.areas import AreasController
from apps.api.sample_reception.controllers.categories import CategoriesController
from apps.api.sample_reception.controllers.referenceMethod import (
    ReferenceMethodController,
)
from apps.api.sample_reception.controllers.determination import (
    DeterminationsController,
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
router.register(
    r"samples-type",
    SampleTypeController,
    basename="samples-type",
)
router.register(
    r"areas",
    AreasController,
    basename="areas",
)
router.register(
    r"categories",
    CategoriesController,
    basename="categories",
)
router.register(
    r"reference-methods",
    ReferenceMethodController,
    basename="reference-methods",
)

router.register(
    r"determinations",
    DeterminationsController,
    basename="determinations",
)
urlpatterns = router.urls
