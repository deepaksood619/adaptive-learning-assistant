import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import LessonsList from './components/LessonsList';
import LessonForm from './components/LessonForm';
import QuizzesList from './components/QuizzesList';
import QuizForm from './components/QuizForm';
import QuestionForm from './components/QuestionForm';
import QuizDetail from './components/QuizDetail';
import QuizAttemptForm from './components/QuizAttemptForm';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import RecommendationDisplay from './components/RecommendationDisplay';
import MessageList from './components/MessageList';
import NotificationList from './components/NotificationList';
import ReportGenerator from './components/ReportGenerator';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';

const Home: React.FC = () => {
  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Tutoring Platform
          </Typography>
          <Button color="inherit" component={Link} to="/lessons">
            Lessons
          </Button>
          <Button color="inherit" component={Link} to="/quizzes">
            Quizzes
          </Button>
          <Button color="inherit" component={Link} to="/analytics">
            Analytics
          </Button>
          <Button color="inherit" component={Link} to="/recommendations">
            Recommendations
          </Button>
          <Button color="inherit" component={Link} to="/messages">
            Messages
          </Button>
          <Button color="inherit" component={Link} to="/notifications">
            Notifications
          </Button>
          <Button color="inherit" component={Link} to="/reports">
            Reports
          </Button>
          <Button color="inherit" component={Link} to="/login">
            Login
          </Button>
          <Button color="inherit" component={Link} to="/register">
            Register
          </Button>
        </Toolbar>
      </AppBar>
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Welcome to the Tutoring Platform!
        </Typography>
        <Typography variant="body1">
          Please login or register to continue.
        </Typography>
      </Box>
    </Box>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/lessons" element={<LessonsList />} />
        <Route path="/lessons/new" element={<LessonForm />} />
        <Route path="/lessons/edit/:id" element={<LessonForm />} />
        <Route path="/quizzes" element={<QuizzesList />} />
        <Route path="/quizzes/new" element={<QuizForm />} />
        <Route path="/quizzes/edit/:id" element={<QuizForm />} />
        <Route path="/quizzes/view/:id" element={<QuizDetail />} />
        <Route path="/quizzes/:quizId/questions/new" element={<QuestionForm />} />
        <Route path="/quizzes/:quizId/questions/edit/:questionId" element={<QuestionForm />} />
        <Route path="/quizzes/:id/attempt" element={<QuizAttemptForm />} />
        <Route path="/analytics" element={<AnalyticsDashboard />} />
        <Route path="/recommendations" element={<RecommendationDisplay />} />
        <Route path="/messages" element={<MessageList />} />
        <Route path="/notifications" element={<NotificationList />} />
        <Route path="/reports" element={<ReportGenerator />} />
      </Routes>
    </Router>
  );
};

export default App;