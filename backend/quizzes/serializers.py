from rest_framework import serializers
from .models import Quiz, Question, Answer

class AnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = '__all__'

class QuestionSerializer(serializers.ModelSerializer):
    answers = AnswerSerializer(many=True, required=False)

    class Meta:
        model = Question
        fields = '__all__'

    def create(self, validated_data):
        answers_data = validated_data.pop('answers', [])
        question = Question.objects.create(**validated_data)
        for answer_data in answers_data:
            Answer.objects.create(question=question, **answer_data)
        return question

    def update(self, instance, validated_data):
        answers_data = validated_data.pop('answers', [])
        instance.text = validated_data.get('text', instance.text)
        instance.question_type = validated_data.get('question_type', instance.question_type)
        instance.difficulty = validated_data.get('difficulty', instance.difficulty)
        instance.learning_objective = validated_data.get('learning_objective', instance.learning_objective)
        instance.save()

        # Update or create answers
        for answer_data in answers_data:
            if 'id' in answer_data:
                answer = Answer.objects.get(id=answer_data['id'], question=instance)
                for key, value in answer_data.items():
                    setattr(answer, key, value)
                answer.save()
            else:
                Answer.objects.create(question=instance, **answer_data)
        return instance

class QuizSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = '__all__'
