import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Box, Menu, MenuItem,
  Avatar, Chip, Container, useMediaQuery, Drawer, List, ListItem, ListItemText, Divider
} from '@mui/material';
import { Movie, Menu as MenuIcon, Person, ExitToApp, Dashboard, ConfirmationNumber, Close } from '@mui/icons-material';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:768px)');
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setAnchorEl(null);
    navigate('/');
  };

  return (
    <AppBar position="sticky" sx={{
      background: 'rgba(10, 14, 39, 0.9)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(108, 99, 255, 0.15)',
      boxShadow: '0 4px 30px rgba(0, 0, 0, 0.3)',
    }}>
      <Container maxWidth="xl">
        <Toolbar sx={{ justifyContent: 'space-between', py: 0.5 }}>
          <Box component={Link} to="/" sx={{ display: 'flex', alignItems: 'center', gap: 1, textDecoration: 'none' }}>
            <Movie sx={{ fontSize: 32, color: '#6C63FF' }} />
            <Typography variant="h5" sx={{
              fontWeight: 800,
              background: 'linear-gradient(135deg, #6C63FF 0%, #FF6584 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.02em',
            }}>
              BookMyMovies
            </Typography>
          </Box>

          {!isMobile ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Button component={Link} to="/movies" sx={{ color: '#B4B6C4', '&:hover': { color: '#fff' } }}>Movies</Button>
              {user ? (
                <>
                  <Button component={Link} to="/my-bookings" sx={{ color: '#B4B6C4', '&:hover': { color: '#fff' } }}>
                    <ConfirmationNumber sx={{ mr: 0.5, fontSize: 18 }} /> My Bookings
                  </Button>
                  {isAdmin() && (
                    <Chip label="Admin" component={Link} to="/admin" color="secondary" size="small" clickable
                      icon={<Dashboard sx={{ fontSize: 16 }} />} />
                  )}
                  <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ ml: 1 }}>
                    <Avatar sx={{ width: 36, height: 36, bgcolor: '#6C63FF', fontSize: 16 }}>
                      {user.name?.charAt(0).toUpperCase()}
                    </Avatar>
                  </IconButton>
                  <Menu anchorEl={anchorEl} open={!!anchorEl} onClose={() => setAnchorEl(null)}>
                    <MenuItem disabled><Person sx={{ mr: 1 }} /> {user.name}</MenuItem>
                    <MenuItem disabled sx={{ fontSize: 12, color: '#888' }}>{user.email}</MenuItem>
                    <Divider />
                    <MenuItem onClick={handleLogout}><ExitToApp sx={{ mr: 1 }} /> Logout</MenuItem>
                  </Menu>
                </>
              ) : (
                <>
                  <Button component={Link} to="/login" variant="outlined" sx={{
                    borderColor: '#6C63FF', color: '#6C63FF',
                    '&:hover': { borderColor: '#8B83FF', bgcolor: 'rgba(108,99,255,0.1)' }
                  }}>Login</Button>
                  <Button component={Link} to="/register" variant="contained" color="primary">Register</Button>
                </>
              )}
            </Box>
          ) : (
            <IconButton onClick={() => setMobileOpen(true)} sx={{ color: '#fff' }}>
              <MenuIcon />
            </IconButton>
          )}

          <Drawer anchor="right" open={mobileOpen} onClose={() => setMobileOpen(false)}
            PaperProps={{ sx: { width: 280, bgcolor: '#151937', p: 2 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <IconButton onClick={() => setMobileOpen(false)}><Close sx={{ color: '#fff' }} /></IconButton>
            </Box>
            <List>
              <ListItem button component={Link} to="/movies" onClick={() => setMobileOpen(false)}>
                <ListItemText primary="Movies" />
              </ListItem>
              {user ? (
                <>
                  <ListItem button component={Link} to="/my-bookings" onClick={() => setMobileOpen(false)}>
                    <ListItemText primary="My Bookings" />
                  </ListItem>
                  {isAdmin() && (
                    <ListItem button component={Link} to="/admin" onClick={() => setMobileOpen(false)}>
                      <ListItemText primary="Admin Dashboard" />
                    </ListItem>
                  )}
                  <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.1)' }} />
                  <ListItem button onClick={handleLogout}><ListItemText primary="Logout" /></ListItem>
                </>
              ) : (
                <>
                  <ListItem button component={Link} to="/login" onClick={() => setMobileOpen(false)}>
                    <ListItemText primary="Login" />
                  </ListItem>
                  <ListItem button component={Link} to="/register" onClick={() => setMobileOpen(false)}>
                    <ListItemText primary="Register" />
                  </ListItem>
                </>
              )}
            </List>
          </Drawer>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
