import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#6C63FF', light: '#8B83FF', dark: '#5A52D5' },
    secondary: { main: '#FF6584', light: '#FF8FA3', dark: '#E54D6D' },
    background: { default: '#0A0E27', paper: '#151937' },
    text: { primary: '#FFFFFF', secondary: '#B4B6C4' },
    success: { main: '#4CAF50' },
    warning: { main: '#FFD700' },
    error: { main: '#FF5252' },
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h1: { fontWeight: 800, letterSpacing: '-0.02em' },
    h2: { fontWeight: 700, letterSpacing: '-0.01em' },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12, padding: '10px 24px', fontSize: '0.95rem' },
        containedPrimary: {
          background: 'linear-gradient(135deg, #6C63FF 0%, #FF6584 100%)',
          '&:hover': { background: 'linear-gradient(135deg, #5A52D5 0%, #E54D6D 100%)', boxShadow: '0 8px 25px rgba(108, 99, 255, 0.4)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'rgba(28, 33, 69, 0.7)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(108, 99, 255, 0.2)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': { borderColor: 'rgba(108, 99, 255, 0.4)', boxShadow: '0 0 30px rgba(108, 99, 255, 0.3)', transform: 'translateY(-4px)' },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: { '& .MuiOutlinedInput-root': { borderRadius: 12 } },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 500 },
      },
    },
  },
});

export default theme;
