
import api from '../store/api/apiSlice';

const contactService = {
  async submitContact(contactData) {
    const { data } = await api.post('/contact', contactData);
    return data;
  },

  async getMessages(params = {}) {
    const { data } = await api.get('/contact', { params });
    return data;
  },

  async updateMessageStatus(id, status) {
    const { data } = await api.patch(`/contact/${id}/status`, { status });
    return data;
  },

  async replyToMessage(id, reply) {
    const { data } = await api.post(`/contact/${id}/reply`, { reply });
    return data;
  },
};

export default contactService;
