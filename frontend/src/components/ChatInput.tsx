import React, { useState } from 'react';
import { TextField, Button, IconButton, Paper } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import ImageIcon from '@mui/icons-material/Image';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

interface ChatInputProps {
  onSend?: (prompt: string) => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend }) => {
  const [prompt, setPrompt] = useState('');

  const handleSend = () => {
    if (prompt.trim()) {
      onSend?.(prompt);
      setPrompt('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Paper
      sx={{
        position: 'sticky',
        bottom: 0,
        left: 0,
        right: 0,
        p: 2,
        mt: 3,
        bgcolor: 'rgba(24,28,40,0.95)',
        borderRadius: 3,
        boxShadow: '0 -2px 16px 0 rgba(0,0,0,0.18)',
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        zIndex: 2,
      }}
      elevation={3}
    >
      <TextField
        fullWidth
        multiline
        minRows={1}
        maxRows={4}
        placeholder="Ask me anything..."
        value={prompt}
        onChange={e => setPrompt(e.target.value)}
        onKeyDown={handleKeyDown}
        variant="filled"
        InputProps={{
          style: { background: 'rgba(255,255,255,0.04)', color: '#fff', borderRadius: 8 },
          disableUnderline: true,
        }}
        InputLabelProps={{ style: { color: 'rgba(255,255,255,0.7)' } }}
      />
      <IconButton color="primary" sx={{ bgcolor: 'rgba(255,255,255,0.08)' }}>
        <ImageIcon />
      </IconButton>
      <IconButton color="primary" sx={{ bgcolor: 'rgba(255,255,255,0.08)' }}>
        <CloudUploadIcon />
      </IconButton>
      <Button
        variant="contained"
        color="primary"
        endIcon={<SendIcon />}
        sx={{ fontWeight: 600, borderRadius: 2, px: 3 }}
        onClick={handleSend}
        disabled={!prompt.trim()}
      >
        Send
      </Button>
    </Paper>
  );
};
