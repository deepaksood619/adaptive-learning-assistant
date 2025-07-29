import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, TextField, Button, List, ListItem, ListItemText, Paper } from '@mui/material';

interface Message {
  id: number;
  sender_username: string;
  receiver_username: string;
  subject: string;
  body: string;
  sent_at: string;
  read_at: string | null;
}

const MessageList: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState({
    receiver: '',
    subject: '',
    body: '',
  });

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/communication/messages/', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      } else {
        console.error('Failed to fetch messages:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleNewMessageChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewMessage((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // You'll need to get the receiver's ID from their username. This is a simplification.
      // In a real app, you'd have a user search or selection mechanism.
      // For now, let's assume the receiver ID is known or can be fetched.
      // This example will just send to a hardcoded user ID for demonstration.
      const receiverId = 1; // Replace with actual receiver ID

      const response = await fetch('http://localhost:8000/api/communication/messages/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({
          receiver: receiverId,
          subject: newMessage.subject,
          body: newMessage.body,
        }),
      });

      if (response.ok) {
        setNewMessage({ receiver: '', subject: '', body: '' });
        fetchMessages();
        alert('Message sent!');
      } else {
        console.error('Failed to send message:', response.statusText);
        alert('Failed to send message.');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Network error or server is unreachable.');
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h4" gutterBottom>
          Messages
        </Typography>

        <Paper elevation={3} sx={{ p: 3, mb: 4, width: '100%' }}>
          <Typography variant="h5" gutterBottom>Send New Message</Typography>
          <Box component="form" onSubmit={handleSendMessage} sx={{ mt: 1 }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="receiver"
              label="Receiver Username (for now, enter any text)"
              name="receiver"
              value={newMessage.receiver}
              onChange={handleNewMessageChange}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="subject"
              label="Subject"
              name="subject"
              value={newMessage.subject}
              onChange={handleNewMessageChange}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="body"
              label="Message Body"
              name="body"
              multiline
              rows={4}
              value={newMessage.body}
              onChange={handleNewMessageChange}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
            >
              Send Message
            </Button>
          </Box>
        </Paper>

        <Typography component="h2" variant="h5" gutterBottom>
          Your Messages
        </Typography>
        <List sx={{ width: '100%' }}>
          {messages.map((message) => (
            <Paper key={message.id} elevation={1} sx={{ mb: 2, p: 2 }}>
              <ListItem alignItems="flex-start">
                <ListItemText
                  primary={
                    <Typography
                      sx={{ display: 'inline' }}
                      component="span"
                      variant="body1"
                      color="text.primary"
                    >
                      From: {message.sender_username} To: {message.receiver_username} - {message.subject}
                    </Typography>
                  }
                  secondary={
                    <React.Fragment>
                      <Typography
                        sx={{ display: 'block' }}
                        component="span"
                        variant="body2"
                        color="text.secondary"
                      >
                        {new Date(message.sent_at).toLocaleString()}
                      </Typography>
                      {message.body}
                    </React.Fragment>
                  }
                />
              </ListItem>
            </Paper>
          ))}
        </List>
      </Box>
    </Container>
  );
};

export default MessageList;
