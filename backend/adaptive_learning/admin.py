from django.contrib import admin
from .models import StudentLearningProfile, Recommendation

class StudentLearningProfileAdmin(admin.ModelAdmin):
    list_display = ('student', 'last_activity',)
    search_fields = ('student__username',)

class RecommendationAdmin(admin.ModelAdmin):
    list_display = ('student', 'lesson', 'quiz', 'recommended_at',)
    list_filter = ('recommended_at', 'lesson', 'quiz',)
    search_fields = ('student__username', 'lesson__title', 'quiz__title', 'reason',)

admin.site.register(StudentLearningProfile, StudentLearningProfileAdmin)
admin.site.register(Recommendation, RecommendationAdmin)