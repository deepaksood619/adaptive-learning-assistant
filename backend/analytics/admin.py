from django.contrib import admin
from .models import StudentQuizAttempt, QuestionAttempt

class StudentQuizAttemptAdmin(admin.ModelAdmin):
    list_display = ('student', 'quiz', 'score', 'completed_at',)
    list_filter = ('quiz', 'completed_at',)
    search_fields = ('student__username', 'quiz__title',)

class QuestionAttemptAdmin(admin.ModelAdmin):
    list_display = ('quiz_attempt', 'question', 'chosen_answer', 'is_correct',)
    list_filter = ('is_correct',)
    search_fields = ('quiz_attempt__student__username', 'question__text',)

admin.site.register(StudentQuizAttempt, StudentQuizAttemptAdmin)
admin.site.register(QuestionAttempt, QuestionAttemptAdmin)
