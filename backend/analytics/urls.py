from django.urls import path
from .views import StudentQuizAttemptListCreateView, StudentQuizAttemptDetailView, RecordQuizAttemptView, QuizAnalyticsView, StudentPerformanceView

urlpatterns = [
    path('attempts/', StudentQuizAttemptListCreateView.as_view(), name='quiz-attempt-list-create'),
    path('attempts/<int:pk>/', StudentQuizAttemptDetailView.as_view(), name='quiz-attempt-detail'),
    path('record-attempt/', RecordQuizAttemptView.as_view(), name='record-quiz-attempt'),
    path('quiz-analytics/<int:quiz_id>/', QuizAnalyticsView.as_view(), name='quiz-analytics'),
    path('student-performance/<int:student_id>/', StudentPerformanceView.as_view(), name='student-performance'),
]
