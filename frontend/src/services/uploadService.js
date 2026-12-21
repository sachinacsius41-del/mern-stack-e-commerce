
import api from '../store/api/apiSlice';

const uploadService = {
  async uploadImages(files) {
    const formData = new FormData();

    Array.from(files).forEach((file) => {
      formData.append('images', file);
    });

    const { data } = await api.post('/uploads/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return data;
  },

  async deleteImage(publicId) {
    const { data } = await api.delete('/uploads/images', {
      data: { publicId },
    });
    return data;
  },
};

export default uploadService;
