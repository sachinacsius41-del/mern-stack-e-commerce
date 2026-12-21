
import api from '../store/api/apiSlice';

const orderService = {
  async createOrder(orderData) {
    const { data } = await api.post('/orders', orderData);
    return data;
  },

  async getMyOrders(params = {}) {
    const { data } = await api.get('/orders/my-orders', { params });
    return data;
  },

  async getOrderById(id) {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  },

  async cancelOrder(id, reason = '') {
    const { data } = await api.patch(`/orders/${id}/cancel`, { reason });
    return data;
  },

  async getAllOrders(params = {}) {
    const { data } = await api.get('/orders/admin/all', { params });
    return data;
  },

  async updateOrderStatus(id, status) {
    const { data } = await api.patch(`/orders/${id}/status`, { status });
    return data;
  },
};

export default orderService;
