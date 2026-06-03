// src/auth/AuthContext.tsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { getStoredToken, authenticateUser } from '../services/authService';
import { AUTH_CREDENTIALS } from '../config/constants';
import { Log } from '../middleware/logger';

interface AuthContextType {
  token: string | null;
  isAuthenticated: boolean;
  setToken: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      Log('frontend', 'debug', 'auth', 'AuthProvider mounted — checking stored token');
      const stored = getStoredToken();
      if (stored) {
        setTokenState(stored);
        setLoading(false);
        Log('frontend', 'info', 'auth', 'Restored session from stored token');
      } else {
        try {
          Log('frontend', 'info', 'auth', 'No stored token — attempting automatic authentication');
          const newToken = await authenticateUser({
            email: AUTH_CREDENTIALS.email,
            name: AUTH_CREDENTIALS.name,
            rollNo: AUTH_CREDENTIALS.rollNo,
            accessCode: AUTH_CREDENTIALS.accessCode,
            clientID: AUTH_CREDENTIALS.clientID,
            clientSecret: AUTH_CREDENTIALS.clientSecret,
          });
          setTokenState(newToken);
          Log('frontend', 'info', 'auth', 'Automatic authentication successful');
        } catch (err: any) {
          Log('frontend', 'error', 'auth', `Automatic authentication failed: ${err.message}`);
        } finally {
          setLoading(false);
        }
      }
    };
    initAuth();
  }, []);

  const setToken = useCallback((newToken: string) => {
    setTokenState(newToken);
    Log('frontend', 'info', 'auth', 'Auth token updated in context');
  }, []);

  const logout = useCallback(() => {
    setTokenState(null);
    Log('frontend', 'info', 'auth', 'User session ended');
  }, []);

  if (loading && !token) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(ellipse at 30% 60%, rgba(99,102,241,0.12) 0%, transparent 60%), radial-gradient(ellipse at 70% 30%, rgba(34,211,238,0.08) 0%, transparent 60%)',
          gap: 2,
        }}
      >
        <CircularProgress size={48} />
        <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>
          Initializing Campus Notification System...
        </Typography>
      </Box>
    );
  }

  return (
    <AuthContext.Provider
      value={{ token, isAuthenticated: !!token, setToken, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

