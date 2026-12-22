
import api from '../store/api/apiSlice';

const reviewService = {
  // Get reviews for a specific product
  async getProductReviews(productId, params = {}) {
    const { data } = await api.get(
      `/reviews/product/${productId}`,
      { params }
    );

    return data;
  },

  // Get all publicly approved customer reviews
  async getPublicReviews(params = {}) {
    const { data } = await api.get(
      '/reviews/public',
      { params }
    );

    return data;
  },

  // Submit a customer review
  // Supports:
  // createReview(productId, reviewData)
  // createReview({ productId, rating, comment, title })
  async createReview(productOrPayload, reviewData = {}) {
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
      payload = {
        rating,
        comment,
        title,
      };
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

  // Admin: Get all reviews
  async getAllReviews(params = {}) {
    const { data } = await api.get(
      '/reviews/admin/all',
      { params }
    );

    return data;
  },

  // Admin: Approve, reject, feature or update review
  async updateReviewStatus(id, status, isFeatured) {
    const { data } = await api.patch(
      `/reviews/${id}/status`,
      {
        ...(status !== undefined && { status }),
        ...(isFeatured !== undefined && { isFeatured }),
      }
    );

    return data;
  },

  // Admin: Reply to customer review
  async replyToReview(id, reply) {
    const { data } = await api.post(
      `/reviews/${id}/reply`,
      { reply }
    );

    return data;
  },

  // Admin: Delete review
  async deleteReview(id) {
    const { data } = await api.delete(
      `/reviews/${id}`
    );

    return data;
  },
};

export default reviewService;
