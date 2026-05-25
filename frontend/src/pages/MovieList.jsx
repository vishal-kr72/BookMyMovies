import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { movieService } from '../services/movieService';
import {
  Box, Container, Typography, Grid, Card, CardMedia, CardContent,
  Chip, TextField, InputAdornment, FormControl, Select, MenuItem, InputLabel, Skeleton
} from '@mui/material';
import { Search, Star, Language, AccessTime } from '@mui/icons-material';

const MovieList = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [language, setLanguage] = useState('');
  const [genres, setGenres] = useState([]);
  const [languages, setLanguages] = useState([]);

  useEffect(() => {
    loadMovies();
    movieService.getGenres().then(r => setGenres(r.data.data || [])).catch(() => {});
    movieService.getLanguages().then(r => setLanguages(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadMovies(), 300);
    return () => clearTimeout(timer);
  }, [search, genre, language]);

  const loadMovies = () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (genre) params.genre = genre;
    if (language) params.language = language;
    movieService.getAll(params).then(r => {
      setMovies(r.data.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>🎬 All Movies</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Discover and book tickets for the latest movies
      </Typography>

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
        <TextField placeholder="Search movies..." size="small" value={search} onChange={e => setSearch(e.target.value)}
          sx={{ minWidth: 280 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: '#6B6F8D' }} /></InputAdornment> }}
        />
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Genre</InputLabel>
          <Select value={genre} label="Genre" onChange={e => setGenre(e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {genres.map(g => <MenuItem key={g} value={g}>{g}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Language</InputLabel>
          <Select value={language} label="Language" onChange={e => setLanguage(e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {languages.map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={3}>
        {loading ? Array.from({ length: 8 }).map((_, i) => (
          <Grid item xs={6} sm={4} md={3} lg={2} key={i}>
            <Skeleton variant="rounded" height={360} sx={{ bgcolor: '#1C2145', borderRadius: 3 }} />
          </Grid>
        )) : movies.length === 0 ? (
          <Grid item xs={12}>
            <Box sx={{ textAlign: 'center', py: 10 }}>
              <Typography variant="h5" color="text.secondary">No movies found</Typography>
            </Box>
          </Grid>
        ) : movies.map((movie, idx) => (
          <Grid item xs={6} sm={4} md={3} lg={2} key={movie.id}>
            <Card component={Link} to={`/movies/${movie.id}`} sx={{
              cursor: 'pointer', height: '100%', textDecoration: 'none',
              animation: `fadeInUp 0.5s ease-out ${idx * 0.05}s forwards`, opacity: 0,
              '&:hover img': { transform: 'scale(1.1)' },
            }}>
              <Box sx={{ position: 'relative', overflow: 'hidden' }}>
                <CardMedia component="img" height="300"
                  image={movie.posterUrl || `https://via.placeholder.com/300x450/1C2145/6C63FF?text=${encodeURIComponent(movie.title)}`}
                  alt={movie.title} sx={{ transition: 'transform 0.5s' }}
                />
                {movie.rating > 0 && (
                  <Chip icon={<Star sx={{ color: '#FFD700 !important', fontSize: 14 }} />}
                    label={movie.rating} size="small"
                    sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(0,0,0,0.7)', color: '#FFD700', fontWeight: 700 }}
                  />
                )}
              </Box>
              <CardContent sx={{ p: 1.5 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }} noWrap>{movie.title}</Typography>
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 0.5 }}>
                  <Chip label={movie.genre} size="small" sx={{ fontSize: 10, height: 20, bgcolor: 'rgba(108,99,255,0.15)', color: '#8B83FF' }} />
                  <Chip label={movie.language} size="small" sx={{ fontSize: 10, height: 20 }} />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#6B6F8D', fontSize: 12 }}>
                  <AccessTime sx={{ fontSize: 14 }} /> {movie.durationMinutes} min
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default MovieList;
