from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

# 1. Importaciones de Swagger (drf-spectacular)
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)

# 2. Importaciones de SimpleJWT
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    # --- RUTAS PRINCIPALES ---
    path("i18n/", include("django.conf.urls.i18n")),
    path("admin/", admin.site.urls),
    path(
        "v1/password_reset/",
        include("django_rest_passwordreset.urls", namespace="password_reset"),
    ),
    path(r"v1/", include("apps.api.users.routes")),
    path(r"v1/", include("apps.api.auth.routes")),
    path(r"v1/", include("apps.base.routes")),
    path(r"v1/", include("apps.api.monitoring.routes")),
    path(r"v1/", include("apps.api.roster.routes")),
    path(r"v1/", include("apps.api.audittrail.routes")),
    # Asegúrate de que la ruta coincida exactamente con lo que busca React
    # --- DOCUMENTACIÓN SWAGGER ---
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
    # --- AUTENTICACIÓN JWT ---
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]

# --- ARCHIVOS ESTÁTICOS Y MULTIMEDIA (Solo en desarrollo) ---
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
