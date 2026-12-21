
import api from '../store/api/apiSlice';

const authService = {
  async register(userData) {
    const { data } = await api.post('/auth/register', userData);
    return data;
  },

  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },

  async logout() {
    const { data } = await api.post('/auth/logout');
    return data;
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
    return data;
  },
};

export default authService;
