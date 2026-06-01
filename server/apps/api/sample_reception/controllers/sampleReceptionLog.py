from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from apps.base.viewsets import GenericViewSet
from apps.api.sample_reception.models import *
from apps.api.sample_reception.serializers import *
from apps.api.sample_reception.filters import *
from rest_framework.decorators import action
from apps.api.sample_reception.docs.SamplesReceptionLog import (
    generate_excel_by_date_range,
)
from django.http import FileResponse

# --- NUEVAS IMPORTACIONES PARA EL CORREO ---
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils.html import strip_tags
from django.conf import settings

# -------------------------------------------


@extend_schema(tags=["Sample-Reception-Logs"])
class SampleReceptionLogController(GenericViewSet):
    model = SampleReceptionLog
    filterset_class = SampleReceptionLogFilter
    search_fields = ["id", "sample__name"]
    serializers = {"default": SampleReceptionLogSerializer}

    # --- MÉTODO PRIVADO PARA ENVIAR CORREO ---
    def _check_and_send_email(self, instance):
        # 1. Validar que tenga el check activo, que el cliente exista y tenga correo
        if instance.send_email and instance.client and instance.client.email:

            backend_url = getattr(settings, "BACKEND_URL", "http://localhost:8000")
            logo_url = f"{backend_url}/media/logo/fluxus_logo_f.png"

            # Asunto por defecto si lo dejaron vacío
            subject = (
                instance.email_subject
                or f"Notificación de Bitácora - Folio {instance.folio}"
            )

            context = {
                "client_name": instance.client.name,
                "email_subject": subject,
                "email_body": instance.email_body
                or "Se ha registrado una actualización en su muestra.",
                "logo_url": logo_url,
            }

            html_message = render_to_string(
                "emails/reception_notification.html", context
            )
            plain_message = strip_tags(html_message)

            try:
                send_mail(
                    subject=subject,
                    message=plain_message,
                    from_email=settings.EMAIL_HOST_USER,
                    recipient_list=[instance.client.email],
                    html_message=html_message,
                    fail_silently=False,
                )
            except Exception as e:
                print(f"Error al enviar correo a {instance.client.email}: {e}")

    def retrieve(self, request, pk=None):
        data = self.get_object(pk)
        serializer = self.get_serializer(data)
        return Response(serializer.data)

    def list(self, request):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def create(self, request):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            instance = serializer.save()

            # Llamamos al enviador de correos
            self._check_and_send_email(instance)

            return Response(
                {"message": "Registro creado correctamente", **serializer.data},
                status=201,
            )
        return Response(
            {"error": "Error al crear el registro", "errors": serializer.errors},
            status=400,
        )

    def update(self, request, pk):
        data = self.get_object(pk)

        serializer = self.get_serializer(data, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Registro actualizado correctamente"})

        return Response(
            {
                "error": "Error al actualizar el Registro",
                "errors": serializer.errors,
            },
            status=400,
        )

    # Este ya lo tenías, sirve por si en el futuro mandas un PATCH desde el front
    def partial_update(self, request, pk):
        data = self.get_object(pk)

        serializer = self.get_serializer(data, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Registro actualizado correctamente"})

        return Response(
            {
                "error": "Error al actualizar el Registro",
                "errors": serializer.errors,
            },
            status=400,
        )

    @action(
        detail=False,
        methods=["GET"],
        url_path="download-report-by-date",
        url_name="download-report-by-date",
    )
    def download_by_date(self, request):
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")

        if not start_date or not end_date:
            return Response(
                {
                    "error": "Se requiere 'start_date' y 'end_date' en los parámetros (ej. ?start_date=2026-05-01&end_date=2026-05-31)."
                },
                status=400,
            )

        temp_output_path = generate_excel_by_date_range(start_date, end_date)

        if not temp_output_path:
            return Response(
                {
                    "error": "No se encontraron registros en esas fechas o hubo un error al generar el archivo."
                },
                status=404,
            )

        excel_file = open(temp_output_path, "rb")

        response = FileResponse(
            excel_file,
            as_attachment=True,
            filename=f"FA3-GT.061-J_Del_{start_date}_al_{end_date}.xlsx",
        )

        return response
