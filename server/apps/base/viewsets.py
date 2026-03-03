# apps/api/base/viewsets.py
from django.shortcuts import get_object_or_404
from rest_framework.viewsets import GenericViewSet as DRFGenericViewSet
from rest_framework.response import Response

class GenericViewSet(DRFGenericViewSet):
    model = None
    filterset_class = None
    filterset_fields = []
    search_fields = []
    serializers = {"default": None}
    order_by = ("pk",)

    def get_serializer_class(self):
        return self.serializers.get(self.action, self.serializers["default"])

    def get_queryset(self):
        if self.model is None:
            return None
        return self.model.objects.all().order_by(*self.order_by)

    def get_object(self, pk=None):
        return get_object_or_404(self.model, pk=pk)

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        if self.filterset_class:
            context["filter"] = self.filterset_class(
                self.request.GET,
                queryset=self.get_queryset(),
            )
        return context