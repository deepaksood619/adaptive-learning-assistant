from django.db import models
from users.models import User

class Lesson(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField()
    subject = models.CharField(max_length=100)
    grade_level = models.CharField(max_length=50)
    duration = models.IntegerField(help_text="Duration in minutes")
    learning_objectives = models.TextField()
    tags = models.CharField(max_length=255, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title