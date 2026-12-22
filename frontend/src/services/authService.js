
import api, { AUTH_TOKEN_KEY } from '../store/api/apiSlice';

const saveToken = (data) => {
  if (data?.token) {
    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
  }
};

const authService = {
  async register(userData) {
    const { data } = await api.post('/auth/register', userData);
    saveToken(data);
    return data;
  },

  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    saveToken(data);
    return data;
  },

  // Customer Google login
  async googleLogin(idToken) {
    const { data } = await api.post('/auth/google', { idToken });
    saveToken(data);
    return data;
  },

  // Admin Google login
  async adminGoogleLogin(idToken) {
    const { data } = await api.post('/auth/admin/google', { idToken });
    saveToken(data);
    return data;
  },

  async logout() {
    try {
      const { data } = await api.post('/auth/logout');
      return data;
    } finally {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data;
  },

  async forgotPassword(email) {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },

  async resetPassword(token, password) {
    const { data } = await api.patch(
      `/auth/reset-password/${encodeURIComponent(token)}`,
      { password },
    );

    saveToken(data);
    return data;
  },
};

export default authService;
