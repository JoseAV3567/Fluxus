from pathlib import Path
from decouple import config
from django.templatetags.static import static
from django.urls import reverse_lazy
from django.utils.translation import gettext_lazy as _
from datetime import timedelta
from django.conf import settings
from django.conf.urls.static import static
from pathlib import Path
from decouple import config
import os
import certifi

os.environ["SSL_CERT_FILE"] = certifi.where()

# -*- Core Settings -*-
BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = config("SECRET_KEY")
DEBUG = config("DEBUG", default=False, cast=bool)

# Permite que el servidor acepte peticiones de cualquier IP o dominio
ALLOWED_HOSTS = ["*"]

ROOT_URLCONF = "core.urls"
WSGI_APPLICATION = "core.wsgi.application"
CORS_ALLOW_ALL_ORIGINS = True
# AÑADE ESTA LÍNEA PARA PERMITIR DESCARGAS CORRECTAS:
CORS_EXPOSE_HEADERS = ["Content-Disposition"]

CRISPY_TEMPLATE_PACK = "unfold_crispy"

CRISPY_ALLOWED_TEMPLATE_PACKS = ["unfold_crispy"]
#  -*- Zona horaria  -*-
TIME_ZONE = "America/Mexico_City"

# -*- Password Reset Token -*-
# El paquete lee el tiempo en horas, por lo que para 10 minutos usamos 10 / 60
DJANGO_REST_MULTITOKENAUTH_RESET_TOKEN_EXPIRY_TIME = 10 / 60

#  -*- Para producción  -*-
EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
EMAIL_HOST = "smtp.gmail.com"  # o tu proveedor (SendGrid, Mailgun, etc.)
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = "victorioescobarjoseangel@gmail.com"
EMAIL_HOST_PASSWORD = "nurd zznf xxwd mqyc"

TIME_ZONE = "America/Mexico_City"

# Esto le dice a Django que sí use las zonas horarias
USE_TZ = True
# -*- Apps & Middleware -*-

DJANGO_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
]

THIRD_APPS = [
    "unfold",
    "unfold.contrib.filters",
    "auditlog",
    "crispy_forms",
    "simple_history",
    "corsheaders",
    "django_filters",
    "rest_framework",
    "rest_framework_simplejwt",
    "drf_spectacular",
    "django_rest_passwordreset",
]

LOCAL_APPS = [
    "apps.api.users",
    "apps.api.roster",
    "apps.base",
    "apps.api.monitoring",
    "apps.api.audittrail",
]


INSTALLED_APPS = THIRD_APPS + DJANGO_APPS + LOCAL_APPS

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",  # Debe ir lo más arriba posible
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "simple_history.middleware.HistoryRequestMiddleware",
    "auditlog.middleware.AuditlogMiddleware",
]

# -*- CORS Settings (Permite peticiones de cualquier computadora/frontend) -*-
CORS_ALLOW_ALL_ORIGINS = True

# -*- Database -*-
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": config("DB_NAME"),
        "USER": config("DB_USER"),
        "PASSWORD": config("DB_PASSWORD"),
        "HOST": config("DB_HOST"),
        "PORT": config("DB_PORT", cast=int),
        "OPTIONS": {
            "options": "-c search_path=dbo",
        },
    }
}


# -*- Authentication & Users -*-
AUTH_USER_MODEL = "users.User"

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"
    },
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# -*- Templates -*-
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],  # <--- CORREGIDO AQUÍ
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

# -*- Session Settings (Django Admin) -*-
# 1. Forzar a que la sesión expire en un tiempo específico, no cuando se cierre el navegador (opcional, pero recomendado)
SESSION_EXPIRE_AT_BROWSER_CLOSE = False

# 2. Configurar la duración de la cookie de sesión a 40 minutos (en segundos: 40 * 60)
SESSION_COOKIE_AGE = 40 * 60

