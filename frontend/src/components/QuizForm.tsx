import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TextField, Button, Container, Typography, Box, MenuItem, Select, InputLabel, FormControl, SelectChangeEvent } from '@mui/material';

interface Quiz {
  id?: number;
  title: string;
  description: string;
  lesson: number | null;
}

interface Lesson {
  id: number;
  title: string;
}

const QuizForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz>({
    title: '',
    description: '',
    lesson: null,
  });
  const [lessons, setLessons] = useState<Lesson[]>([]);

  const fetchLessons = useCallback(async () => {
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
  }, []);

  const fetchQuiz = useCallback(async () => {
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
        console.error('Failed to fetch quiz:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching quiz:', error);
    }
  }, [id]);

  useEffect(() => {
    fetchLessons();
    if (id) {
      fetchQuiz();
    }
  }, [id, fetchLessons, fetchQuiz]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setQuiz((prevQuiz) => ({
      ...prevQuiz,
      [name as string]: value,
    }));
  };

  const handleSelectChange = (e: SelectChangeEvent<number>) => {
    const { name, value } = e.target;
    setQuiz((prevQuiz) => ({
      ...prevQuiz,
      [name as string]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const method = id ? 'PUT' : 'POST';
    const url = id ? `http://localhost:8000/api/quizzes/quizzes/${id}/` : 'http://localhost:8000/api/quizzes/quizzes/';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify(quiz),
      });

      if (response.ok) {
        navigate('/quizzes');
      } else {
        console.error('Failed to save quiz:', response.statusText);
      }
    } catch (error) {
      console.error('Error saving quiz:', error);
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h5">
          {id ? 'Edit Quiz' : 'Create New Quiz'}
        </Typography>
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="title"
            label="Title"
            name="title"
            value={quiz.title}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            fullWidth
            id="description"
            label="Description"
            name="description"
            multiline
            rows={4}
            value={quiz.description}
            onChange={handleChange}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel id="lesson-label">Lesson (Optional)</InputLabel>
            <Select
              labelId="lesson-label"
              id="lesson"
              name="lesson"
              value={quiz.lesson || ''}
              label="Lesson (Optional)"
              onChange={handleSelectChange}
            >
              <MenuItem value=""><em>None</em></MenuItem>
              {lessons.map((lesson) => (
                <MenuItem key={lesson.id} value={lesson.id}>
                  {lesson.title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            {id ? 'Update Quiz' : 'Create Quiz'}
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default QuizForm;
