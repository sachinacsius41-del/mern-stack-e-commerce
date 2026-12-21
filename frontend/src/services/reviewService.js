
import api from '../store/api/apiSlice';

const reviewService = {
  async getProductReviews(productId, params = {}) {
    const { data } = await api.get(
      `/reviews/product/${productId}`,
      { params }
    );

    return data;
  },

  async createReview(productOrPayload, reviewData = {}) {
    // Supports both:
    // createReview(productId, reviewData)
    // createReview({ productId, rating, comment })

    let productId;
    let payload;

    if (
      productOrPayload &&
      typeof productOrPayload === 'object'
    ) {
      const {
        productId: id,
        rating,
        comment,
        title,
      } = productOrPayload;

      productId = id;
      payload = { rating, comment, title };
    } else {
      productId = productOrPayload;
      payload = reviewData;
    }

    if (!productId || typeof productId !== 'string') {
      throw new Error('Invalid product ID.');
    }

    const { data } = await api.post(
      `/reviews/product/${productId}`,
      payload
    );

    return data;
  },

  async getAllReviews(params = {}) {
    const { data } = await api.get(
      '/reviews/admin/all',
      { params }
    );

    return data;
  },

  async updateReviewStatus(id, status, isFeatured) {
    const { data } = await api.patch(`/reviews/${id}/status`, {
      ...(status !== undefined && { status }),
      ...(isFeatured !== undefined && { isFeatured }),
    });

    return data;
  },

  async replyToReview(id, reply) {
    const { data } = await api.post(
      `/reviews/${id}/reply`,
      { reply }
    );

    return data;
  },

  async deleteReview(id) {
    const { data } = await api.delete(`/reviews/${id}`);

    return data;
  },
};

export default reviewService;
