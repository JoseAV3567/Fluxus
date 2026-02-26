def user_profile_path(instance, filename):
    """Genera la ruta: profiles/<username>/<filename>"""
    return f"profiles/{instance.username}/{filename}"