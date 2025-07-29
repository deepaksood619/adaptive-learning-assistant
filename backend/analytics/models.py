from django.db import models
from users.models import User
from quizzes.models import Quiz, Question, Answer

class StudentQuizAttempt(models.Model):
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='quiz_attempts')
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE)
    score = models.IntegerField(default=0)
    completed_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.student.username} - {self.quiz.title} - {self.score}'

class QuestionAttempt(models.Model):
    quiz_attempt = models.ForeignKey(StudentQuizAttempt, on_delete=models.CASCADE, related_name='question_attempts')
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
    chosen_answer = models.ForeignKey(Answer, on_delete=models.SET_NULL, null=True, blank=True)
    is_correct = models.BooleanField(default=False)

    def __str__(self):
        return f'{self.quiz_attempt.student.username} - {self.question.text[:20]} - {self.is_correct}'