// src/layouts/MainLayout.tsx
import React, { useEffect } from 'react';
import {
  AppBar,
  Box,
  CssBaseline,
  Toolbar,
  Typography,
  Chip,
} from '@mui/material';
import NotificationsActive from '@mui/icons-material/NotificationsActive';
import { useLocation, Outlet } from 'react-router-dom';
import { Log } from '../middleware/logger';

const MainLayout: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    Log('frontend', 'info', 'component', `MainLayout: navigation to ${location.pathname}`);
  }, [location.pathname]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#121212' }}>
      <CssBaseline />

      {/* AppBar */}
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: '#1e1e1e',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          boxShadow: 'none',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: 1,
                backgroundColor: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <NotificationsActive sx={{ color: '#fff', fontSize: 16 }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.1rem', letterSpacing: '0.02em' }}>
              Campus Notification System
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Chip
              label="Roll: 2330641"
              size="small"
              sx={{
                backgroundColor: 'rgba(255,255,255,0.08)',
                color: 'text.secondary',
                fontWeight: 600,
                fontSize: '0.75rem',
              }}
            />
            <Chip
              label="Live"
              size="small"
              sx={{
                backgroundColor: 'rgba(34,197,94,0.15)',
                color: '#22c55e',
                fontWeight: 700,
                fontSize: '0.65rem',
                height: 20,
              }}
            />
          </Box>
        </Toolbar>
      </AppBar>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: '100%',
          minHeight: '100vh',
          pt: '80px',
          pb: 4,
        }}
      >
        <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1400, mx: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;
