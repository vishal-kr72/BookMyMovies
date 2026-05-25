import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Box, Container, Typography, TextField, Button, Card, Alert, InputAdornment, IconButton
} from '@mui/material';
import { Email, Lock, Visibility, VisibilityOff, Movie } from '@mui/icons-material';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const data = await login(form);
      navigate(data.role === 'ROLE_ADMIN' ? '/admin' : '/');
    } catch (e) {
      setError(e.response?.data?.message || 'Invalid email or password');
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '80vh', display: 'flex', alignItems: 'center',
      background: 'linear-gradient(135deg, #0A0E27 0%, #1C2145 50%, #2D1B69 100%)',
    }}>
      <Container maxWidth="xs">
        <Box className="animate-fadeInUp">
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Movie sx={{ fontSize: 48, color: '#6C63FF', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 800 }}>Welcome Back</Typography>
            <Typography color="text.secondary">Login to BookMyMovies</Typography>
          </Box>

          <Card sx={{ p: 4 }}>
            <form onSubmit={handleSubmit}>
              <TextField fullWidth label="Email" type="email" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} sx={{ mb: 2 }}
                InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: '#6B6F8D' }} /></InputAdornment> }}
              />
              <TextField fullWidth label="Password" type={showPass ? 'text' : 'password'} value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} sx={{ mb: 3 }}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#6B6F8D' }} /></InputAdornment>,
                  endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPass(!showPass)} size="small">{showPass ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>,
                }}
              />
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
              <Button type="submit" variant="contained" fullWidth size="large" disabled={loading}
                sx={{ py: 1.5, fontSize: '1rem', background: 'linear-gradient(135deg, #6C63FF, #FF6584)' }}>
                {loading ? 'Logging in...' : 'Login'}
              </Button>
            </form>

            <Typography variant="body2" sx={{ textAlign: 'center', mt: 3, color: '#B4B6C4' }}>
              Don't have an account? <Link to="/register" style={{ color: '#6C63FF', fontWeight: 600 }}>Register</Link>
            </Typography>

            <Box sx={{ mt: 2, p: 2, bgcolor: 'rgba(108,99,255,0.05)', borderRadius: 2, fontSize: 12, color: '#6B6F8D' }}>
              <strong>Demo Credentials:</strong><br />
              Admin: admin@bookmymovies.com / admin123<br />
              User: vishal@gmail.com / user123
            </Box>
          </Card>
        </Box>
      </Container>
    </Box>
  );
};

export default Login;
