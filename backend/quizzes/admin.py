from django.contrib import admin
from .models import Quiz, Question, Answer

class QuizAdmin(admin.ModelAdmin):
    list_display = ('title', 'lesson', 'created_at',)
    list_filter = ('lesson', 'created_at',)
    search_fields = ('title', 'description', 'lesson__title',)

class QuestionAdmin(admin.ModelAdmin):
    list_display = ('quiz', 'text', 'question_type', 'difficulty',)
    list_filter = ('question_type', 'difficulty', 'quiz',)
    search_fields = ('text', 'quiz__title',)

class AnswerAdmin(admin.ModelAdmin):
    list_display = ('question', 'text', 'is_correct',)
    list_filter = ('is_correct',)
    search_fields = ('text', 'question__text',)

admin.site.register(Quiz, QuizAdmin)
admin.site.register(Question, QuestionAdmin)
admin.site.register(Answer, AnswerAdmin)
