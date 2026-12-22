
import api from '../store/api/apiSlice';

const bannerService = {
  // Public banners for any customer-facing page
  async getPublicBanners(position) {
    const { data } = await api.get('/banners', {
      params: { position },
    });

    return data;
  },

  // Public banners for Shop page
  async getShopBanners() {
    return this.getPublicBanners('shop');
  },

  // Admin: get all banners
  async getBanners(params = {}) {
    const { data } = await api.get('/banners/admin/all', {
      params,
    });

    return data;
  },

  // Admin: create banner
  async createBanner(bannerData) {
    const { data } = await api.post('/banners', bannerData);
    return data;
  },

  // Admin: update banner
  async updateBanner(id, bannerData) {
    const { data } = await api.patch(`/banners/${id}`, bannerData);
    return data;
  },

  // Admin: delete banner
  async deleteBanner(id) {
    const { data } = await api.delete(`/banners/${id}`);
    return data;
  },
};

export default bannerService;
