import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Typography, Box, Button, List, ListItem, ListItemText, IconButton, Paper } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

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

const QuizDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [quiz, setQuiz] = useState<Quiz | null>(null);

  const fetchQuizDetail = useCallback(async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/quizzes/quizzes/${id}/`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setQuiz(data);
      } else {
        console.error('Failed to fetch quiz details:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching quiz details:', error);
    }
  }, [id]);

  useEffect(() => {
    fetchQuizDetail();
  }, [fetchQuizDetail]);

  const handleDeleteQuestion = async (questionId: number) => {
    try {
      const response = await fetch(`http://localhost:8000/api/quizzes/questions/${questionId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        fetchQuizDetail(); // Refresh quiz details after deleting a question
      } else {
        console.error('Failed to delete question:', response.statusText);
      }
    } catch (error) {
      console.error('Error deleting question:', error);
    }
  };

  if (!quiz) {
    return <Typography>Loading quiz...</Typography>;
  }

  return (
    <Container>
      <Box sx={{ mt: 4, mb: 2 }}>
        <Typography variant="h4" component="h1">{quiz.title}</Typography>
        <Typography variant="body1" color="textSecondary">{quiz.description}</Typography>
        <Button variant="contained" color="primary" component={Link} to={`/quizzes/edit/${quiz.id}`} sx={{ mt: 2, mr: 2 }}>
          Edit Quiz
        </Button>
        <Button variant="contained" color="secondary" component={Link} to={`/quizzes/${quiz.id}/questions/new`} sx={{ mt: 2 }}>
          Add New Question
        </Button>
      </Box>

      <Typography variant="h5" component="h2" sx={{ mt: 4, mb: 2 }}>Questions</Typography>
      <List>
        {quiz.questions.length === 0 ? (
          <Typography>No questions yet. Add some!</Typography>
        ) : (
          quiz.questions.map((question) => (
            <Paper key={question.id} sx={{ mb: 2, p: 2 }}>
              <ListItem>
                <ListItemText
                  primary={question.text}
                  secondary={
                    <>
                      <Typography component="span" variant="body2" color="textPrimary">
                        Type: {question.question_type} - Difficulty: {question.difficulty}
                      </Typography>
                      {question.learning_objective && (
                        <>{" — "}<Typography component="span" variant="body2" color="textSecondary">Objective: {question.learning_objective}</Typography></>
                      )}
                    </>
                  }
                />
                <IconButton edge="end" aria-label="edit" component={Link} to={`/quizzes/${quiz.id}/questions/edit/${question.id}`}>
                  <EditIcon />
                </IconButton>
                <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteQuestion(question.id)}>
                  <DeleteIcon />
                </IconButton>
              </ListItem>
              <List component="div" disablePadding sx={{ pl: 4 }}>
                {question.answers.map((answer) => (
                  <ListItem key={answer.id}>
                    <ListItemText primary={answer.text} sx={{ color: answer.is_correct ? 'green' : 'inherit' }} />
                  </ListItem>
                ))}
              </List>
            </Paper>
          ))
        )}
      </List>
    </Container>
  );
};

export default QuizDetail;
