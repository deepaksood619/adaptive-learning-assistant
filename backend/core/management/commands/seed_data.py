import random
from django.core.management.base import BaseCommand
from django.contrib.auth.hashers import make_password
from faker import Faker

from users.models import User
from lessons.models import Lesson
from quizzes.models import Quiz, Question, Answer
from adaptive_learning.models import StudentLearningProfile, Recommendation
from analytics.models import StudentQuizAttempt, QuestionAttempt
from communication.models import Message, Notification

class Command(BaseCommand):
    help = 'Seeds the database with fake data for all models.'

    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding database with fake data...')
        fake = Faker()

        # Clear existing data (optional, for fresh seeding)
        # self.clear_data()

        # 1. Create Users
        self.stdout.write('Creating Users...')
        users = []
        for _ in range(10):
            user = User.objects.create(
                username=fake.user_name(),
                email=fake.email(),
                password=make_password('password123'), # Hashed password
                first_name=fake.first_name(),
                last_name=fake.last_name(),
                role=random.choice([User.Role.STUDENT, User.Role.TUTOR, User.Role.PARENT, User.Role.ADMIN])
            )
            users.append(user)
        self.stdout.write(f'Created {len(users)} users.')

        students = [u for u in users if u.role == User.Role.STUDENT]
        tutors = [u for u in users if u.role == User.Role.TUTOR]
        admins = [u for u in users if u.role == User.Role.ADMIN]

        # 2. Create Lessons
        self.stdout.write('Creating Lessons...')
        lessons = []
        for _ in range(20):
            lesson = Lesson.objects.create(
                title=fake.sentence(nb_words=5),
                description=fake.paragraph(nb_sentences=3),
                subject=fake.word(ext_word_list=['Math', 'Science', 'History', 'English', 'Programming']),
                grade_level=random.choice(['Kindergarten', '1st Grade', '5th Grade', '10th Grade', 'College']),
                duration=random.randint(30, 120),
                learning_objectives=fake.paragraph(nb_sentences=2),
                tags=fake.words(nb=3, unique=True),
                created_by=random.choice(tutors + admins if tutors + admins else users) # Ensure created_by exists
            )
            lessons.append(lesson)
        self.stdout.write(f'Created {len(lessons)} lessons.')

        # 3. Create Quizzes, Questions, and Answers
        self.stdout.write('Creating Quizzes, Questions, and Answers...')
        quizzes = []
        questions = []
        answers = []
        for lesson in lessons:
            quiz = Quiz.objects.create(
                title=f'Quiz: {lesson.title}',
                description=f'Test your knowledge on {lesson.title}',
                lesson=lesson
            )
            quizzes.append(quiz)

            for _ in range(random.randint(5, 10)): # 5-10 questions per quiz
                question = Question.objects.create(
                    quiz=quiz,
                    text=fake.sentence(nb_words=10) + '?',
                    question_type=random.choice([q[0] for q in Question.QUESTION_TYPE_CHOICES]),
                    difficulty=random.choice([d[0] for d in Question.DIFFICULTY_CHOICES]),
                    learning_objective=fake.sentence(nb_words=7)
                )
                questions.append(question)

                correct_answer_text = fake.sentence(nb_words=4)
                Answer.objects.create(question=question, text=correct_answer_text, is_correct=True)
                answers.append(Answer)

                for _ in range(3): # 3 incorrect answers
                    Answer.objects.create(question=question, text=fake.sentence(nb_words=4), is_correct=False)
                    answers.append(Answer)
        self.stdout.write(f'Created {len(quizzes)} quizzes, {len(questions)} questions, and many answers.')

        # 4. Create StudentLearningProfiles
        self.stdout.write('Creating StudentLearningProfiles...')
        for student in students:
            StudentLearningProfile.objects.create(
                student=student,
                last_activity=fake.date_time_this_year()
            )
        self.stdout.write(f'Created {len(students)} student learning profiles.')

        # 5. Create Recommendations
        self.stdout.write('Creating Recommendations...')
        for student in students:
            for _ in range(random.randint(1, 3)): # 1-3 recommendations per student
                if random.random() > 0.5 and lessons:
                    Recommendation.objects.create(
                        student=student,
                        lesson=random.choice(lessons),
                        reason=fake.sentence()
                    )
                elif quizzes:
                    Recommendation.objects.create(
                        student=student,
                        quiz=random.choice(quizzes),
                        reason=fake.sentence()
                    )
        self.stdout.write('Created recommendations.')

        # 6. Create StudentQuizAttempts and QuestionAttempts
        self.stdout.write('Creating StudentQuizAttempts and QuestionAttempts...')
        for student in students:
            for _ in range(random.randint(1, 5)): # 1-5 quiz attempts per student
                if quizzes:
                    quiz = random.choice(quizzes)
                    score = random.randint(0, 100)
                    attempt = StudentQuizAttempt.objects.create(
                        student=student,
                        quiz=quiz,
                        score=score,
                        completed_at=fake.date_time_this_year()
                    )
                    for question in quiz.questions.all():
                        chosen_answer = random.choice(question.answers.all())
                        is_correct = chosen_answer.is_correct
                        QuestionAttempt.objects.create(
                            quiz_attempt=attempt,
                            question=question,
                            chosen_answer=chosen_answer,
                            is_correct=is_correct
                        )
        self.stdout.write('Created student quiz attempts and question attempts.')

        # 7. Create Messages
        self.stdout.write('Creating Messages...')
        for _ in range(20):
            sender = random.choice(users)
            receiver = random.choice([u for u in users if u != sender]) # Ensure sender and receiver are different
            if receiver:
                Message.objects.create(
                    sender=sender,
                    receiver=receiver,
                    subject=fake.sentence(nb_words=6),
                    body=fake.paragraph(nb_sentences=2),
                    sent_at=fake.date_time_this_year(),
                    read_at=fake.date_time_this_year() if random.random() > 0.3 else None
                )
        self.stdout.write('Created messages.')

        # 8. Create Notifications
        self.stdout.write('Creating Notifications...')
        for user in users:
            for _ in range(random.randint(1, 5)): # 1-5 notifications per user
                Notification.objects.create(
                    recipient=user,
                    message=fake.sentence(nb_words=10),
                    created_at=fake.date_time_this_year(),
                    read=fake.boolean(),
                    notification_type=random.choice(['new_grade', 'session_reminder', 'new_message', 'system_alert'])
                )
        self.stdout.write('Created notifications.')

        self.stdout.write(self.style.SUCCESS('Database seeding complete!'))

    def clear_data(self):
        self.stdout.write('Clearing existing data...')
        Notification.objects.all().delete()
        Message.objects.all().delete()
        QuestionAttempt.objects.all().delete()
        StudentQuizAttempt.objects.all().delete()
        Recommendation.objects.all().delete()
        StudentLearningProfile.objects.all().delete()
        Answer.objects.all().delete()
        Question.objects.all().delete()
        Quiz.objects.all().delete()
        Lesson.objects.all().delete()
        User.objects.all().delete()
        self.stdout.write('Existing data cleared.')
