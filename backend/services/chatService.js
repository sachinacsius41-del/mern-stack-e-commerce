import api from '../store/api/apiSlice';

const chatService = {
  async getMyConversation() {
    const { data } = await api.get('/chat/my-conversation');
    return data;
  },

  async getMyMessages(conversationId, params = {}) {
    const { data } = await api.get(
      `/chat/my-conversation/${conversationId}/messages`,
      { params }
    );

    return data;
  },

  async getAdminConversations(params = {}) {
    const { data } = await api.get(
      '/chat/admin/conversations',
      { params }
    );

    return data;
  },

  async getAdminMessages(conversationId, params = {}) {
    const { data } = await api.get(
      `/chat/admin/conversations/${conversationId}/messages`,
      { params }
    );

    return data;
  },
};

export default chatService;