import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TextField, Button, Container, Typography, Box, FormControl, InputLabel, Select, MenuItem, Checkbox, FormControlLabel, IconButton, SelectChangeEvent } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

interface Answer {
  id?: number;
  text: string;
  is_correct: boolean;
}

interface Question {
  id?: number;
  quiz: number;
  text: string;
  question_type: string;
  difficulty: string;
  learning_objective: string;
  answers?: Answer[];
}

const QuestionForm: React.FC = () => {
  const { quizId, questionId } = useParams<{ quizId: string; questionId?: string }>();
  const navigate = useNavigate();
  const [question, setQuestion] = useState<Question>({
    quiz: Number(quizId),
    text: '',
    question_type: 'MC',
    difficulty: 'Medium',
    learning_objective: '',
    answers: [],
  });

  useEffect(() => {
    if (questionId) {
      const fetchQuestion = async () => {
        try {
          const response = await fetch(`http://localhost:8000/api/quizzes/questions/${questionId}/`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
            },
          });
          if (response.ok) {
            const data = await response.json();
            setQuestion(data);
          } else {
            console.error('Failed to fetch question:', response.statusText);
          }
        } catch (error) {
          console.error('Error fetching question:', error);
        }
      };
      fetchQuestion();
    }
  }, [questionId]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setQuestion((prevQuestion) => ({
      ...prevQuestion,
      [name as string]: value,
    }));
  };

  const handleSelectChange = (e: SelectChangeEvent) => {
    const { name, value } = e.target;
    setQuestion((prevQuestion) => ({
      ...prevQuestion,
      [name as string]: value,
    }));
  };

  const handleAnswerChange = (index: number, field: keyof Answer, value: string | boolean) => {
    const newAnswers = [...(question.answers || [])];
    (newAnswers[index] as any)[field] = value;
    setQuestion((prevQuestion) => ({
      ...prevQuestion,
      answers: newAnswers,
    }));
  };

  const addAnswer = () => {
    setQuestion((prevQuestion) => ({
      ...prevQuestion,
      answers: [...(prevQuestion.answers || []), { text: '', is_correct: false }],
    }));
  };

  const removeAnswer = (index: number) => {
    const newAnswers = [...(question.answers || [])];
    newAnswers.splice(index, 1);
    setQuestion((prevQuestion) => ({
      ...prevQuestion,
      answers: newAnswers,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const method = questionId ? 'PUT' : 'POST';
    const url = questionId ? `http://localhost:8000/api/quizzes/questions/${questionId}/` : 'http://localhost:8000/api/quizzes/questions/';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify(question),
      });

      if (response.ok) {
        navigate(`/quizzes/view/${quizId}`);
      } else {
        console.error('Failed to save question:', response.statusText);
      }
    } catch (error) {
      console.error('Error saving question:', error);
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h5">
          {questionId ? 'Edit Question' : 'Create New Question'}
        </Typography>
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="text"
            label="Question Text"
            name="text"
            multiline
            rows={3}
            value={question.text}
            onChange={handleTextChange}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel id="question-type-label">Question Type</InputLabel>
            <Select
              labelId="question-type-label"
              id="question_type"
              name="question_type"
              value={question.question_type}
              label="Question Type"
              onChange={handleSelectChange}
            >
              <MenuItem value="MC">Multiple Choice</MenuItem>
              <MenuItem value="TF">True/False</MenuItem>
              <MenuItem value="SA">Short Answer</MenuItem>
              <MenuItem value="CS">Code Snippet</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth margin="normal">
            <InputLabel id="difficulty-label">Difficulty</InputLabel>
            <Select
              labelId="difficulty-label"
              id="difficulty"
              name="difficulty"
              value={question.difficulty}
              label="Difficulty"
              onChange={handleSelectChange}
            >
              <MenuItem value="Easy">Easy</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="Hard">Hard</MenuItem>
            </Select>
          </FormControl>
          <TextField
            margin="normal"
            fullWidth
            id="learning_objective"
            label="Learning Objective"
            name="learning_objective"
            value={question.learning_objective}
            onChange={handleTextChange}
          />

          <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>Answers</Typography>
          {(question.answers || []).map((answer, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <TextField
                label={`Answer ${index + 1}`}
                value={answer.text}
                onChange={(e) => handleAnswerChange(index, 'text', e.target.value)}
                fullWidth
                sx={{ mr: 2 }}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={answer.is_correct}
                    onChange={(e) => handleAnswerChange(index, 'is_correct', e.target.checked)}
                  />
                }
                label="Correct"
              />
              <IconButton onClick={() => removeAnswer(index)} color="error">
                <RemoveIcon />
              </IconButton>
            </Box>
          ))}
          <Button startIcon={<AddIcon />} onClick={addAnswer} variant="outlined" sx={{ mt: 1 }}>
            Add Answer
          </Button>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            {questionId ? 'Update Question' : 'Create Question'}
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default QuestionForm;