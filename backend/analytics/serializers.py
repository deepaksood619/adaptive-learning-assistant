from rest_framework import serializers
from .models import StudentQuizAttempt, QuestionAttempt

class QuestionAttemptSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuestionAttempt
        fields = '__all__'

class StudentQuizAttemptSerializer(serializers.ModelSerializer):
    question_attempts = QuestionAttemptSerializer(many=True, read_only=True)

    class Meta:
        model = StudentQuizAttempt
        fields = '__all__'
