
import api from '../store/api/apiSlice';

const addressService = {
  async getAddresses() {
    const { data } = await api.get('/addresses');
    return data;
  },

  async createAddress(addressData) {
    const { data } = await api.post('/addresses', addressData);
    return data;
  },

  async updateAddress(id, addressData) {
    const { data } = await api.patch(`/addresses/${id}`, addressData);
    return data;
  },

  async deleteAddress(id) {
    const { data } = await api.delete(`/addresses/${id}`);
    return data;
  },

  async setDefaultAddress(id) {
    const { data } = await api.patch(`/addresses/${id}/default`);
    return data;
  },
};

export default addressService;
