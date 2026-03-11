from django.core.mail import send_mail
from django.dispatch import receiver
from django_rest_passwordreset.signals import reset_password_token_created
from django.conf import settings
from django.template.loader import render_to_string  # Para leer el HTML
from django.utils.html import strip_tags  # Para crear la versión de texto plano


@receiver(reset_password_token_created)
def password_reset_token_created(
    sender, instance, reset_password_token, *args, **kwargs
):
    # 1. Creamos la URL que apuntará a tu frontend
    reset_password_url = (
        f"http://localhost:5713/forgot-password-confirm/{reset_password_token.key}"
    )

    # 2. Pasamos las variables que nuestro HTML necesita ({{ username }} y {{ reset_url }})
    context = {
        "username": reset_password_token.user.username,
        "reset_url": reset_password_url,
    }

    # 3. Renderizamos el HTML con las variables
    html_message = render_to_string("emails/password_reset.html", context)

    # 4. Creamos una versión de texto plano (obligatoria como respaldo para algunos clientes de correo)
    plain_message = strip_tags(html_message)

    # 5. Enviamos el correo con ambos formatos
    send_mail(
        subject="Recuperación de contraseña - Fluxus",
        message=plain_message,  # El respaldo en texto plano
        from_email=settings.EMAIL_HOST_USER,
        recipient_list=[reset_password_token.user.email],
        html_message=html_message,  # ¡El HTML bonito!
        fail_silently=False,
    )
