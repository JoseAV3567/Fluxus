from django.db import models
from apps.api.monitoring.models import TemperatureHumidity
from apps.base.models import Status
from apps.api.users.models import *
from apps.api.roster.models import *

from auditlog.registry import auditlog

auditlog.register(TemperatureHumidity)
auditlog.register(Status)
auditlog.register(Role)
auditlog.register(Permission)
auditlog.register(User)
auditlog.register(Employee)
# auditlog.register(WorkShift)
