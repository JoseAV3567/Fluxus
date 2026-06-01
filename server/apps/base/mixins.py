from django.db import models
from django.contrib.contenttypes.models import ContentType
from auditlog.models import LogEntry
from auditlog.context import set_actor
from rest_framework import serializers
from decimal import Decimal
import datetime
from django.core.files.base import File


def get_formatted_changes(instance):
    """
    Toma una instancia de LogEntry y formatea su changes_dict.
    Retorna una lista de objetos con el antes y después de cada campo.
    """
    raw_changes = getattr(instance, "changes_dict", {})
    formatted_list = []

    if not isinstance(raw_changes, dict):
        return []

    for field, values in raw_changes.items():
        if isinstance(values, list) and len(values) == 2:
            formatted_list.append(
                {
                    "field": field.upper(),
                    "previous_value": values[0],
                    "current_value": values[1],
                }
            )
        else:
            formatted_list.append(
                {
                    "field": field.upper(),
                    "previous_value": None,
                    "current_value": values,
                }
            )

    return formatted_list


class AuditableModelMixin(models.Model):
    """
    Mixin para inyectar datos adicionales al LogEntry de auditlog.
    """

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        # 👇 IMPORTANTE:
        # NO CAMBIAMOS LOS NOMBRES DE VARIABLES
        cid = getattr(self, "_audit_cid", "Sin CID")
        serialized = getattr(self, "_audit_serialized_data", {})
        changes = getattr(self, "_audit_changes_text", "Cambio realizado en el modelo")
        notes = getattr(self, "_audit_notes", "")

        # 👇 NUEVO
        actor = getattr(self, "_audit_actor", None)

        # 👇 Esto permite que auditlog detecte correctamente
        # quién hizo el cambio incluso en last_login
        if actor:
            with set_actor(actor):
                super().save(*args, **kwargs)
        else:
            super().save(*args, **kwargs)

        content_type = ContentType.objects.get_for_model(self)

        latest_log = (
            LogEntry.objects.filter(content_type=content_type, object_pk=str(self.pk))
            .order_by("-timestamp")
            .first()
        )

        if latest_log:
            latest_log.cid = cid
            latest_log.changes_text = changes
            latest_log.serialized_data = serialized
            latest_log.additional_data = {
                "notas_adicionales": notes,
            }

            # 👇 EXTRA:
            # Guardar nota automática para last_login
            changes_dict = getattr(latest_log, "changes_dict", {})

            if "last_login" in changes_dict:
                previous_login = None
                current_login = None

                try:
                    previous_login = changes_dict["last_login"][0]
                    current_login = changes_dict["last_login"][1]
                except Exception:
                    pass

                latest_log.additional_data.update(
                    {
                        "tipo_evento": "INICIO_SESION",
                        "descripcion": "Último inicio de sesión actualizado",
                        "ultimo_inicio_sesion": current_login,
                        "inicio_sesion_anterior": previous_login,
                    }
                )

            latest_log.save(
                update_fields=[
                    "cid",
                    "serialized_data",
                    "changes_text",
                    "additional_data",
                ]
            )

    def get_additional_data(self):
        return {
            "motivo_cambio": getattr(
                self,
                "_audit_change_reason",
                "Cambio por proceso interno / no especificado",
            )
        }


class AuditableSerializerMixin(serializers.Serializer):
    """
    Mixin para extraer datos de auditoría de la API y pasarlos al modelo.
    """

    audit_cid = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
        default="Sin CID",
    )

    audit_change_reason = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
        default="Cambio vía API",
    )

    audit_notes = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
        default="",
    )

    audit_user = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
        default="SISTEMA",
    )

    def _extract_m2m_data(self, model_class, validated_data):
        m2m_data = {}

        for field in model_class._meta.get_fields():
            if field.many_to_many and field.name in validated_data:
                m2m_data[field.name] = validated_data.pop(field.name)

        return m2m_data

    def _sanitize_audit_data(self, data):
        """
        Limpia recursivamente el diccionario para asegurar que todo sea serializable.
        """

        if isinstance(data, dict):
            return {k: self._sanitize_audit_data(v) for k, v in data.items()}

        elif isinstance(data, (list, tuple)):
            return [self._sanitize_audit_data(v) for v in data]

        elif isinstance(data, models.Model):
            return data.pk

        elif isinstance(data, (datetime.datetime, datetime.date)):
            return data.isoformat()

        elif isinstance(data, Decimal):
            return float(data)

        elif isinstance(data, File):
            return data.name if data.name else "archivo_sin_nombre"

        return data

    def create(self, validated_data):
        cid = validated_data.pop("audit_cid", "Sin CID")
        reason = validated_data.pop("audit_change_reason", "Cambio vía API")
        notes = validated_data.pop("audit_notes", "")
        usuario = validated_data.pop("audit_user", "SISTEMA")

        audit_data = self._sanitize_audit_data(validated_data.copy())

        audit_data["usuario_autorizador"] = usuario

        ModelClass = self.Meta.model

        m2m_data = self._extract_m2m_data(ModelClass, validated_data)

        instance = ModelClass(**validated_data)

        # 👇 NO CAMBIAMOS NOMBRES
        instance._audit_cid = cid
        instance._audit_changes_text = reason
        instance._audit_notes = notes
        instance._audit_serialized_data = audit_data

        # 👇 NUEVO
        request = self.context.get("request")

        if request and request.user.is_authenticated:
            instance._audit_actor = request.user

        instance.save()

        if m2m_data:
            for attr, value in m2m_data.items():
                getattr(instance, attr).set(value)

        return instance

    def update(self, instance, validated_data):
        cid = validated_data.pop("audit_cid", "Sin CID")
        reason = validated_data.pop("audit_change_reason", "Cambio vía API")
        notes = validated_data.pop("audit_notes", "")
        usuario = validated_data.pop("audit_user", "SISTEMA")

        audit_data = self._sanitize_audit_data(validated_data.copy())

        audit_data["usuario_autorizador"] = usuario

        m2m_data = self._extract_m2m_data(self.Meta.model, validated_data)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        # 👇 NO CAMBIAMOS NOMBRES
        instance._audit_cid = cid
        instance._audit_changes_text = reason
        instance._audit_notes = notes
        instance._audit_serialized_data = audit_data

        # 👇 NUEVO
        request = self.context.get("request")

        if request and request.user.is_authenticated:
            instance._audit_actor = request.user

        instance.save()

        if m2m_data:
            for attr, value in m2m_data.items():
                getattr(instance, attr).set(value)

        return instance