# 3. Guardar (y por lo tanto, reiniciar el contador) de la sesión con cada petición.
# Si está en True: el usuario tendrá 40 minutos de inactividad antes de que lo saque.
# Si está en False: a los 40 minutos exactos de haber hecho login, lo sacará (igual que el token JWT).
SESSION_SAVE_EVERY_REQUEST = False

# -*- Token de el fornent para poder mantener la sesion durante 40mins  -*-
SIMPLE_JWT = {
    # El token de acceso dura 30 segundos (fuerza al frontend a intentar renovarlo rápido)
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=60),
    # La "llave maestra" muere al minuto exacto. Aquí es donde se cierra la sesión.
    "REFRESH_TOKEN_LIFETIME": timedelta(minutes=60),
    "ROTATE_REFRESH_TOKENS": False,
    "BLACKLIST_AFTER_ROTATION": False,
    "AUTH_HEADER_TYPES": ("Bearer",),
}

# -*- Internationalization (i18n) -*-
LANGUAGE_CODE = "es-mx"
USE_I18N = True

# -*- Static & Media Files -*-
STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STATICFILES_DIRS = [
    BASE_DIR / "static",
]

MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"  # <--- CORREGIDO AQUÍ (Consistente con pathlib)

# -*- Django Rest Framework & JWT -*-
# -*- Django Rest Framework & JWT -*-
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": ("rest_framework.permissions.AllowAny",),
    "DEFAULT_PAGINATION_CLASS": "apps.base.paginations.CustomPageNumberPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ],
    # 👇 AÑADE ESTA LÍNEA PARA ARREGLAR EL ERROR 👇
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
}

# -*- DRF Spectacular (API Documentation) -*-
SPECTACULAR_SETTINGS = {
    "TITLE": "Fluxus API",
    "DESCRIPTION": "Documentación de la API para Fluxus Admin",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "COMPONENT_SPLIT_REQUEST": True,
}

