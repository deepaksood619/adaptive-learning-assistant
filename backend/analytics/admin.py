from django.contrib import admin
from .models import StudentQuizAttempt, QuestionAttempt

admin.site.register(StudentQuizAttempt)
admin.site.register(QuestionAttempt)
