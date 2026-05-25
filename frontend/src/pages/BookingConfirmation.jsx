import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingService } from '../services/movieService';
import { Box, Container, Typography, Card, Button, Chip, Divider, CircularProgress } from '@mui/material';
import { CheckCircle, ConfirmationNumber, Movie, Schedule, EventSeat, Home } from '@mui/icons-material';

const BookingConfirmation = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingService.getById(bookingId).then(r => {
      setBooking(r.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [bookingId]);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 20 }}><CircularProgress /></Box>;

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Box sx={{ textAlign: 'center', mb: 4 }} className="animate-fadeInUp">
        <CheckCircle sx={{ fontSize: 80, color: '#4CAF50', mb: 2 }} />
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Booking Confirmed!</Typography>
        <Typography color="text.secondary">Your tickets have been booked successfully</Typography>
      </Box>

      <Card sx={{ p: 3, position: 'relative', overflow: 'visible' }}>
        <Box sx={{
          position: 'absolute', top: -16, left: '50%', transform: 'translateX(-50%)',
          bgcolor: '#6C63FF', color: '#fff', px: 3, py: 0.5, borderRadius: 2, fontWeight: 700,
        }}>
          <ConfirmationNumber sx={{ mr: 0.5, fontSize: 16, verticalAlign: 'middle' }} />
          Ticket #{booking?.id}
        </Box>

        <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Movie sx={{ color: '#6C63FF' }} />
              <Typography sx={{ fontWeight: 600 }}>{booking?.movieTitle}</Typography>
            </Box>
            <Chip label={booking?.status} color={booking?.status === 'CONFIRMED' ? 'success' : 'warning'} size="small" />
          </Box>

          <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)' }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography color="text.secondary">Theater</Typography>
            <Typography sx={{ fontWeight: 500 }}>{booking?.theaterName}, {booking?.theaterCity}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography color="text.secondary">Screen</Typography>
            <Typography sx={{ fontWeight: 500 }}>{booking?.screenName}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography color="text.secondary">Show Time</Typography>
            <Typography sx={{ fontWeight: 500 }}>
              {booking?.showTime && new Date(booking.showTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography color="text.secondary">Seats</Typography>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {booking?.seatNumbers?.map(s => (
                <Chip key={s} label={s} size="small" sx={{ bgcolor: 'rgba(108,99,255,0.2)', color: '#8B83FF', fontWeight: 600 }} />
              ))}
            </Box>
          </Box>

          <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)' }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Total Paid</Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#4CAF50' }}>₹{booking?.totalAmount}</Typography>
          </Box>
        </Box>
      </Card>

      <Box sx={{ display: 'flex', gap: 2, mt: 4, justifyContent: 'center' }}>
        <Button component={Link} to="/my-bookings" variant="outlined" sx={{ borderColor: '#6C63FF', color: '#6C63FF' }}>
          View All Bookings
        </Button>
        <Button component={Link} to="/" variant="contained" sx={{ background: 'linear-gradient(135deg, #6C63FF, #FF6584)' }}>
          <Home sx={{ mr: 0.5 }} /> Go Home
        </Button>
      </Box>
    </Container>
  );
};

export default BookingConfirmation;
