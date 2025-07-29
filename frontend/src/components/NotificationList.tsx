import React, { useEffect, useState } from 'react';
import { Container, Typography, Box, List, ListItem, ListItemText, IconButton, Paper } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

interface Notification {
  id: number;
  recipient_username: string;
  message: string;
  created_at: string;
  read: boolean;
  notification_type: string | null;
}

const NotificationList: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/communication/notifications/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
      } else {
        console.error('Failed to fetch notifications:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const markAsRead = async (id: number) => {
    try {
      const response = await fetch(`http://localhost:8000/api/communication/notifications/${id}/mark-read/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        fetchNotifications(); // Refresh the list
      } else {
        console.error('Failed to mark as read:', response.statusText);
      }
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h4" gutterBottom>
          Your Notifications
        </Typography>
        <List sx={{ width: '100%' }}>
          {notifications.length === 0 ? (
            <Typography>No notifications to display.</Typography>
          ) : (
            notifications.map((notification) => (
              <Paper key={notification.id} elevation={1} sx={{ mb: 2, p: 2, backgroundColor: notification.read ? '#f0f0f0' : '#ffffff' }}>
                <ListItem alignItems="flex-start">
                  <ListItemText
                    primary={
                      <Typography
                        sx={{ display: 'inline' }}
                        component="span"
                        variant="body1"
                        color="text.primary"
                      >
                        {notification.message}
                      </Typography>
                    }
                    secondary={
                      <Typography
                        sx={{ display: 'block' }}
                        component="span"
                        variant="body2"
                        color="text.secondary"
                      >
                        {new Date(notification.created_at).toLocaleString()} - Type: {notification.notification_type || 'General'}
                      </Typography>
                    }
                  />
                  {!notification.read && (
                    <IconButton edge="end" aria-label="mark as read" onClick={() => markAsRead(notification.id)}>
                      <CheckCircleOutlineIcon color="success" />
                    </IconButton>
                  )}
                </ListItem>
              </Paper>
            ))
          )}
        </List>
      </Box>
    </Container>
  );
};

export default NotificationList;
