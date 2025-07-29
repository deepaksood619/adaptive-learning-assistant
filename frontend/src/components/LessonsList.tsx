import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Typography, Button, List, ListItem, ListItemText, ListItemSecondaryAction, IconButton, Box } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

interface Lesson {
  id: number;
  title: string;
  description: string;
  subject: string;
  grade_level: string;
  duration: number;
  learning_objectives: string;
  tags: string;
}

const LessonsList: React.FC = () => {
  const [lessons, setLessons] = useState<Lesson[]>([]);

  useEffect(() => {
    fetchLessons();
  }, []);

  const fetchLessons = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/lessons/lessons/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setLessons(data);
      } else {
        console.error('Failed to fetch lessons:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching lessons:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`http://localhost:8000/api/lessons/lessons/${id}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        fetchLessons(); // Refresh the list after deletion
      } else {
        console.error('Failed to delete lesson:', response.statusText);
      }
    } catch (error) {
      console.error('Error deleting lesson:', error);
    }
  };

  return (
    <Container>
      <Box sx={{ mt: 4, mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">Lessons</Typography>
        <Button variant="contained" color="primary" component={Link} to="/lessons/new">
          Create New Lesson
        </Button>
      </Box>
      <List>
        {lessons.map((lesson) => (
          <ListItem key={lesson.id} divider>
            <ListItemText
              primary={lesson.title}
              secondary={
                <>
                  <Typography component="span" variant="body2" color="textPrimary">
                    Subject: {lesson.subject} - Grade: {lesson.grade_level}
                  </Typography>
                  {" — "}
                  {lesson.description.substring(0, 100)}...
                </>
              }
            />
            <ListItemSecondaryAction>
              <IconButton edge="end" aria-label="edit" component={Link} to={`/lessons/edit/${lesson.id}`}>
                <EditIcon />
              </IconButton>
              <IconButton edge="end" aria-label="delete" onClick={() => handleDelete(lesson.id)}>
                <DeleteIcon />
              </IconButton>
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>
    </Container>
  );
};

export default LessonsList;
