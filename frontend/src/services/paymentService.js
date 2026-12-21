
import api from '../store/api/apiSlice';

const paymentService = {
  async createPaymentOrder(orderId) {
    const { data } = await api.post('/payments/create-order', { orderId });
    return data;
  },

  async verifyPayment(paymentDetails) {
    const { data } = await api.post('/payments/verify', paymentDetails);
    return data;
  },
};

export default paymentService;
