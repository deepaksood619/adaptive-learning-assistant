from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Count, Avg
from .models import StudentQuizAttempt, QuestionAttempt
from .serializers import StudentQuizAttemptSerializer, QuestionAttemptSerializer
from quizzes.models import Quiz, Question, Answer

class StudentQuizAttemptListCreateView(generics.ListCreateAPIView):
    queryset = StudentQuizAttempt.objects.all()
    serializer_class = StudentQuizAttemptSerializer

    def perform_create(self, serializer):
        serializer.save(student=self.request.user)

class StudentQuizAttemptDetailView(generics.RetrieveAPIView):
    queryset = StudentQuizAttempt.objects.all()
    serializer_class = StudentQuizAttemptSerializer

class RecordQuizAttemptView(APIView):
    def post(self, request, *args, **kwargs):
        quiz_id = request.data.get('quiz_id')
        answers_data = request.data.get('answers', [])

        try:
            quiz = Quiz.objects.get(id=quiz_id)
        except Quiz.DoesNotExist:
            return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)

        student = request.user
        score = 0
        question_attempts = []

        for qa_data in answers_data:
            question_id = qa_data.get('question_id')
            chosen_answer_id = qa_data.get('chosen_answer_id')

            try:
                question = Question.objects.get(id=question_id, quiz=quiz)
                chosen_answer = Answer.objects.get(id=chosen_answer_id, question=question)
            except (Question.DoesNotExist, Answer.DoesNotExist):
                return Response({'error': 'Invalid question or answer provided'}, status=status.HTTP_400_BAD_REQUEST)

            is_correct = chosen_answer.is_correct
            if is_correct:
                score += 1

            question_attempts.append(
                QuestionAttempt(
                    question=question,
                    chosen_answer=chosen_answer,
                    is_correct=is_correct
                )
            )
        
        student_quiz_attempt = StudentQuizAttempt.objects.create(
            student=student,
            quiz=quiz,
            score=score
        )
        QuestionAttempt.objects.bulk_create(question_attempts)

        return Response(StudentQuizAttemptSerializer(student_quiz_attempt).data, status=status.HTTP_201_CREATED)

class QuizAnalyticsView(APIView):
    def get(self, request, quiz_id, *args, **kwargs):
        try:
            quiz = Quiz.objects.get(id=quiz_id)
        except Quiz.DoesNotExist:
            return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)

        total_attempts = StudentQuizAttempt.objects.filter(quiz=quiz).count()
        average_score = StudentQuizAttempt.objects.filter(quiz=quiz).aggregate(Avg('score'))['score__avg']

        question_performance = QuestionAttempt.objects.filter(quiz_attempt__quiz=quiz)
        question_stats = question_performance.values('question__text', 'question__id')\
                                .annotate(correct_answers=Count('id', filter=models.Q(is_correct=True)),
                                          total_attempts=Count('id'))\
                                .order_by('question__id')

        return Response({
            'quiz_title': quiz.title,
            'total_attempts': total_attempts,
            'average_score': average_score,
            'question_stats': list(question_stats)
        }, status=status.HTTP_200_OK)

class StudentPerformanceView(APIView):
    def get(self, request, student_id, *args, **kwargs):
        try:
            student = User.objects.get(id=student_id)
        except User.DoesNotExist:
            return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)

        attempts = StudentQuizAttempt.objects.filter(student=student).order_by('-completed_at')
        serializer = StudentQuizAttemptSerializer(attempts, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)