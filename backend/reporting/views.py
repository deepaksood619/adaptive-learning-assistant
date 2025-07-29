from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.http import HttpResponse
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib.colors import black
from django.db.models import Count, Avg
import csv

from users.models import User
from lessons.models import Lesson
from quizzes.models import Quiz
from analytics.models import StudentQuizAttempt, QuestionAttempt

class WeeklyProgressReportView(APIView):
    def get(self, request, *args, **kwargs):
        # Example: Generate a simple weekly progress report for a student
        student_id = request.query_params.get('student_id')
        if not student_id:
            return Response({'error': 'student_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            student = User.objects.get(id=student_id)
        except User.DoesNotExist:
            return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)

        attempts = StudentQuizAttempt.objects.filter(student=student).order_by('-completed_at')[:7] # Last 7 attempts

        response = HttpResponse(content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="weekly_progress_report_{student.username}.pdf"'

        p = canvas.Canvas(response, pagesize=letter)
        p.setFont('Helvetica-Bold', 16)
        p.drawString(inch, 10 * inch, f'Weekly Progress Report for {student.username}')

        p.setFont('Helvetica', 12)
        y_position = 9.5 * inch
        for attempt in attempts:
            y_position -= 0.3 * inch
            p.drawString(inch, y_position, f'Quiz: {attempt.quiz.title}, Score: {attempt.score}, Date: {attempt.completed_at.strftime("%Y-%m-%d")}')

        p.showPage()
        p.save()
        return response

class DetailedQuestionAnalysisReportView(APIView):
    def get(self, request, *args, **kwargs):
        quiz_id = request.query_params.get('quiz_id')
        if not quiz_id:
            return Response({'error': 'quiz_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            quiz = Quiz.objects.get(id=quiz_id)
        except Quiz.DoesNotExist:
            return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)

        question_stats = QuestionAttempt.objects.filter(quiz_attempt__quiz=quiz)\
                                .values('question__text', 'question__id')\
                                .annotate(correct_answers=Count('id', filter=models.Q(is_correct=True)),
                                          total_attempts=Count('id'))\
                                .order_by('question__id')

        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = f'attachment; filename="question_analysis_{quiz.title}.csv"'

        writer = csv.writer(response)
        writer.writerow(['Question Text', 'Correct Answers', 'Total Attempts', 'Success Rate'])

        for stat in question_stats:
            success_rate = (stat['correct_answers'] / stat['total_attempts']) * 100 if stat['total_attempts'] > 0 else 0
            writer.writerow([
                stat['question__text'],
                stat['correct_answers'],
                stat['total_attempts'],
                f'{success_rate:.2f}%'
            ])
        return response