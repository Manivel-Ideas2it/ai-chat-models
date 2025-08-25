import React, { useState } from 'react';
import { Box, Typography, Link, Paper } from '@mui/material';
import { UserForm } from '../components/UserForm';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const navigate = useNavigate();

  const handleLogin = async (data: { email: string; password: string }) => {
    setLoading(true);
    setError(undefined);
    try {
      const response = await axios.post('/api/auth/login', data);
      localStorage.setItem('token', response.data.token);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        background: 'radial-gradient(circle at 50% 0%, #22304a 0%, #10131a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 5,
          maxWidth: 400,
          width: '100%',
          borderRadius: 6,
          background: 'rgba(24, 28, 40, 0.55)',
          backdropFilter: 'blur(16px)',
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          border: '1.5px solid rgba(255,255,255,0.12)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
        }}
      >
        <Typography variant="h4" fontWeight={600} color="#fff" mb={0.5}>
          Welcome back
        </Typography>
        <Typography variant="subtitle2" color="rgba(255,255,255,0.7)" mb={3}>
          Please enter your details to sign in.
        </Typography>
        <UserForm mode="login" onSubmit={handleLogin} loading={loading} error={error} />
        <Typography variant="body2" color="rgba(255,255,255,0.6)" mt={2}>
          Don’t have an account?{' '}
          <Link href="/register" color="#00ffe7" underline="hover">
            Create Account
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
};
