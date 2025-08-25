import React from 'react';
import { Snackbar, Alert } from '@mui/material';
import type { AlertColor } from '@mui/material';

interface ToastProps {
  open: boolean;
  message: string;
  severity: AlertColor;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ open, message, severity, onClose }) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={4000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={{
        zIndex: 9999, // Ensure it appears above everything
      }}
    >
      <Alert
        onClose={onClose}
        severity={severity}
        variant="filled"
        sx={{
          width: '100%',
          minWidth: '300px',
          bgcolor: severity === 'success' ? '#4caf50' : '#f44336',
          color: '#fff',
          '& .MuiAlert-icon': {
            color: '#fff',
          },
          '& .MuiAlert-action': {
            color: '#fff',
          },
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          borderRadius: '8px',
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};
