import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { showService, bookingService } from '../services/movieService';
import {
  Box, Container, Typography, Button, Grid, Chip, Card, Alert, CircularProgress
} from '@mui/material';
import { EventSeat, Weekend, Star } from '@mui/icons-material';

const SeatSelection = () => {
  const { showId } = useParams();
  const navigate = useNavigate();
  const [layout, setLayout] = useState(null);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    showService.getSeatLayout(showId).then(r => {
      setLayout(r.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [showId]);

  const toggleSeat = (seat) => {
    if (seat.status !== 'AVAILABLE') return;
    setSelected(prev => prev.find(s => s.showSeatId === seat.showSeatId)
      ? prev.filter(s => s.showSeatId !== seat.showSeatId)
      : [...prev, seat]);
  };

  const totalPrice = selected.reduce((sum, s) => sum + Number(s.price), 0);

  const handleBooking = async () => {
    if (selected.length === 0) return;
    setBooking(true);
    setError('');
    try {
      const res = await bookingService.create({
        showId: Number(showId),
        showSeatIds: selected.map(s => s.showSeatId),
      });
      navigate(`/booking/${res.data.data.id}/payment`);
    } catch (e) {
      setError(e.response?.data?.message || 'Booking failed. Please try again.');
      setBooking(false);
    }
  };

  // Group seats by row
  const seatsByRow = {};
  if (layout) {
    layout.seats.forEach(seat => {
      const row = seat.seatNumber.charAt(0);
      if (!seatsByRow[row]) seatsByRow[row] = [];
      seatsByRow[row].push(seat);
    });
  }

  const getSeatColor = (seat) => {
    if (selected.find(s => s.showSeatId === seat.showSeatId)) return '#6C63FF';
    if (seat.status === 'BOOKED') return '#333';
    if (seat.status === 'LOCKED') return '#FF5252';
    if (seat.seatType === 'VIP') return 'rgba(255,215,0,0.2)';
    if (seat.seatType === 'PREMIUM') return 'rgba(108,99,255,0.15)';
    return 'rgba(76,175,80,0.15)';
  };

  const getSeatBorder = (seat) => {
    if (selected.find(s => s.showSeatId === seat.showSeatId)) return '2px solid #6C63FF';
    if (seat.status === 'BOOKED' || seat.status === 'LOCKED') return '2px solid transparent';
    if (seat.seatType === 'VIP') return '2px solid rgba(255,215,0,0.4)';
    if (seat.seatType === 'PREMIUM') return '2px solid rgba(108,99,255,0.3)';
    return '2px solid rgba(76,175,80,0.3)';
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 20 }}><CircularProgress /></Box>;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Select Your Seats</Typography>
      {layout && (
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          {layout.movieTitle} | {layout.theaterName} - {layout.screenName}
        </Typography>
      )}

      {/* Screen */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Box sx={{
          width: '80%', margin: '0 auto', height: 4,
          background: 'linear-gradient(90deg, transparent, #6C63FF, transparent)',
          borderRadius: 2, mb: 1,
        }} />
        <Typography variant="caption" color="text.secondary">SCREEN</Typography>
      </Box>

      {/* Seat Grid */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, mb: 4 }}>
        {Object.entries(seatsByRow).map(([row, seats]) => (
          <Box key={row} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography sx={{ width: 24, fontWeight: 600, color: '#6B6F8D', fontSize: 14 }}>{row}</Typography>
            {seats.map(seat => (
              <Box key={seat.showSeatId} onClick={() => toggleSeat(seat)}
                sx={{
                  width: 36, height: 36, borderRadius: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  bgcolor: getSeatColor(seat), border: getSeatBorder(seat),
                  cursor: seat.status === 'AVAILABLE' ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s', fontSize: 10, fontWeight: 600, color: '#fff',
                  opacity: seat.status === 'BOOKED' || seat.status === 'LOCKED' ? 0.3 : 1,
                  '&:hover': seat.status === 'AVAILABLE' ? { transform: 'scale(1.15)', boxShadow: '0 0 10px rgba(108,99,255,0.5)' } : {},
                }}>
                {seat.seatNumber.substring(1)}
              </Box>
            ))}
          </Box>
        ))}
      </Box>

      {/* Legend */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3, mb: 4, flexWrap: 'wrap' }}>
        {[
          { color: 'rgba(76,175,80,0.15)', border: 'rgba(76,175,80,0.3)', label: 'Regular ₹150' },
          { color: 'rgba(108,99,255,0.15)', border: 'rgba(108,99,255,0.3)', label: 'Premium ₹200' },
          { color: 'rgba(255,215,0,0.2)', border: 'rgba(255,215,0,0.4)', label: 'VIP ₹300' },
          { color: '#6C63FF', border: '#6C63FF', label: 'Selected' },
          { color: '#333', border: 'transparent', label: 'Booked' },
        ].map(l => (
          <Box key={l.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 20, height: 20, borderRadius: 0.5, bgcolor: l.color, border: `2px solid ${l.border}` }} />
            <Typography variant="caption" color="text.secondary">{l.label}</Typography>
          </Box>
        ))}
      </Box>

      {/* Booking Summary */}
      {selected.length > 0 && (
        <Card sx={{ p: 3, position: 'sticky', bottom: 20, background: 'rgba(28,33,69,0.95)', backdropFilter: 'blur(20px)' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                {selected.length} seat{selected.length > 1 ? 's' : ''} selected: {selected.map(s => s.seatNumber).join(', ')}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#6C63FF' }}>₹{totalPrice.toFixed(2)}</Typography>
            </Box>
            <Button variant="contained" size="large" onClick={handleBooking} disabled={booking}
              sx={{ px: 4, background: 'linear-gradient(135deg, #6C63FF, #FF6584)' }}>
              {booking ? <CircularProgress size={24} /> : 'Proceed to Pay'}
            </Button>
          </Box>
          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        </Card>
      )}
    </Container>
  );
};

export default SeatSelection;
