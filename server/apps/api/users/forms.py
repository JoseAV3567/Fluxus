# -*- apps/api/users/forms.py -*-
from django import forms
from django.contrib.admin.widgets import FilteredSelectMultiple
from django.core.exceptions import ValidationError
from apps.api.users.models import (
    User,
    Role,
    Permission,
)  # Asumiendo cambio a Permission
from django.contrib.auth.password_validation import validate_password


# -*- Formulario para la gestión de Roles y sus permisos asociados -*-
class RoleAdminForm(forms.ModelForm):
    # Coincide con el campo 'permissions' del modelo Role
    permissions = forms.ModelMultipleChoiceField(
        queryset=Permission.objects.all(),
        required=True,
        widget=FilteredSelectMultiple("Permisos", is_stacked=False),
        label="Permisos Asignados",
    )

    class Meta:
        model = Role
        fields = "__all__"

    def clean(self):
        cleaned_data = super().clean()
        # -*- Validación de integridad: el rol debe tener permisos -*-
        if not cleaned_data.get("permissions"):
            raise ValidationError("¡Error! Un Rol debe tener al menos un permiso.")
        return cleaned_data


# -*- Formulario de edición de usuario compatible con el tema Unfold -*-
class UserChangeForm(forms.ModelForm):
    # Clases de estilo para los inputs de Unfold
    UNFOLD_INPUT_CLASSES = "border border-base-200 bg-white font-medium min-w-20 placeholder-base-400 rounded-default shadow-xs text-font-default-light text-sm focus:outline-2 focus:-outline-offset-2 focus:outline-primary-600 group-[.errors]:border-red-600 focus:group-[.errors]:outline-red-600 dark:bg-base-900 dark:border-base-700 dark:text-font-default-dark dark:group-[.errors]:border-red-500 dark:focus:group-[.errors]:outline-red-500 dark:scheme-dark group-[.primary]:border-transparent disabled:!bg-base-50 dark:disabled:!bg-base-800 px-3 py-2 w-full max-w-2xl "

    new_password = forms.CharField(
        label="Nueva Contraseña",
        widget=forms.PasswordInput(
            attrs={
                "class": UNFOLD_INPUT_CLASSES,
                "placeholder": "Dejar en blanco para mantener la actual",
            }
        ),
        required=False,
    )

    confirm_password = forms.CharField(
        label="Confirmar Nueva Contraseña",
        widget=forms.PasswordInput(
            attrs={
                "class": UNFOLD_INPUT_CLASSES,
                "placeholder": "Repite la nueva contraseña",
            }
        ),
        required=False,
    )

    class Meta:
        model = User
        fields = "__all__"

    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get("new_password")
        confirm = cleaned_data.get("confirm_password")

        if password:
            # -*- Valida reglas de Django y coincidencia de campos -*-
            validate_password(password, self.instance)

            if password != confirm:
                raise ValidationError(
                    {"confirm_password": "Las contraseñas no coinciden."}
                )
        return cleaned_data

    def save(self, commit=True):
        user = super().save(commit=False)
        updated_password = self.cleaned_data.get("new_password")

        if updated_password:
            # -*- set_password ejecuta la lógica de historial del Mixin -*-
            user.set_password(updated_password)

        if commit:
            user.save()
            self.save_m2m()
        return user
