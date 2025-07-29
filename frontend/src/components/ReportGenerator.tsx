import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Button, FormControl, InputLabel, Select, MenuItem, TextField } from '@mui/material';

interface User {
  id: number;
  username: string;
}

interface Quiz {
  id: number;
  title: string;
}

const ReportGenerator: React.FC = () => {
  const [reportType, setReportType] = useState('');
  const [studentId, setStudentId] = useState<string | number>('');
  const [quizId, setQuizId] = useState<string | number>('');
  const [users, setUsers] = useState<User[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);

  useEffect(() => {
    fetchUsers();
    fetchQuizzes();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/users/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      } else {
        console.error('Failed to fetch users:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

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

  const handleGenerateReport = async () => {
    let url = '';
    let filename = '';

    if (reportType === 'weekly_progress') {
      if (!studentId) {
        alert('Please select a student for the weekly progress report.');
        return;
      }
      url = `http://localhost:8000/api/reporting/weekly-progress/?student_id=${studentId}`;
      filename = `weekly_progress_report_student_${studentId}.pdf`;
    } else if (reportType === 'question_analysis') {
      if (!quizId) {
        alert('Please select a quiz for the question analysis report.');
        return;
      }
      url = `http://localhost:8000/api/reporting/question-analysis/?quiz_id=${quizId}`;
      filename = `question_analysis_quiz_${quizId}.csv`;
    } else {
      alert('Please select a report type.');
      return;
    }

    try {
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(downloadUrl);
      } else {
        const errorData = await response.json();
        console.error('Failed to generate report:', errorData);
        alert(`Failed to generate report: ${errorData.error || response.statusText}`);
      }
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Network error or server is unreachable.');
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h4" gutterBottom>
          Report Generator
        </Typography>

        <FormControl fullWidth margin="normal">
          <InputLabel id="report-type-label">Report Type</InputLabel>
          <Select
            labelId="report-type-label"
            id="report-type"
            value={reportType}
            label="Report Type"
            onChange={(e) => setReportType(e.target.value as string)}
          >
            <MenuItem value=""><em>Select a report type</em></MenuItem>
            <MenuItem value="weekly_progress">Weekly Progress Report (PDF)</MenuItem>
            <MenuItem value="question_analysis">Detailed Question Analysis (CSV)</MenuItem>
          </Select>
        </FormControl>

        {reportType === 'weekly_progress' && (
          <FormControl fullWidth margin="normal">
            <InputLabel id="student-select-label">Select Student</InputLabel>
            <Select
              labelId="student-select-label"
              id="student-select"
              value={studentId}
              label="Select Student"
              onChange={(e) => setStudentId(e.target.value as number)}
            >
              <MenuItem value=""><em>None</em></MenuItem>
              {users.map((user) => (
                <MenuItem key={user.id} value={user.id}>
                  {user.username}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {reportType === 'question_analysis' && (
          <FormControl fullWidth margin="normal">
            <InputLabel id="quiz-select-label">Select Quiz</InputLabel>
            <Select
              labelId="quiz-select-label"
              id="quiz-select"
              value={quizId}
              label="Select Quiz"
              onChange={(e) => setQuizId(e.target.value as number)}
            >
              <MenuItem value=""><em>None</em></MenuItem>
              {quizzes.map((quiz) => (
                <MenuItem key={quiz.id} value={quiz.id}>
                  {quiz.title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        <Button
          variant="contained"
          color="primary"
          onClick={handleGenerateReport}
          sx={{ mt: 3, mb: 2 }}
        >
          Generate Report
        </Button>
      </Box>
    </Container>
  );
};

export default ReportGenerator;
