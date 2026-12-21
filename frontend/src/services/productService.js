
import api from '../store/api/apiSlice';

const productService = {
  async getProducts(params = {}) {
    const { data } = await api.get('/products', { params });
    return data;
  },

  async getProductById(id) {
    const { data } = await api.get(`/products/${id}`);
    return data;
  },

  async getProductBySlug(slug) {
    const { data } = await api.get(`/products/${slug}`);
    return data;
  },

  async createProduct(productData) {
    const { data } = await api.post('/products', productData);
    return data;
  },

  async updateProduct(id, productData) {
    const { data } = await api.patch(`/products/${id}`, productData);
    return data;
  },

  async deleteProduct(id) {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },
};

export default productService;
