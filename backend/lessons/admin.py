from django.contrib import admin
from .models import Lesson

class LessonAdmin(admin.ModelAdmin):
    list_display = ('title', 'subject', 'grade_level', 'duration', 'created_by', 'created_at',)
    list_filter = ('subject', 'grade_level', 'created_at',)
    search_fields = ('title', 'description', 'subject', 'tags', 'created_by__username',)

admin.site.register(Lesson, LessonAdmin)
