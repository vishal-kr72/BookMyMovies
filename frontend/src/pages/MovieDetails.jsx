import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { movieService, showService, reviewService } from '../services/movieService';
import { useAuth } from '../context/AuthContext';
import {
  Box, Container, Typography, Grid, Chip, Button, Card, CardContent,
  Rating, TextField, Divider, Avatar, Skeleton, Alert
} from '@mui/material';
import { Star, AccessTime, Language, CalendarMonth, Theaters, Schedule } from '@mui/icons-material';

const MovieDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 0, comment: '' });
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    Promise.all([
      movieService.getById(id),
      showService.getByMovie(id),
      reviewService.getByMovie(id),
    ]).then(([m, s, r]) => {
      setMovie(m.data.data);
      setShows(s.data.data || []);
      setReviews(r.data.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const handleReview = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      await reviewService.add({ movieId: Number(id), rating: reviewForm.rating, comment: reviewForm.comment });
      setReviewMsg('Review submitted!');
      setReviewForm({ rating: 0, comment: '' });
      const r = await reviewService.getByMovie(id);
      setReviews(r.data.data || []);
    } catch (e) {
      setReviewMsg(e.response?.data?.message || 'Failed to submit review');
    }
  };

  // Group shows by theater
  const showsByTheater = shows.reduce((acc, show) => {
    const key = `${show.theaterName} - ${show.theaterCity}`;
    if (!acc[key]) acc[key] = { theaterId: show.theaterId, shows: [] };
    acc[key].shows.push(show);
    return acc;
  }, {});

  if (loading) return <Container sx={{ py: 4 }}><Skeleton variant="rounded" height={400} sx={{ bgcolor: '#1C2145' }} /></Container>;
  if (!movie) return <Container sx={{ py: 4 }}><Typography>Movie not found</Typography></Container>;

  return (
    <Box>
      {/* Movie Banner */}
      <Box sx={{
        py: 6, background: 'linear-gradient(135deg, #0A0E27 0%, #2D1B69 100%)',
        borderBottom: '1px solid rgba(108,99,255,0.15)',
      }}>
        <Container maxWidth="xl">
          <Grid container spacing={4} className="animate-fadeInUp">
            <Grid item xs={12} md={3}>
              <Box sx={{ borderRadius: 3, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
                <img src={movie.posterUrl || `https://via.placeholder.com/300x450/1C2145/6C63FF?text=${movie.title}`}
                  alt={movie.title} style={{ width: '100%', display: 'block' }} />
              </Box>
            </Grid>
            <Grid item xs={12} md={9}>
              <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>{movie.title}</Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Chip label={movie.genre} sx={{ bgcolor: 'rgba(108,99,255,0.2)', color: '#8B83FF' }} />
                <Chip icon={<Language />} label={movie.language} />
                <Chip icon={<AccessTime />} label={`${movie.durationMinutes} min`} />
                {movie.releaseDate && <Chip icon={<CalendarMonth />} label={movie.releaseDate} />}
              </Box>
              {movie.rating > 0 && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Star sx={{ color: '#FFD700' }} />
                  <Typography variant="h5" sx={{ fontWeight: 700, color: '#FFD700' }}>{movie.rating}/5</Typography>
                  <Typography color="text.secondary">({movie.totalReviews} reviews)</Typography>
                </Box>
              )}
              <Typography variant="body1" sx={{ color: '#B4B6C4', mb: 3, maxWidth: 600 }}>{movie.description}</Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Shows */}
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}><Theaters sx={{ mr: 1 }} /> Available Shows</Typography>
        {Object.keys(showsByTheater).length === 0 ? (
          <Alert severity="info" sx={{ mb: 4 }}>No shows available for this movie right now.</Alert>
        ) : (
          Object.entries(showsByTheater).map(([theaterName, { shows: theaterShows }]) => (
            <Card key={theaterName} sx={{ mb: 2, p: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{theaterName}</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {theaterShows.map(show => (
                  <Button key={show.id} variant="outlined" component={Link}
                    to={user ? `/shows/${show.id}/seats` : '/login'}
                    sx={{
                      borderColor: '#6C63FF', color: '#8B83FF', fontWeight: 600,
                      '&:hover': { bgcolor: 'rgba(108,99,255,0.15)', borderColor: '#8B83FF' },
                    }}>
                    <Schedule sx={{ mr: 0.5, fontSize: 16 }} />
                    {new Date(show.showTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    <Chip label={`₹${show.basePrice}`} size="small" sx={{ ml: 1, height: 20, fontSize: 11 }} />
                  </Button>
                ))}
              </Box>
            </Card>
          ))
        )}

        <Divider sx={{ my: 4, borderColor: 'rgba(255,255,255,0.05)' }} />

        {/* Reviews */}
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>⭐ Reviews</Typography>
        {user && (
          <Card sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Write a Review</Typography>
            <Rating value={reviewForm.rating} onChange={(_, v) => setReviewForm({ ...reviewForm, rating: v })}
              sx={{ mb: 2, '& .MuiRating-iconFilled': { color: '#FFD700' } }} />
            <TextField fullWidth multiline rows={2} placeholder="Share your thoughts..."
              value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })}
              sx={{ mb: 2 }} />
            <Button variant="contained" onClick={handleReview} disabled={!reviewForm.rating}>Submit Review</Button>
            {reviewMsg && <Alert severity="info" sx={{ mt: 2 }}>{reviewMsg}</Alert>}
          </Card>
        )}
        {reviews.map(r => (
          <Card key={r.id} sx={{ p: 2, mb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Avatar sx={{ width: 32, height: 32, bgcolor: '#6C63FF', fontSize: 14 }}>{r.userName?.charAt(0)}</Avatar>
              <Typography sx={{ fontWeight: 600 }}>{r.userName}</Typography>
              <Rating value={r.rating} size="small" readOnly sx={{ '& .MuiRating-iconFilled': { color: '#FFD700' } }} />
            </Box>
            {r.comment && <Typography variant="body2" color="text.secondary">{r.comment}</Typography>}
          </Card>
        ))}
      </Container>
    </Box>
  );
};

export default MovieDetails;
