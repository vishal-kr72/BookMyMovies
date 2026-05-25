import React, { useState, useEffect } from 'react';
import { bookingService } from '../services/movieService';
import {
  Box, Container, Typography, Card, Chip, Button, CircularProgress, Grid, Alert
} from '@mui/material';
import { ConfirmationNumber, Movie, Schedule, EventSeat, Cancel } from '@mui/icons-material';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadBookings(); }, []);

  const loadBookings = () => {
    bookingService.getMyBookings().then(r => {
      setBookings(r.data.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await bookingService.cancel(id);
      loadBookings();
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to cancel');
    }
  };

  const statusColor = (s) => s === 'CONFIRMED' ? 'success' : s === 'PENDING' ? 'warning' : 'error';

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 20 }}><CircularProgress /></Box>;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
        <ConfirmationNumber sx={{ mr: 1, verticalAlign: 'middle' }} /> My Bookings
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>Your booking history</Typography>

      {bookings.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 10 }}>
          <Typography variant="h6" color="text.secondary">No bookings yet</Typography>
          <Button href="/movies" variant="contained" sx={{ mt: 2, background: 'linear-gradient(135deg, #6C63FF, #FF6584)' }}>
            Browse Movies
          </Button>
        </Box>
      ) : bookings.map((b, i) => (
        <Card key={b.id} sx={{ mb: 2, p: 3, animation: `fadeInUp 0.5s ease-out ${i * 0.1}s forwards`, opacity: 0 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Movie sx={{ color: '#6C63FF' }} />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>{b.movieTitle}</Typography>
                <Chip label={b.status} color={statusColor(b.status)} size="small" />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                {b.theaterName} - {b.screenName} | {b.theaterCity}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Schedule sx={{ fontSize: 16, color: '#6B6F8D' }} />
                <Typography variant="body2" color="text.secondary">
                  {new Date(b.showTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <EventSeat sx={{ fontSize: 16, color: '#6B6F8D' }} />
                {b.seatNumbers?.map(s => <Chip key={s} label={s} size="small" sx={{ height: 20, fontSize: 11, bgcolor: 'rgba(108,99,255,0.15)', color: '#8B83FF' }} />)}
              </Box>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#6C63FF' }}>₹{b.totalAmount}</Typography>
              <Typography variant="caption" color="text.secondary">Booking #{b.id}</Typography>
              {b.status === 'PENDING' && (
                <Button size="small" color="error" onClick={() => handleCancel(b.id)} sx={{ display: 'block', mt: 1 }}>
                  <Cancel sx={{ fontSize: 16, mr: 0.5 }} /> Cancel
                </Button>
              )}
            </Box>
          </Box>
        </Card>
      ))}
    </Container>
  );
};

export default MyBookings;
