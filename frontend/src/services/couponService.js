
import api from '../store/api/apiSlice';

const couponService = {
  async validateCoupon(code, subtotal) {
    const { data } = await api.post('/coupons/apply', {
      code,
      subtotal,
    });
    return data;
  },

  async getCoupons(params = {}) {
    const { data } = await api.get('/coupons', { params });
    return data;
  },

  async createCoupon(couponData) {
    const { data } = await api.post('/coupons', couponData);
    return data;
  },

  async updateCoupon(id, couponData) {
    const { data } = await api.patch(`/coupons/${id}`, couponData);
    return data;
  },

  async deleteCoupon(id) {
    const { data } = await api.delete(`/coupons/${id}`);
    return data;
  },
};

export default couponService;
