from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import QuizListCreateView, QuizRetrieveUpdateDestroyView, QuestionListCreateView, QuestionRetrieveUpdateDestroyView, AnswerListCreateView, AnswerRetrieveUpdateDestroyView

router = DefaultRouter()
# router.register(r'quizzes', QuizViewSet) # Example if using ViewSets

urlpatterns = [
    path('quizzes/', QuizListCreateView.as_view(), name='quiz-list-create'),
    path('quizzes/<int:pk>/', QuizRetrieveUpdateDestroyView.as_view(), name='quiz-retrieve-update-destroy'),
    path('questions/', QuestionListCreateView.as_view(), name='question-list-create'),
    path('questions/<int:pk>/', QuestionRetrieveUpdateDestroyView.as_view(), name='question-retrieve-update-destroy'),
    path('answers/', AnswerListCreateView.as_view(), name='answer-list-create'),
    path('answers/<int:pk>/', AnswerRetrieveUpdateDestroyView.as_view(), name='answer-retrieve-update-destroy'),
]
