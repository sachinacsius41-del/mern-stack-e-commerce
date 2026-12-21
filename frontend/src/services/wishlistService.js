
import api from '../store/api/apiSlice';

const wishlistService = {
  async getWishlist() {
    const { data } = await api.get('/wishlist');
    return data;
  },

  async addToWishlist(productId) {
    const { data } = await api.post('/wishlist', { productId });
    return data;
  },

  async removeFromWishlist(productId) {
    const { data } = await api.delete(`/wishlist/${productId}`);
    return data;
  },

  async clearWishlist() {
    const { data } = await api.delete('/wishlist');
    return data;
  },
};

export default wishlistService;
