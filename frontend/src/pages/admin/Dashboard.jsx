import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService, movieService, bookingService } from '../../services/movieService';
import {
  Box, Container, Typography, Grid, Card, CardContent, Button, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert, CircularProgress, IconButton
} from '@mui/material';
import { Dashboard, Movie, Theaters, ConfirmationNumber, People, TrendingUp,
  Add, Edit, Delete, Refresh } from '@mui/icons-material';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [movies, setMovies] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [movieDialog, setMovieDialog] = useState(false);
  const [movieForm, setMovieForm] = useState({ title: '', description: '', genre: '', language: '', durationMinutes: '', releaseDate: '', posterUrl: '' });
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [s, m, b] = await Promise.all([
        adminService.getDashboard(),
        movieService.getAll(),
        bookingService.getAll(),
      ]);
      setStats(s.data.data);
      setMovies(m.data.data || []);
      setBookings(b.data.data || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleSaveMovie = async () => {
    try {
      const data = { ...movieForm, durationMinutes: Number(movieForm.durationMinutes) };
      if (editId) {
        await movieService.update(editId, data);
        setMsg('Movie updated!');
      } else {
        await movieService.create(data);
        setMsg('Movie added!');
      }
      setMovieDialog(false);
      setEditId(null);
      setMovieForm({ title: '', description: '', genre: '', language: '', durationMinutes: '', releaseDate: '', posterUrl: '' });
      loadData();
    } catch (e) { setMsg(e.response?.data?.message || 'Failed'); }
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm('Delete this movie?')) return;
    try {
      await movieService.delete(id);
      setMsg('Movie deleted');
      loadData();
    } catch (e) { setMsg('Failed to delete'); }
  };

  const openEdit = (m) => {
    setEditId(m.id);
    setMovieForm({ title: m.title, description: m.description || '', genre: m.genre, language: m.language, durationMinutes: m.durationMinutes, releaseDate: m.releaseDate || '', posterUrl: m.posterUrl || '' });
    setMovieDialog(true);
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 20 }}><CircularProgress /></Box>;

  const statCards = [
    { icon: <People />, label: 'Total Users', value: stats?.totalUsers || 0, color: '#6C63FF' },
    { icon: <Movie />, label: 'Movies', value: stats?.totalMovies || 0, color: '#FF6584' },
    { icon: <Theaters />, label: 'Theaters', value: stats?.totalTheaters || 0, color: '#FFD700' },
    { icon: <ConfirmationNumber />, label: 'Total Bookings', value: stats?.totalBookings || 0, color: '#4CAF50' },
    { icon: <TrendingUp />, label: 'Revenue', value: `₹${stats?.totalRevenue?.toFixed(0) || 0}`, color: '#FF9800' },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}><Dashboard sx={{ mr: 1, verticalAlign: 'middle' }} /> Admin Dashboard</Typography>
          <Typography color="text.secondary">Manage your BookMyMovies platform</Typography>
        </Box>
        <Button onClick={loadData} startIcon={<Refresh />} sx={{ color: '#6C63FF' }}>Refresh</Button>
      </Box>

      {msg && <Alert severity="info" sx={{ mb: 2 }} onClose={() => setMsg('')}>{msg}</Alert>}

      {/* Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((s, i) => (
          <Grid item xs={6} md key={i}>
            <Card sx={{ p: 2, borderLeft: `4px solid ${s.color}` }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <Box sx={{ color: s.color }}>{s.icon}</Box>
                <Typography variant="caption" color="text.secondary">{s.label}</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: s.color }}>{s.value}</Typography>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Movies Management */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>🎬 Movies</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditId(null); setMovieForm({ title: '', description: '', genre: '', language: '', durationMinutes: '', releaseDate: '', posterUrl: '' }); setMovieDialog(true); }}
          sx={{ background: 'linear-gradient(135deg, #6C63FF, #FF6584)' }}>Add Movie</Button>
      </Box>

      <TableContainer component={Card} sx={{ mb: 4 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Title</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Genre</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Language</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Duration</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Rating</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {movies.map(m => (
              <TableRow key={m.id} hover>
                <TableCell sx={{ fontWeight: 600 }}>{m.title}</TableCell>
                <TableCell><Chip label={m.genre} size="small" sx={{ bgcolor: 'rgba(108,99,255,0.15)', color: '#8B83FF' }} /></TableCell>
                <TableCell>{m.language}</TableCell>
                <TableCell>{m.durationMinutes} min</TableCell>
                <TableCell>{m.rating > 0 ? `⭐ ${m.rating}` : '-'}</TableCell>
                <TableCell>
                  <IconButton size="small" onClick={() => openEdit(m)} sx={{ color: '#6C63FF' }}><Edit fontSize="small" /></IconButton>
                  <IconButton size="small" onClick={() => handleDeleteMovie(m.id)} sx={{ color: '#FF5252' }}><Delete fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Recent Bookings */}
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>📋 Recent Bookings</Typography>
      <TableContainer component={Card}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Movie</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Theater</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Seats</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Amount</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bookings.slice(0, 10).map(b => (
              <TableRow key={b.id} hover>
                <TableCell>#{b.id}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{b.movieTitle}</TableCell>
                <TableCell>{b.theaterName}</TableCell>
                <TableCell>{b.seatNumbers?.join(', ')}</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#4CAF50' }}>₹{b.totalAmount}</TableCell>
                <TableCell><Chip label={b.status} size="small" color={b.status === 'CONFIRMED' ? 'success' : b.status === 'PENDING' ? 'warning' : 'error'} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Movie Dialog */}
      <Dialog open={movieDialog} onClose={() => setMovieDialog(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { bgcolor: '#151937' } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>{editId ? 'Edit Movie' : 'Add New Movie'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField label="Title" value={movieForm.title} onChange={e => setMovieForm({ ...movieForm, title: e.target.value })} fullWidth />
            <TextField label="Description" value={movieForm.description} onChange={e => setMovieForm({ ...movieForm, description: e.target.value })} multiline rows={2} fullWidth />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField label="Genre" value={movieForm.genre} onChange={e => setMovieForm({ ...movieForm, genre: e.target.value })} fullWidth />
              <TextField label="Language" value={movieForm.language} onChange={e => setMovieForm({ ...movieForm, language: e.target.value })} fullWidth />
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField label="Duration (min)" type="number" value={movieForm.durationMinutes} onChange={e => setMovieForm({ ...movieForm, durationMinutes: e.target.value })} fullWidth />
              <TextField label="Release Date" type="date" value={movieForm.releaseDate} onChange={e => setMovieForm({ ...movieForm, releaseDate: e.target.value })} InputLabelProps={{ shrink: true }} fullWidth />
            </Box>
            <TextField label="Poster URL" value={movieForm.posterUrl} onChange={e => setMovieForm({ ...movieForm, posterUrl: e.target.value })} fullWidth />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMovieDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveMovie} sx={{ background: 'linear-gradient(135deg, #6C63FF, #FF6584)' }}>
            {editId ? 'Update' : 'Add'} Movie
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminDashboard;
