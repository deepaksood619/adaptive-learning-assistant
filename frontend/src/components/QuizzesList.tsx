import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Typography, Button, List, ListItem, ListItemText, ListItemSecondaryAction, IconButton, Box } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

interface Quiz {
  id: number;
  title: string;
  description: string;
  lesson: number | null;
}

const QuizzesList: React.FC = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/quizzes/quizzes/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setQuizzes(data);
      } else {
        console.error('Failed to fetch quizzes:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`http://localhost:8000/api/quizzes/quizzes/${id}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        fetchQuizzes(); // Refresh the list after deletion
      } else {
        console.error('Failed to delete quiz:', response.statusText);
      }
    } catch (error) {
      console.error('Error deleting quiz:', error);
    }
  };

  return (
    <Container>
      <Box sx={{ mt: 4, mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">Quizzes</Typography>
        <Button variant="contained" color="primary" component={Link} to="/quizzes/new">
          Create New Quiz
        </Button>
      </Box>
      <List>
        {quizzes.map((quiz) => (
          <ListItem key={quiz.id} divider>
            <ListItemText
              primary={quiz.title}
              secondary={quiz.description}
            />
            <ListItemSecondaryAction>
              <IconButton edge="end" aria-label="edit" component={Link} to={`/quizzes/edit/${quiz.id}`}>
                <EditIcon />
              </IconButton>
              <IconButton edge="end" aria-label="delete" onClick={() => handleDelete(quiz.id)}>
                <DeleteIcon />
              </IconButton>
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>
    </Container>
  );
};

export default QuizzesList;
