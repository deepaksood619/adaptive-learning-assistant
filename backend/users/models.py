from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = "STUDENT", "Student"
        TUTOR = "TUTOR", "Tutor"
        PARENT = "PARENT", "Parent"
        ADMIN = "ADMIN", "Admin"

    base_role = Role.STUDENT

    role = models.CharField(max_length=50, choices=Role.choices)

    def save(self, *args, **kwargs):
        if not self.pk:
            self.role = self.base_role
        super().save(*args, **kwargs)