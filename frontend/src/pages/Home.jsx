import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { movieService } from '../services/movieService';
import {
  Box, Container, Typography, Grid, Card, CardMedia, CardContent,
  Chip, Rating, Button, Skeleton, TextField, InputAdornment
} from '@mui/material';
import { Search, PlayArrow, Star, AccessTime, Language } from '@mui/icons-material';

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    movieService.getAll().then(res => {
      setMovies(res.data.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <Box>
      {/* Hero Section */}
      <Box sx={{
        minHeight: '70vh',
        background: 'linear-gradient(135deg, #0A0E27 0%, #1C2145 40%, #2D1B69 70%, #0A0E27 100%)',
        display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden',
      }}>
        {/* Animated background orbs */}
        <Box sx={{
          position: 'absolute', width: 400, height: 400, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(108,99,255,0.15) 0%, transparent 70%)',
          top: -100, right: -100, animation: 'pulse 4s ease-in-out infinite',
        }} />
        <Box sx={{
          position: 'absolute', width: 300, height: 300, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,101,132,0.1) 0%, transparent 70%)',
          bottom: -50, left: -50, animation: 'pulse 5s ease-in-out infinite 1s',
        }} />

        <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Box className="animate-fadeInUp">
                <Chip label="🎬 India's #1 Movie Booking Platform" sx={{
                  mb: 3, bgcolor: 'rgba(108,99,255,0.15)', color: '#8B83FF',
                  fontSize: '0.9rem', fontWeight: 600, px: 1,
                }} />
                <Typography variant="h2" sx={{
                  fontWeight: 900, mb: 2, lineHeight: 1.1,
                  background: 'linear-gradient(135deg, #FFFFFF 0%, #B4B6C4 100%)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                  Book Your Movie<br />
                  <Box component="span" sx={{
                    background: 'linear-gradient(135deg, #6C63FF 0%, #FF6584 100%)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  }}>Tickets Instantly</Box>
                </Typography>
                <Typography variant="h6" sx={{ color: '#B4B6C4', mb: 4, maxWidth: 500, fontWeight: 400 }}>
                  Browse the latest blockbusters, select your favorite theater, choose the perfect seats, and enjoy the cinema experience.
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button component={Link} to="/movies" variant="contained" size="large" sx={{
                    px: 4, py: 1.5, fontSize: '1.1rem',
                    background: 'linear-gradient(135deg, #6C63FF 0%, #FF6584 100%)',
                    '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 25px rgba(108,99,255,0.4)' },
                  }}>
                    <PlayArrow sx={{ mr: 1 }} /> Browse Movies
                  </Button>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Now Showing */}
      <Container maxWidth="xl" sx={{ py: 8 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
              🎬 Now Showing
            </Typography>
            <Typography variant="body1" color="text.secondary">Catch the latest movies in theaters near you</Typography>
          </Box>
          <Button component={Link} to="/movies" sx={{ color: '#6C63FF' }}>View All →</Button>
        </Box>

        <Grid container spacing={3}>
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Grid item xs={6} sm={4} md={3} lg={2} key={i}>
                <Skeleton variant="rounded" height={320} sx={{ bgcolor: '#1C2145' }} />
              </Grid>
            ))
          ) : (
            movies.slice(0, 6).map((movie, index) => (
              <Grid item xs={6} sm={4} md={3} lg={2} key={movie.id}>
                <Card component={Link} to={`/movies/${movie.id}`} sx={{
                  cursor: 'pointer', height: '100%', textDecoration: 'none',
                  animation: `fadeInUp 0.6s ease-out ${index * 0.1}s forwards`,
                  opacity: 0, position: 'relative', overflow: 'hidden',
                  '&:hover .movie-overlay': { opacity: 1 },
                  '&:hover img': { transform: 'scale(1.1)' },
                }}>
                  <Box sx={{ position: 'relative', overflow: 'hidden' }}>
                    <CardMedia component="img" height="280"
                      image={movie.posterUrl || 'https://via.placeholder.com/300x450/1C2145/6C63FF?text=' + movie.title}
                      alt={movie.title}
                      sx={{ transition: 'transform 0.5s ease' }}
                    />
                    <Box className="movie-overlay" sx={{
                      position: 'absolute', inset: 0,
                      background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 60%)',
                      display: 'flex', alignItems: 'flex-end', p: 2,
                      opacity: 0, transition: 'opacity 0.3s',
                    }}>
                      <Button variant="contained" size="small" fullWidth sx={{
                        background: 'linear-gradient(135deg, #6C63FF, #FF6584)',
                      }}>Book Now</Button>
                    </Box>
                    {movie.rating > 0 && (
                      <Chip icon={<Star sx={{ color: '#FFD700 !important', fontSize: 16 }} />}
                        label={movie.rating} size="small"
                        sx={{
                          position: 'absolute', top: 8, right: 8,
                          bgcolor: 'rgba(0,0,0,0.7)', color: '#FFD700',
                          fontWeight: 700, backdropFilter: 'blur(10px)',
                        }}
                      />
                    )}
                  </Box>
                  <CardContent sx={{ p: 1.5 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2, mb: 0.5 }} noWrap>
                      {movie.title}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      <Chip label={movie.genre} size="small" sx={{ fontSize: 10, height: 20, bgcolor: 'rgba(108,99,255,0.15)', color: '#8B83FF' }} />
                      <Chip icon={<Language sx={{ fontSize: '12px !important' }} />} label={movie.language} size="small" sx={{ fontSize: 10, height: 20 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      </Container>

      {/* Features Section */}
      <Box sx={{ py: 8, background: 'rgba(21, 25, 55, 0.5)' }}>
        <Container maxWidth="lg">
          <Typography variant="h4" sx={{ textAlign: 'center', fontWeight: 800, mb: 6 }}>
            Why <Box component="span" sx={{ color: '#6C63FF' }}>BookMyMovies</Box>?
          </Typography>
          <Grid container spacing={4}>
            {[
              { icon: '🎬', title: 'Latest Movies', desc: 'Browse the newest blockbusters and indie films across all languages' },
              { icon: '💺', title: 'Choose Your Seat', desc: 'Interactive seat map with VIP, Premium, and Regular options' },
              { icon: '🔒', title: 'Secure Payment', desc: 'Razorpay powered payments with instant confirmation' },
              { icon: '📱', title: 'Responsive Design', desc: 'Book from any device - mobile, tablet, or desktop' },
            ].map((f, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <Box sx={{
                  textAlign: 'center', p: 3,
                  background: 'rgba(28,33,69,0.5)', borderRadius: 3,
                  border: '1px solid rgba(108,99,255,0.1)',
                  transition: 'all 0.3s', '&:hover': { transform: 'translateY(-8px)', borderColor: 'rgba(108,99,255,0.3)' },
                }}>
                  <Typography variant="h2" sx={{ mb: 2 }}>{f.icon}</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{f.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{f.desc}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
