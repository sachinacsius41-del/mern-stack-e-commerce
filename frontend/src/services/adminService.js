
import api from '../store/api/apiSlice';

const adminService = {
  async getDashboardStats() {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },

  async getCustomers(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },

  async updateCustomerStatus(id, isBlocked) {
    const { data } = await api.patch(`/admin/users/${id}/status`, {
      isBlocked,
    });
    return data;
  },
};

export default adminService;
