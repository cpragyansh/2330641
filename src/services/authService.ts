// src/services/authService.ts
import axiosInstance from '../api/axiosInstance';
import { STORAGE_KEYS } from '../config/constants';
import { Log } from '../middleware/logger';

export interface RegisterPayload {
  email: string;
  name: string;
  mobileNo: string;
  githubUsername: string;
  rollNo: string;
  accessCode: string;
}

export interface RegisterResponse {
  clientID: string;
  clientSecret: string;
  [key: string]: unknown;
}

export interface AuthPayload {
  email: string;
  name: string;
  rollNo: string;
  accessCode: string;
  clientID: string;
  clientSecret: string;
}

export interface AuthResponse {
  token_type: string;
  access_token: string;
}

export const registerUser = async (payload: RegisterPayload): Promise<RegisterResponse> => {
  Log('frontend', 'info', 'auth', `Registering user: ${payload.email}`);
  try {
    const response = await axiosInstance.post<RegisterResponse>('/register', payload);
    const { clientID, clientSecret } = response.data;
    localStorage.setItem(STORAGE_KEYS.CLIENT_ID, clientID);
    localStorage.setItem(STORAGE_KEYS.CLIENT_SECRET, clientSecret);
    localStorage.setItem(STORAGE_KEYS.USER_EMAIL, payload.email);
    localStorage.setItem(STORAGE_KEYS.USER_NAME, payload.name);
    localStorage.setItem(STORAGE_KEYS.ROLL_NO, payload.rollNo);
    Log('frontend', 'info', 'auth', `Registration successful for: ${payload.email}`);
    return response.data;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Registration failed';
    Log('frontend', 'error', 'auth', `Registration failed: ${msg}`);
    throw error;
  }
};

export const authenticateUser = async (payload: AuthPayload): Promise<string> => {
  Log('frontend', 'info', 'auth', `Authenticating user: ${payload.email}`);
  try {
    const response = await axiosInstance.post<AuthResponse>('/auth', payload);
    const { access_token } = response.data;
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, access_token);
    Log('frontend', 'info', 'auth', `Authentication successful for: ${payload.email}`);
    return access_token;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Authentication failed';
    Log('frontend', 'error', 'auth', `Authentication failed: ${msg}`);
    throw error;
  }
};

export const logout = (): void => {
  Log('frontend', 'info', 'auth', 'User logged out — clearing stored credentials');
  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
};

export const getStoredToken = (): string | null =>
  localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);

export const getStoredCredentials = () => ({
  clientID: localStorage.getItem(STORAGE_KEYS.CLIENT_ID) ?? '',
  clientSecret: localStorage.getItem(STORAGE_KEYS.CLIENT_SECRET) ?? '',
  email: localStorage.getItem(STORAGE_KEYS.USER_EMAIL) ?? '',
  name: localStorage.getItem(STORAGE_KEYS.USER_NAME) ?? '',
  rollNo: localStorage.getItem(STORAGE_KEYS.ROLL_NO) ?? '',
});
