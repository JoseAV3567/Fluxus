from django.apps import AppConfig


class UsersConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.api.users"
    label = "users"

    def ready(self):
        import apps.api.users.signals
