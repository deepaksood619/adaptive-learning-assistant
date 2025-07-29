from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import StudentLearningProfile, Recommendation
from .serializers import RecommendationSerializer
from lessons.models import Lesson
from quizzes.models import Quiz
from analytics.models import StudentQuizAttempt

class RecommendationView(APIView):
    def get(self, request, *args, **kwargs):
        student = request.user
        # For simplicity, let's recommend a random lesson or quiz for now.
        # In a real application, this would involve a more complex algorithm
        # based on student performance, learning profile, etc.

        # Get quizzes that the student has not attempted or performed poorly on
        attempted_quizzes = StudentQuizAttempt.objects.filter(student=student).values_list('quiz__id', flat=True)
        unattempted_quizzes = Quiz.objects.exclude(id__in=attempted_quizzes)

        if unattempted_quizzes.exists():
            recommended_quiz = unattempted_quizzes.order_by('?').first()
            recommendation = Recommendation.objects.create(student=student, quiz=recommended_quiz, reason="New quiz recommendation")
            return Response(RecommendationSerializer(recommendation).data, status=status.HTTP_200_OK)

        # If all quizzes attempted, recommend a random lesson
        lessons = Lesson.objects.all().order_by('?')
        if lessons.exists():
            recommended_lesson = lessons.first()
            recommendation = Recommendation.objects.create(student=student, lesson=recommended_lesson, reason="Random lesson recommendation")
            return Response(RecommendationSerializer(recommendation).data, status=status.HTTP_200_OK)

        return Response({'message': 'No new recommendations at this time.'}, status=status.HTTP_200_OK)