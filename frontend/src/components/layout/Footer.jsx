import React from 'react';
import { Box, Container, Typography, Link as MuiLink, Grid, IconButton } from '@mui/material';
import { Movie, GitHub, LinkedIn, Email } from '@mui/icons-material';

const Footer = () => (
  <Box sx={{
    mt: 'auto',
    py: 4,
    background: 'rgba(10, 14, 39, 0.95)',
    borderTop: '1px solid rgba(108, 99, 255, 0.15)',
  }}>
    <Container maxWidth="xl">
      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Movie sx={{ color: '#6C63FF' }} />
            <Typography variant="h6" sx={{ fontWeight: 800, background: 'linear-gradient(135deg, #6C63FF, #FF6584)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              BookMyMovies
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Your one-stop destination for booking movie tickets online. Browse movies, select shows, choose seats, and enjoy the cinema!
          </Typography>
        </Grid>
        <Grid item xs={12} md={4}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Quick Links</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <MuiLink href="/movies" sx={{ color: '#B4B6C4', '&:hover': { color: '#6C63FF' } }}>Movies</MuiLink>
            <MuiLink href="/my-bookings" sx={{ color: '#B4B6C4', '&:hover': { color: '#6C63FF' } }}>My Bookings</MuiLink>
            <MuiLink href="/login" sx={{ color: '#B4B6C4', '&:hover': { color: '#6C63FF' } }}>Login</MuiLink>
          </Box>
        </Grid>
        <Grid item xs={12} md={4}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Connect</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton sx={{ color: '#B4B6C4', '&:hover': { color: '#6C63FF' } }}><GitHub /></IconButton>
            <IconButton sx={{ color: '#B4B6C4', '&:hover': { color: '#6C63FF' } }}><LinkedIn /></IconButton>
            <IconButton sx={{ color: '#B4B6C4', '&:hover': { color: '#6C63FF' } }}><Email /></IconButton>
          </Box>
        </Grid>
      </Grid>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 4, pt: 2, borderTop: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
        © 2024 BookMyMovies. Built with ❤️ using Spring Boot & React.
      </Typography>
    </Container>
  </Box>
);

export default Footer;
