import { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Button,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { Settings, Logout, Login, KeyboardArrowDown, Calculate, LocalGasStation, DirectionsRun } from '@mui/icons-material';

const Header = ({ onSettingsClick, onLogout, isGuestMode, user, onOpenSavingsCalc, onOpenFuelCalc, onOpenTrainingPlan }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [anchorEl, setAnchorEl] = useState(null);

  const handleLogin = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('guest');
    window.location.href = url.toString();
  };

  const handleAvatarClick = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const handleSettings = () => { handleClose(); onSettingsClick(); };
  const handleLogout = () => { handleClose(); onLogout(); };
  const handleSavingsCalc = () => { handleClose(); onOpenSavingsCalc?.(); };

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';
  const photoURL = user?.photoURL;
  const initials = displayName.charAt(0).toUpperCase();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography variant="h5" component="span">📒</Typography>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 500,
              letterSpacing: 2,
              color: 'text.primary',
              display: isMobile ? 'none' : 'block',
            }}
          >
            KAKEIBO
          </Typography>
        </Box>

        {/* Right side */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Navbar calculator buttons */}
          {!isGuestMode && (
            <Box sx={{ display: 'flex', gap: 0.75 }}>
              <Button
                size="small"
                startIcon={<Calculate sx={{ fontSize: '17px !important' }} />}
                onClick={onOpenSavingsCalc}
                sx={{
                  color: 'text.secondary', border: '1px solid', borderColor: 'divider',
                  px: { xs: 1, sm: 1.5 }, py: 0.5,
                  fontSize: { xs: '0.72rem', sm: '0.78rem' }, fontWeight: 500, textTransform: 'none',
                  '&:hover': { backgroundColor: 'action.hover', color: 'text.primary' },
                }}
              >
                {isMobile ? null : 'Savings'}
              </Button>
              <Button
                size="small"
                startIcon={<LocalGasStation sx={{ fontSize: '17px !important' }} />}
                onClick={onOpenFuelCalc}
                sx={{
                  color: 'text.secondary', border: '1px solid', borderColor: 'divider',
                  px: { xs: 1, sm: 1.5 }, py: 0.5,
                  fontSize: { xs: '0.72rem', sm: '0.78rem' }, fontWeight: 500, textTransform: 'none',
                  '&:hover': { backgroundColor: 'action.hover', color: 'text.primary' },
                }}
              >
                {isMobile ? null : 'Fuel'}
              </Button>
              <Button
                size="small"
                startIcon={<DirectionsRun sx={{ fontSize: '17px !important' }} />}
                onClick={onOpenTrainingPlan}
                sx={{
                  color: 'text.secondary', border: '1px solid', borderColor: 'divider',
                  px: { xs: 1, sm: 1.5 }, py: 0.5,
                  fontSize: { xs: '0.72rem', sm: '0.78rem' }, fontWeight: 500, textTransform: 'none',
                  '&:hover': { backgroundColor: 'action.hover', color: 'text.primary' },
                }}
              >
                {isMobile ? null : 'Training'}
              </Button>
            </Box>
          )}

          {isGuestMode ? (
            <Button
              variant="contained"
              size="small"
              startIcon={<Login />}
              onClick={handleLogin}
              sx={{ px: 2 }}
            >
              {isMobile ? 'Login' : 'Sign In'}
            </Button>
          ) : (
            <>
              <Box
                onClick={handleAvatarClick}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  cursor: 'pointer',
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'divider',
                  '&:hover': { backgroundColor: 'action.hover' },
                }}
              >
                <Avatar
                  src={photoURL}
                  sx={{
                    width: 30,
                    height: 30,
                    bgcolor: 'primary.main',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {!photoURL && initials}
                </Avatar>
                {!isMobile && (
                  <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {displayName}
                  </Typography>
                )}
                <KeyboardArrowDown sx={{ fontSize: 18, color: 'text.secondary' }} />
              </Box>

              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                PaperProps={{ sx: { mt: 0.5, minWidth: 160 } }}
              >
                <Box sx={{ px: 2, py: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{displayName}</Typography>
                  {user?.email && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 180 }}>
                      {user.email}
                    </Typography>
                  )}
                </Box>
                <Divider />
                <MenuItem onClick={handleSettings} sx={{ gap: 1.5 }}>
                  <Settings fontSize="small" sx={{ color: 'text.secondary' }} />
                  <Typography variant="body2">Settings</Typography>
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleLogout} sx={{ gap: 1.5 }}>
                  <Logout fontSize="small" sx={{ color: 'error.main' }} />
                  <Typography variant="body2" color="error">Logout</Typography>
                </MenuItem>
              </Menu>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
