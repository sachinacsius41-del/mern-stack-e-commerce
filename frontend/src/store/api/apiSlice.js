
import axios from 'axios';

export const AUTH_TOKEN_KEY = 'maison_auth_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
  timeout: 20000,
});

// Attach authentication token to every request.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (
      typeof FormData === 'undefined' ||
      !(config.data instanceof FormData)
    ) {
      config.headers['Content-Type'] = 'application/json';
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      error.message =
        'Unable to connect to the server. Please check your connection.';
    }

    return Promise.reject(error);
  },
);

export default api;
