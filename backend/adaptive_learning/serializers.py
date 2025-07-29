from rest_framework import serializers
from .models import StudentLearningProfile, Recommendation
from lessons.serializers import LessonSerializer
from quizzes.serializers import QuizSerializer

class StudentLearningProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentLearningProfile
        fields = '__all__'

class RecommendationSerializer(serializers.ModelSerializer):
    lesson = LessonSerializer(read_only=True)
    quiz = QuizSerializer(read_only=True)

    class Meta:
        model = Recommendation
        fields = '__all__'
