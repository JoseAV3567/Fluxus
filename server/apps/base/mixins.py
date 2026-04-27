from django.db import models
from django.contrib.contenttypes.models import ContentType
from auditlog.models import LogEntry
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
        # Auditlog guarda [valor_anterior, valor_nuevo]
        if isinstance(values, list) and len(values) == 2:
            formatted_list.append(
                {
                    "field": field.upper(),
                    "previous_value": values[0],
                    "current_value": values[1],
                }
            )
        else:
            # Caso para campos nuevos (solo traen un valor)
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
        abstract = True  # Esto es clave para que Django no cree una tabla en la BD

    def save(self, *args, **kwargs):
        # 1. Recuperamos los atributos inyectados
        cid = getattr(self, "_audit_cid", "Sin CID")
        serialized = getattr(self, "_audit_serialized_data", {})
        changes = getattr(self, "_audit_changes_text", "Cambio realizado en el modelo")
        notes = getattr(self, "_audit_notes", "")

        # 2. Guardamos el registro real
        super().save(*args, **kwargs)

        # 3. Buscamos el LogEntry
        content_type = ContentType.objects.get_for_model(self)
        latest_log = (
            LogEntry.objects.filter(content_type=content_type, object_pk=str(self.pk))
            .order_by("-timestamp")
            .first()
        )

        # 4. Inyectamos la data en la auditoría
        if latest_log:
            latest_log.cid = cid
            latest_log.changes_text = changes
            latest_log.serialized_data = serialized
            latest_log.additional_data = {"notas_adicionales": notes}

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
        write_only=True, required=False, allow_blank=True, default="Sin CID"
    )
    audit_change_reason = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default="Cambio vía API"
    )
    audit_notes = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default=""
    )
    audit_user = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default="SISTEMA"
    )

    def _extract_m2m_data(self, model_class, validated_data):
        m2m_data = {}
        for field in model_class._meta.get_fields():
            if field.many_to_many and field.name in validated_data:
                m2m_data[field.name] = validated_data.pop(field.name)
        return m2m_data

    def _sanitize_audit_data(self, data):
        """
        Limpia recursivamente el diccionario para asegurar que todo sea 100%
        serializable a JSON (convierte modelos a PKs, fechas a ISO, etc).
        """
        if isinstance(data, dict):
            return {k: self._sanitize_audit_data(v) for k, v in data.items()}
        elif isinstance(data, (list, tuple)):
            return [self._sanitize_audit_data(v) for v in data]
        elif isinstance(data, models.Model):
            return data.pk  # Guardamos solo el ID en vez del objeto completo
        elif isinstance(data, (datetime.datetime, datetime.date)):
            return data.isoformat()
        elif isinstance(data, Decimal):
            return float(data)
        elif isinstance(data, File):
            # AQUI ESTÁ LA MAGIA: Si es un archivo, guardamos solo su nombre
            return data.name if data.name else "archivo_sin_nombre"
        else:
            return data

    def create(self, validated_data):
        cid = validated_data.pop("audit_cid", "Sin CID")
        reason = validated_data.pop("audit_change_reason", "Cambio vía API")
        notes = validated_data.pop("audit_notes", "")
        usuario = validated_data.pop("audit_user", "SISTEMA")

        # 1. Sanitizamos la data de auditoría ANTES de que validated_data se modifique
        audit_data = self._sanitize_audit_data(validated_data.copy())
        audit_data["usuario_autorizador"] = usuario

        ModelClass = self.Meta.model

        # 2. Separamos los campos M2M
        m2m_data = self._extract_m2m_data(ModelClass, validated_data)

        # 3. Instanciamos con campos normales
        instance = ModelClass(**validated_data)

        # 4. Inyectamos atributos ocultos de auditoría
        instance._audit_cid = cid
        instance._audit_changes_text = reason
        instance._audit_notes = notes
        instance._audit_serialized_data = audit_data

        # 5. Guardamos
        instance.save()

        # 6. Guardamos las relaciones Many-To-Many
        if m2m_data:
            for attr, value in m2m_data.items():
                getattr(instance, attr).set(value)

        return instance

    def update(self, instance, validated_data):
        cid = validated_data.pop("audit_cid", "Sin CID")
        reason = validated_data.pop("audit_change_reason", "Cambio vía API")
        notes = validated_data.pop("audit_notes", "")
        usuario = validated_data.pop("audit_user", "SISTEMA")

        # 1. Sanitizamos la data de auditoría
        audit_data = self._sanitize_audit_data(validated_data.copy())
        audit_data["usuario_autorizador"] = usuario

        # 2. Separamos los campos M2M
        m2m_data = self._extract_m2m_data(self.Meta.model, validated_data)

        # 3. Asignamos atributos normales usando setattr
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        # 4. Inyectamos atributos ocultos de auditoría
        instance._audit_cid = cid
        instance._audit_changes_text = reason
        instance._audit_notes = notes
        instance._audit_serialized_data = audit_data

        # 5. Guardamos
        instance.save()

        # 6. Guardamos las relaciones Many-To-Many usando .set()
        if m2m_data:
            for attr, value in m2m_data.items():
                getattr(instance, attr).set(value)

        return instance
