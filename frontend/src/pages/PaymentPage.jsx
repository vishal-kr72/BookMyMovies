import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingService, paymentService } from '../services/movieService';
import {
  Box, Container, Typography, Card, Button, CircularProgress, Alert, Divider, Chip
} from '@mui/material';
import { Payment, CheckCircle, Schedule, EventSeat, Movie } from '@mui/icons-material';

const PaymentPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingService.getById(bookingId).then(r => {
      setBooking(r.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [bookingId]);

  const handlePayment = async () => {
    setPaying(true);
    setError('');
    try {
      // Create payment order
      const orderRes = await paymentService.createOrder(bookingId);
      const paymentData = orderRes.data.data;

      // For demo: auto-verify payment (in production, use Razorpay checkout)
      await paymentService.verify({
        bookingId: Number(bookingId),
        razorpayOrderId: paymentData.razorpayOrderId,
        razorpayPaymentId: 'pay_demo_' + Date.now(),
        razorpaySignature: 'sig_demo_' + Date.now(),
      });

      navigate(`/booking/${bookingId}/confirmation`);
    } catch (e) {
      setError(e.response?.data?.message || 'Payment failed');
      setPaying(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 20 }}><CircularProgress /></Box>;
  if (!booking) return <Container sx={{ py: 4 }}><Typography>Booking not found</Typography></Container>;

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 4, textAlign: 'center' }}>
        <Payment sx={{ mr: 1, verticalAlign: 'middle' }} /> Payment
      </Typography>

      <Card sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Booking Summary</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Movie sx={{ color: '#6C63FF', fontSize: 20 }} />
              <Typography color="text.secondary">Movie</Typography>
            </Box>
            <Typography sx={{ fontWeight: 600 }}>{booking.movieTitle}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography color="text.secondary">Theater</Typography>
            <Typography sx={{ fontWeight: 600 }}>{booking.theaterName}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography color="text.secondary">Screen</Typography>
            <Typography sx={{ fontWeight: 600 }}>{booking.screenName}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Schedule sx={{ color: '#6C63FF', fontSize: 20 }} />
              <Typography color="text.secondary">Show Time</Typography>
            </Box>
            <Typography sx={{ fontWeight: 600 }}>
              {new Date(booking.showTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <EventSeat sx={{ color: '#6C63FF', fontSize: 20 }} />
              <Typography color="text.secondary">Seats</Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {booking.seatNumbers?.map(s => <Chip key={s} label={s} size="small" sx={{ bgcolor: 'rgba(108,99,255,0.2)', color: '#8B83FF' }} />)}
            </Box>
          </Box>

          <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.1)' }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Total Amount</Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#6C63FF' }}>₹{booking.totalAmount}</Typography>
          </Box>
        </Box>
      </Card>

      <Card sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Payment Method</Typography>
        <Box sx={{
          p: 2, border: '2px solid #6C63FF', borderRadius: 2,
          bgcolor: 'rgba(108,99,255,0.1)', display: 'flex', alignItems: 'center', gap: 2,
        }}>
          <Box sx={{ width: 40, height: 40, borderRadius: 1, bgcolor: '#6C63FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Payment sx={{ color: '#fff' }} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 600 }}>Razorpay</Typography>
            <Typography variant="caption" color="text.secondary">Credit/Debit Card, UPI, Net Banking</Typography>
          </Box>
          <CheckCircle sx={{ ml: 'auto', color: '#4CAF50' }} />
        </Box>
      </Card>

      <Button variant="contained" fullWidth size="large" onClick={handlePayment} disabled={paying}
        sx={{
          py: 2, fontSize: '1.1rem', fontWeight: 700,
          background: 'linear-gradient(135deg, #6C63FF 0%, #FF6584 100%)',
          '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 25px rgba(108,99,255,0.4)' },
        }}>
        {paying ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : `Pay ₹${booking.totalAmount}`}
      </Button>

      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 2 }}>
        🔒 Your payment is secured by Razorpay encryption
      </Typography>
    </Container>
  );
};

export default PaymentPage;
