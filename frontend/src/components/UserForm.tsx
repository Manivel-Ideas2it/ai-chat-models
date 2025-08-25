import React from 'react';
import { useForm } from 'react-hook-form';
import { TextField, Button, Box, Typography, CircularProgress } from '@mui/material';

interface UserFormProps {
  mode: 'login' | 'register';
  onSubmit: (data: { email: string; password: string }) => void;
  loading?: boolean;
  error?: string;
}

export const UserForm: React.FC<UserFormProps> = ({ mode, onSubmit, loading, error }) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<{ email: string; password: string; confirmPassword?: string }>();

  const password = watch('password');

  return (
    <Box
      component="form"
      onSubmit={handleSubmit((data) => {
        if (mode === 'register') {
          // Only pass email and password to onSubmit
          onSubmit({ email: data.email, password: data.password });
        } else {
          onSubmit(data as { email: string; password: string });
        }
      })}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        width: '100%',
      }}
      aria-label={mode === 'login' ? 'Login Form' : 'Register Form'}
    >
      <TextField
        label="Email"
        type="email"
        fullWidth
        variant="filled"
        InputProps={{
          style: { background: 'rgba(255,255,255,0.04)', color: '#fff', borderRadius: 8 },
          disableUnderline: true,
        }}
        InputLabelProps={{
          style: { color: 'rgba(255,255,255,0.7)' },
        }}
        {...register('email', { required: 'Email is required', pattern: { value: /.+@.+\..+/, message: 'Invalid email' } })}
        error={!!errors.email}
        helperText={errors.email?.message}
        autoComplete="email"
      />
      <TextField
        label="Password"
        type="password"
        fullWidth
        variant="filled"
        InputProps={{
          style: { background: 'rgba(255,255,255,0.04)', color: '#fff', borderRadius: 8 },
          disableUnderline: true,
        }}
        InputLabelProps={{
          style: { color: 'rgba(255,255,255,0.7)' },
        }}
        {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
        error={!!errors.password}
        helperText={errors.password?.message}
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
      />
      {mode === 'register' && (
        <TextField
          label="Confirm Password"
          type="password"
          fullWidth
          variant="filled"
          InputProps={{
            style: { background: 'rgba(255,255,255,0.04)', color: '#fff', borderRadius: 8 },
            disableUnderline: true,
          }}
          InputLabelProps={{
            style: { color: 'rgba(255,255,255,0.7)' },
          }}
          {...register('confirmPassword', {
            required: 'Please confirm your password',
            validate: value => value === password || 'Passwords do not match',
          })}
          error={!!errors.confirmPassword}
          helperText={errors.confirmPassword?.message}
          autoComplete="new-password"
        />
      )}
      {error && (
        <Typography color="error" variant="body2" role="alert">
          {error}
        </Typography>
      )}
      <Button
        type="submit"
        variant="contained"
        color="primary"
        disabled={loading}
        aria-busy={loading}
        sx={{ fontWeight: 600, borderRadius: 2, py: 1.2, mt: 1 }}
      >
        {loading ? <CircularProgress size={24} /> : mode === 'login' ? 'Login' : 'Register'}
      </Button>
    </Box>
  );
};