# -*- Unfold Admin Settings -*-
UNFOLD = {
    "SITE_TITLE": "Fluxus - Panel de Administración",
    "SITE_HEADER": "Fluxus",
    "SITE_SUBHEADER": "Panel de Control",
    # "SITE_DROPDOWN": [
    #     {
    #         "icon": "diamond",
    #         "title": _("Fluxus Cliente"),
    #         "link": "https://example.com",
    #     },
    #     # ...
    # ],
    "SITE_URL": "/",
    "SITE_SYMBOL": "speed",
    "SITE_ICON": {
        "light": lambda request: f"{settings.MEDIA_URL}logo/fluxus_logo_f.png",
        "dark": lambda request: f"{settings.MEDIA_URL}logo/fluxus_logo_f.png",
    },
    "SITE_LOGO": {
        "light": lambda request: f"{settings.MEDIA_URL}logo/fluxus_logo_f.png",
        "dark": lambda request: f"{settings.MEDIA_URL}logo/fluxus_logo_f.png",
    },
    "SITE_FAVICONS": [
        {
            "rel": "icon",
            "sizes": "32x32",
            "type": "image/png",
            "href": lambda request: f"{settings.MEDIA_URL}logo/fluxus_logo_f.png",
        },
    ],
    "SHOW_HISTORY": False,
    "SHOW_VIEW_ON_SITE": True,
    "COLORS": {
        "primary": {
            "50": "oklch(96.7% 0.013 259.63)",
            "100": "oklch(93.2% 0.03 258.91)",
            "200": "oklch(86.5% 0.065 258.11)",
            "300": "oklch(76.2% 0.119 257.26)",
            "400": "oklch(63.2% 0.187 256.41)",
            "500": "oklch(51.3% 0.229 255.5)",
            "600": "oklch(43.8% 0.231 254.9)",
            "700": "oklch(37.4% 0.218 253.95)",
            "800": "oklch(31.8% 0.199 252.88)",
            "900": "oklch(23.7% 0.169 251.21)",
            "950": "oklch(15.9% 0.133 249.25)",
        },
    },
    "LOGIN": {
        "redirect_after": lambda request: reverse_lazy("admin:index"),
    },
    "SIDEBAR": {
        "show_search": True,
        "command_search": True,
        "show_all_applications": True,
        "navigation": [
            {
                "title": _("Navegación"),
                "separator": False,
                "collapsible": False,
                "items": [
                    {
                        "title": _("Dashboard"),
                        "icon": "dashboard",
                        "link": reverse_lazy("admin:index"),
                    },
                ],
            },
            # -*- Configuración del menú de Catálogos Base -*-
            {
                "title": _("Catalogos Base"),
                "separator": True,
                "collapsible": True,
                "items": [
                    {
                        "title": _("Estatus"),
                        # -*- Íconos recomendados: checklist, list_alt, category, toggle_on -*-
                        "icon": "checklist",
                        "link": reverse_lazy("admin:base_status_changelist"),
                    },
                ],
            },
            # -*- Configuración del menú de Herramientas -*-
            {
                "title": _("Herramientas"),
                "separator": True,
                "collapsible": True,
                "items": [
                    {
                        "title": _("Temperatura y Humedad"),
                        # -*- Íconos recomendados: sensors, device_thermostat, weather_mix -*-
                        "icon": "sensors",
                        "link": reverse_lazy(
                            "admin:monitoring_temperaturehumidity_changelist"
                        ),
                    },
                ],
            },
            {
                "title": _("Administración"),
                "separator": True,
                "collapsible": True,
                "items": [
                    {
                        "title": _("Usuarios"),
                        "icon": "group",
                        "link": reverse_lazy("admin:users_user_changelist"),
                    },
                    {
                        "title": _("Roles"),
                        "icon": "manage_accounts",
                        "link": reverse_lazy("admin:users_role_changelist"),
                    },
                    {
                        "title": _("Permisos"),
                        "icon": "vpn_key",
                        "link": reverse_lazy("admin:users_permission_changelist"),
                    },
                ],
            },
            # Submódulo: Ubicaciones
            {
                "title": _("Direcciones"),
                "icon": "place",  # Representa ubicación general
                "collapsible": True,
                "separator": True,
                "items": [
                    {
                        "title": _("País"),
                        "icon": "public",
                        "link": reverse_lazy("admin:base_country_changelist"),
                    },
                    {
                        "title": _("Estado"),
                        "icon": "map",
                        "link": reverse_lazy("admin:base_state_changelist"),
                    },
                    {
                        "title": _("Municipio"),
                        "icon": "location_city",
                        "link": reverse_lazy("admin:base_city_changelist"),
                    },
                ],
            },
            # Submódulo: Sistema y Registros
            {
                "title": _("Sistema"),
                "icon": "settings",
                "collapsible": True,
                "separator": True,
                "items": [
                    {
                        "title": _("Log de Auditoría"),
                        "icon": "manage_search",
                        "link": reverse_lazy("admin:auditlog_logentry_changelist"),
                    },
                    {
                        "title": _("Notificaciones"),
                        "icon": "notifications",
                        "link": reverse_lazy("admin:users_notification_changelist"),
                    },
                    # {
                    #     "title": _("Historial Temp/Hum"),
                    #     "icon": "history",
                    #     "link": reverse_lazy(
                    #         "admin:monitoring_historicaltemperaturehumidity_changelist"
                    #     ),
                    # },
                ],
            },
            {
                "title": _("Planilla"),
                "icon": "description",  # Icono de documento/planilla
                "collapsible": True,
                "separator": True,
                "items": [
                    {
                        "title": _("Departamentos"),
                        "icon": "business",  # Edificio/Departamento
                        "link": reverse_lazy("admin:roster_department_changelist"),
                    },
                    {
                        "title": _("Puestos"),
                        "icon": "work",  # Maletín para posiciones/puestos
                        "link": reverse_lazy("admin:roster_position_changelist"),
                    },
                    {
                        "title": _("Empleados"),
                        "icon": "badge",  # Credencial de empleado
                        "link": reverse_lazy("admin:roster_employee_changelist"),
                    },
                ],
            },
        ],
    },
}
