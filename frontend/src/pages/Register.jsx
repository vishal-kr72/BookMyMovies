import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Box, Container, Typography, TextField, Button, Card, Alert, InputAdornment, IconButton
} from '@mui/material';
import { Person, Email, Lock, Phone, Visibility, VisibilityOff, Movie } from '@mui/icons-material';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await register(form);
      navigate('/');
    } catch (e) {
      setError(e.response?.data?.message || 'Registration failed');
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
            <Typography variant="h4" sx={{ fontWeight: 800 }}>Create Account</Typography>
            <Typography color="text.secondary">Join BookMyMovies today</Typography>
          </Box>

          <Card sx={{ p: 4 }}>
            <form onSubmit={handleSubmit}>
              <TextField fullWidth label="Full Name" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} sx={{ mb: 2 }}
                InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: '#6B6F8D' }} /></InputAdornment> }}
              />
              <TextField fullWidth label="Email" type="email" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} sx={{ mb: 2 }}
                InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: '#6B6F8D' }} /></InputAdornment> }}
              />
              <TextField fullWidth label="Phone" value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })} sx={{ mb: 2 }}
                InputProps={{ startAdornment: <InputAdornment position="start"><Phone sx={{ color: '#6B6F8D' }} /></InputAdornment> }}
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
                {loading ? 'Creating Account...' : 'Register'}
              </Button>
            </form>
            <Typography variant="body2" sx={{ textAlign: 'center', mt: 3, color: '#B4B6C4' }}>
              Already have an account? <Link to="/login" style={{ color: '#6C63FF', fontWeight: 600 }}>Login</Link>
            </Typography>
          </Card>
        </Box>
      </Container>
    </Box>
  );
};

export default Register;
