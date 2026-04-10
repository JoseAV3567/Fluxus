# apps/base/serializers.py (o donde guardes tus serializers)
from rest_framework import serializers
from auditlog.models import LogEntry
from apps.base.mixins import get_formatted_changes


class LogEntrySerializer(serializers.ModelSerializer):
    action_display = serializers.CharField(source="get_action_display", read_only=True)
    model_name = serializers.CharField(source="content_type.model", read_only=True)

    def to_representation(self, instance):
        # Usamos la utilidad externa para obtener los cambios limpios
        changes = get_formatted_changes(instance)

        return {
            "id": instance.id,
            "action_display": instance.get_action_display().upper(),
            "model_name": instance.content_type.model.upper(),
            "object_change": {
                "pk": instance.object_pk,
                "name": instance.object_repr.upper(),
            },
            "changes": changes,  # <-- Lista formateada desde utils.py
            "reason": instance.changes_text.upper(),
            "serialized_data": instance.serialized_data,
            "additional_notes": (
                instance.additional_data.get("notas_adicionales")
                if isinstance(instance.additional_data, dict)
                else "SIN NOTAS"
            ),
            "date": "{0} / {1}".format(
                instance.timestamp.strftime("%Y-%m-%d"),
                instance.timestamp.strftime("%H:%M:%S"),
            ),
        }

    class Meta:
        model = LogEntry
        fields = "__all__"

    get_formatted_changes
