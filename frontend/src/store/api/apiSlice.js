
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
  timeout: 20000,
});

// Attach JSON content type for normal requests.
// FormData requests are handled separately by the browser.
api.interceptors.request.use(
  (config) => {
    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Normalize API errors for consistent handling in services.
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
