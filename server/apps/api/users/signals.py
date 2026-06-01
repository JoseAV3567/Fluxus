from django.core.mail import send_mail
from django.dispatch import receiver
from django_rest_passwordreset.signals import reset_password_token_created
from django.conf import settings
from django.template.loader import render_to_string  
from django.utils.html import strip_tags 
from django.contrib.auth.signals import user_logged_in
from django.dispatch import receiver
from auditlog.context import set_actor



@receiver(reset_password_token_created)
def password_reset_token_created(
    sender, instance, reset_password_token, *args, **kwargs
):
    # URL de tu frontend en React
    reset_password_url = (
        f"http://localhost:5713/forgot-password-confirm/{reset_password_token.key}"
    )

    # Construimos la URL absoluta del logo apuntando a tu servidor Django.
    # Asumo que tu backend corre en el puerto 8000 localmente.
    # Tip: En producción es mejor usar una variable de entorno en settings.py
    backend_url = getattr(settings, "BACKEND_URL", "http://localhost:8000")
    logo_url = f"{backend_url}/media/logo/fluxus_correo.png"

    # 2. Pasamos las variables que nuestro HTML necesita (ahora incluyendo logo_url)
    context = {
        "username": reset_password_token.user.username,
        "reset_url": reset_password_url,
        "logo_url": logo_url,
    }

    html_message = render_to_string("emails/password_reset.html", context)
    plain_message = strip_tags(html_message)

    # 5. Enviamos el correo con ambos formatos
    send_mail(
        subject="Restablecer contraseña - Fluxus",
        message=plain_message,  # El respaldo en texto plano
        from_email=settings.EMAIL_HOST_USER,
        recipient_list=[reset_password_token.user.email],
        html_message=html_message,  # ¡El HTML bonito!
        fail_silently=False,
    )

@receiver(user_logged_in)
def set_login_actor(sender, request, user, **kwargs):

    with set_actor(user):
        user.save(update_fields=["last_login"])