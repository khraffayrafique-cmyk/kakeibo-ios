import { createTheme } from '@mui/material/styles';

export const createAppTheme = (darkMode) => createTheme({
  palette: {
    mode: darkMode ? 'dark' : 'light',
    primary: {
      main: '#c4553d',
      light: '#e8a87c',
      dark: '#b34832',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#6b8cae',
      light: '#9bb8d4',
      dark: '#4a6a8a',
    },
    success: {
      main: '#7db87d',
      light: '#a8d4a8',
      dark: '#5a9a5a',
    },
    error: {
      main: '#e74c3c',
      light: '#f08070',
      dark: '#c0392b',
    },
    warning: {
      main: '#e8a87c',
    },
    background: darkMode
      ? { default: '#1a1917', paper: '#242220' }
      : { default: '#faf8f5', paper: '#ffffff' },
    text: darkMode
      ? { primary: '#f0ede8', secondary: '#a09b94' }
      : { primary: '#2d2a26', secondary: '#6b6560' },
    divider: darkMode ? '#3a3630' : '#e8e4de',
  },
  typography: {
    fontFamily: '"Zen Maru Gothic", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700, letterSpacing: '0.02em' },
    h2: { fontWeight: 600, letterSpacing: '0.01em' },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 500 },
    h5: { fontWeight: 500 },
    h6: { fontWeight: 500 },
    button: { textTransform: 'none', fontWeight: 500 },
  },
  shape: {
    borderRadius: 5,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 5,
          padding: '10px 20px',
          boxShadow: 'none',
          '&:hover': { boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
        },
        contained: {
          '&:hover': { boxShadow: '0 4px 12px rgba(0,0,0,0.15)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 5,
          boxShadow: darkMode
            ? '0 4px 20px rgba(0,0,0,0.3)'
            : '0 4px 20px rgba(45, 42, 38, 0.08)',
          border: `1px solid ${darkMode ? '#3a3630' : '#e8e4de'}`,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 5,
            backgroundColor: darkMode ? '#2a2825' : '#faf8f5',
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 5 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 5 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          minWidth: 'auto',
          padding: '12px 16px',
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: { boxShadow: '0 4px 16px rgba(196, 85, 61, 0.3)' },
      },
    },
  },
});

// Keep default export for any legacy imports
export default createAppTheme(false);
