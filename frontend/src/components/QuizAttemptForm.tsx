import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Typography, Button, Box, RadioGroup, FormControlLabel, Radio, FormControl, FormLabel, Paper } from '@mui/material';

interface Answer {
  id: number;
  text: string;
  is_correct: boolean;
}

interface Question {
  id: number;
  text: string;
  question_type: string;
  difficulty: string;
  learning_objective: string;
  answers: Answer[];
}

interface Quiz {
  id: number;
  title: string;
  description: string;
  lesson: number | null;
  questions: Question[];
}

const QuizAttemptForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<{[key: number]: number | null}>({});

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/quizzes/quizzes/${id}/`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setQuiz(data);
          const initialAnswers: {[key: number]: number | null} = {};
          data.questions.forEach((question: Question) => {
            initialAnswers[question.id] = null;
          });
          setSelectedAnswers(initialAnswers);
        } else {
          console.error('Failed to fetch quiz:', response.statusText);
        }
      } catch (error) {
        console.error('Error fetching quiz:', error);
      }
    };
    fetchQuiz();
  }, [id]);

  const handleAnswerChange = (questionId: number, answerId: number) => {
    setSelectedAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: answerId,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!quiz) return;

    const answersToSubmit = Object.keys(selectedAnswers).map((questionId) => ({
      question_id: Number(questionId),
      chosen_answer_id: selectedAnswers[Number(questionId)],
    }));

    try {
      const response = await fetch('http://localhost:8000/api/analytics/record-attempt/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({
          quiz_id: quiz.id,
          answers: answersToSubmit,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Quiz completed! Your score: ${data.score}`);
        navigate('/analytics'); // Redirect to analytics dashboard or similar
      } else {
        console.error('Failed to record attempt:', response.statusText);
        alert('Failed to submit quiz.');
      }
    } catch (error) {
      console.error('Error recording attempt:', error);
      alert('Network error or server is unreachable.');
    }
  };

  if (!quiz) {
    return <Typography>Loading quiz...</Typography>;
  }

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h4">{quiz.title}</Typography>
        <Typography variant="subtitle1" color="textSecondary">{quiz.description}</Typography>

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3, width: '100%' }}>
          {quiz.questions.map((question) => (
            <Paper key={question.id} sx={{ p: 3, mb: 3 }}>
              <FormControl component="fieldset" fullWidth>
                <FormLabel component="legend"><Typography variant="h6">{question.text}</Typography></FormLabel>
                <RadioGroup
                  name={`question-${question.id}`}
                  value={selectedAnswers[question.id] || ''}
                  onChange={(e) => handleAnswerChange(question.id, Number(e.target.value))}
                >
                  {question.answers.map((answer) => (
                    <FormControlLabel
                      key={answer.id}
                      value={answer.id}
                      control={<Radio />}
                      label={answer.text}
                    />
                  ))}
                </RadioGroup>
              </FormControl>
            </Paper>
          ))}
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            Submit Quiz
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default QuizAttemptForm;
