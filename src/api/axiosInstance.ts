// src/api/axiosInstance.ts
import axios from 'axios';
import { BASE_URL, STORAGE_KEYS } from '../config/constants';
import { Log } from '../middleware/logger';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request Interceptor - attaches Bearer token to outgoing calls
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    Log('frontend', 'info', 'api', `API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    Log('frontend', 'error', 'api', `Request interceptor error: ${error.message}`);
    return Promise.reject(error);
  },
);

// Response Interceptor - logs response statuses and handles token expiration
axiosInstance.interceptors.response.use(
  (response) => {
    Log(
      'frontend',
      'info',
      'api',
      `API Response: ${response.status} ${response.config.url}`,
    );
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url ?? 'unknown';
    const message = error.response?.data?.message ?? error.message;

    if (status === 401) {
      Log('frontend', 'warn', 'auth', `Unauthorized (401) on ${url} — clearing token`);
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      // Reload page to trigger background re-authentication on startup
      window.location.reload();
    } else if (status >= 500) {
      Log('frontend', 'fatal', 'api', `Server error ${status} on ${url}: ${message}`);
    } else {
      Log('frontend', 'error', 'api', `API Error ${status} on ${url}: ${message}`);
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
