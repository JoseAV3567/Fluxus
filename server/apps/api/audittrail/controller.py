# apps/api/audit/views.py (o controllers.py)
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from rest_framework import status

from auditlog.models import LogEntry
from apps.base.viewsets import GenericViewSet
from apps.api.audittrail.serializers import *


@extend_schema(tags=["Audit Trail"])
class AuditLogController(GenericViewSet):
    model = LogEntry
    # filterset_class = LogEntryFilter # Te recomiendo crear un filtro después
    search_fields = ["id", "cid", "changes_text", "object_repr"]
    serializers = {"default": LogEntrySerializer}

    def retrieve(self, request, pk=None):
        data = self.get_object(pk)
        serializer = self.get_serializer(data)
        return Response(serializer.data)

    def list(self, request):
        queryset = self.filter_queryset(self.get_queryset().order_by("-timestamp"))

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
