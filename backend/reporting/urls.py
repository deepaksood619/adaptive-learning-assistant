from django.urls import path
from .views import WeeklyProgressReportView, DetailedQuestionAnalysisReportView

urlpatterns = [
    path('weekly-progress/', WeeklyProgressReportView.as_view(), name='weekly-progress-report'),
    path('question-analysis/', DetailedQuestionAnalysisReportView.as_view(), name='question-analysis-report'),
]
