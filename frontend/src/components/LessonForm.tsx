import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TextField, Button, Container, Typography, Box, MenuItem, Select, InputLabel, FormControl } from '@mui/material';

interface Lesson {
  id?: number;
  title: string;
  description: string;
  subject: string;
  grade_level: string;
  duration: number;
  learning_objectives: string;
  tags: string;
}

const LessonForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState<Lesson>({
    title: '',
    description: '',
    subject: '',
    grade_level: '',
    duration: 0,
    learning_objectives: '',
    tags: '',
  });

  useEffect(() => {
    if (id) {
      // Fetch lesson data for editing
      const fetchLesson = async () => {
        try {
          const response = await fetch(`http://localhost:8000/api/lessons/lessons/${id}/`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            },
          });
          if (response.ok) {
            const data = await response.json();
            setLesson(data);
          } else {
            console.error('Failed to fetch lesson:', response.statusText);
          }
        } catch (error) {
          console.error('Error fetching lesson:', error);
        }
      };
      fetchLesson();
    }
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | { name?: string; value: unknown }>) => {
    const { name, value } = e.target;
    setLesson((prevLesson) => ({
      ...prevLesson,
      [name as string]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const method = id ? 'PUT' : 'POST';
    const url = id ? `http://localhost:8000/api/lessons/lessons/${id}/` : 'http://localhost:8000/api/lessons/lessons/';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify(lesson),
      });

      if (response.ok) {
        navigate('/lessons');
      } else {
        console.error('Failed to save lesson:', response.statusText);
      }
    } catch (error) {
      console.error('Error saving lesson:', error);
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h5">
          {id ? 'Edit Lesson' : 'Create New Lesson'}
        </Typography>
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="title"
            label="Title"
            name="title"
            value={lesson.title}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            id="description"
            label="Description"
            name="description"
            multiline
            rows={4}
            value={lesson.description}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            id="subject"
            label="Subject"
            name="subject"
            value={lesson.subject}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            id="grade_level"
            label="Grade Level"
            name="grade_level"
            value={lesson.grade_level}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            id="duration"
            label="Duration (minutes)"
            name="duration"
            type="number"
            value={lesson.duration}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            id="learning_objectives"
            label="Learning Objectives"
            name="learning_objectives"
            multiline
            rows={3}
            value={lesson.learning_objectives}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            fullWidth
            id="tags"
            label="Tags (comma-separated)"
            name="tags"
            value={lesson.tags}
            onChange={handleChange}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            {id ? 'Update Lesson' : 'Create Lesson'}
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default LessonForm;
