from django.db import models
from users.models import User
from lessons.models import Lesson
from quizzes.models import Quiz

class StudentLearningProfile(models.Model):
    student = models.OneToOneField(User, on_delete=models.CASCADE, related_name='learning_profile')
    last_activity = models.DateTimeField(auto_now=True)
    # Add fields to track student's strengths, weaknesses, preferred learning styles, etc.
    # For simplicity, we'll start with just tracking last activity.

    def __str__(self):
        return f"{self.student.username}'s Learning Profile"

class Recommendation(models.Model):
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='recommendations')
    lesson = models.ForeignKey(Lesson, on_delete=models.SET_NULL, null=True, blank=True)
    quiz = models.ForeignKey(Quiz, on_delete=models.SET_NULL, null=True, blank=True)
    recommended_at = models.DateTimeField(auto_now_add=True)
    reason = models.TextField(blank=True, null=True)

    def __str__(self):
        if self.lesson:
            return f'Lesson: {self.lesson.title} for {self.student.username}'
        elif self.quiz:
            return f'Quiz: {self.quiz.title} for {self.student.username}'
        return f'Recommendation for {self.student.username}'