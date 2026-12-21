
import api from '../store/api/apiSlice';

const categoryService = {
  async getCategories(params = {}) {
    const { data } = await api.get('/categories', { params });
    return data;
  },

  async getCategoryById(id) {
    const { data } = await api.get(`/categories/${id}`);
    return data;
  },

  async createCategory(categoryData) {
    const { data } = await api.post('/categories', categoryData);
    return data;
  },

  async updateCategory(id, categoryData) {
    const { data } = await api.patch(`/categories/${id}`, categoryData);
    return data;
  },

  async deleteCategory(id) {
    const { data } = await api.delete(`/categories/${id}`);
    return data;
  },
};

export default categoryService;
