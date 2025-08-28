import React, { useEffect, useState } from 'react';
import { Container, Typography, Box, Paper, Grid, Button } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

interface QuizAttempt {
  id: number;
  quiz: number;
  score: number;
  completed_at: string;
}

interface QuestionStat {
  question__text: string;
  correct_answers: number;
  total_attempts: number;
}

interface QuizAnalytics {
  quiz_title: string;
  total_attempts: number;
  average_score: number;
  question_stats: QuestionStat[];
}

const AnalyticsDashboard: React.FC = () => {
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [selectedQuizAnalytics, setSelectedQuizAnalytics] = useState<QuizAnalytics | null>(null);

  useEffect(() => {
    fetchQuizAttempts();
  }, []);

  const fetchQuizAttempts = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/analytics/attempts/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setQuizAttempts(data);
      } else {
        console.error('Failed to fetch quiz attempts:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching quiz attempts:', error);
    }
  };

  const fetchQuizAnalytics = async (quizId: number) => {
    try {
      const response = await fetch(`http://localhost:8000/api/analytics/quiz-analytics/${quizId}/`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setSelectedQuizAnalytics(data);
      } else {
        console.error('Failed to fetch quiz analytics:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching quiz analytics:', error);
    }
  };

  // Prepare data for charts
  const scoreOverTimeData = quizAttempts.map(attempt => ({
    date: new Date(attempt.completed_at).toLocaleDateString(),
    score: attempt.score,
  })).reverse(); // Show chronologically

  const questionPerformanceData = selectedQuizAnalytics?.question_stats.map(stat => ({
    name: stat.question__text.substring(0, 30) + '...',
    correct: stat.correct_answers,
    incorrect: stat.total_attempts - stat.correct_answers,
  }));

  return (
    <Container>
      <Box sx={{ mt: 4, mb: 2 }}>
        <Typography variant="h4" component="h1">Analytics Dashboard</Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>Score Over Time</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={scoreOverTimeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="score" stroke="#8884d8" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>Quiz Performance</Typography>
            {/* This section would ideally have a dropdown to select a quiz */}
            {/* For now, let's just show a placeholder or the first quiz's analytics if available */}
            {quizAttempts.length > 0 && (
              <Button onClick={() => fetchQuizAnalytics(quizAttempts[0].quiz)}>
                Load Analytics for First Quiz
              </Button>
            )}
            {selectedQuizAnalytics && (
              <Box>
                <Typography variant="subtitle1">{selectedQuizAnalytics.quiz_title}</Typography>
                <Typography variant="body2">Total Attempts: {selectedQuizAnalytics.total_attempts}</Typography>
                <Typography variant="body2">Average Score: {selectedQuizAnalytics.average_score?.toFixed(2)}</Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={questionPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="correct" fill="#82ca9d" name="Correct" />
                    <Bar dataKey="incorrect" fill="#ffc658" name="Incorrect" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default AnalyticsDashboard;
