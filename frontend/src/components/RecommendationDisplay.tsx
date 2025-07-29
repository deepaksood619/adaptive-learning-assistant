import React, { useEffect, useState } from 'react';
import { Container, Typography, Box, Button, Paper } from '@mui/material';
import { Link } from 'react-router-dom';

interface RecommendationData {
  id: number;
  lesson?: {
    id: number;
    title: string;
    description: string;
  };
  quiz?: {
    id: number;
    title: string;
    description: string;
  };
  reason: string;
}

const RecommendationDisplay: React.FC = () => {
  const [recommendation, setRecommendation] = useState<RecommendationData | null>(null);

  const fetchRecommendation = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/adaptive-learning/recommendation/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setRecommendation(data);
      } else {
        console.error('Failed to fetch recommendation:', response.statusText);
        setRecommendation(null);
      }
    } catch (error) {
      console.error('Error fetching recommendation:', error);
      setRecommendation(null);
    }
  };

  useEffect(() => {
    fetchRecommendation();
  }, []);

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h4" gutterBottom>
          Your Recommendations
        </Typography>
        <Button variant="contained" onClick={fetchRecommendation} sx={{ mb: 3 }}>
          Get New Recommendation
        </Button>

        {recommendation ? (
          <Paper elevation={3} sx={{ p: 3, width: '100%' }}>
            <Typography variant="h5" gutterBottom>
              {recommendation.lesson ? recommendation.lesson.title : recommendation.quiz?.title}
            </Typography>
            <Typography variant="body1" color="textSecondary" sx={{ mb: 2 }}>
              {recommendation.lesson ? recommendation.lesson.description : recommendation.quiz?.description}
            </Typography>
            <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
              Reason: {recommendation.reason}
            </Typography>
            {recommendation.lesson && (
              <Button variant="outlined" component={Link} to={`/lessons/edit/${recommendation.lesson.id}`} sx={{ mt: 2 }}>
                View Lesson
              </Button>
            )}
            {recommendation.quiz && (
              <Button variant="outlined" component={Link} to={`/quizzes/view/${recommendation.quiz.id}`} sx={{ mt: 2 }}>
                View Quiz
              </Button>
            )}
          </Paper>
        ) : (
          <Typography variant="body1">No recommendations available at the moment. Try again later!</Typography>
        )}
      </Box>
    </Container>
  );
};

export default RecommendationDisplay;
