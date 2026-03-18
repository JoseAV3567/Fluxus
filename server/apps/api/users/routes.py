from rest_framework.routers import DefaultRouter

from apps.api.users.controllers.user import *
from apps.api.users.controllers.permission import *

from apps.api.users.controllers.roles import *
from apps.api.users.controllers.notifications import *


router = DefaultRouter()

router.register(r"roles", RoleController, basename="roles")
router.register(r"notification", NotificationController, basename="notification")
router.register(r"users", UserController, basename="")
router.register(r"permission", PermissionController, basename="permission")

urlpatterns = router.urls
