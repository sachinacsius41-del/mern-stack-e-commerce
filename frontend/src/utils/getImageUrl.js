
const DEFAULT_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85';

const getImageUrl = (image, fallback = DEFAULT_PRODUCT_IMAGE) => {
  if (!image) return fallback;

  if (typeof image === 'string') {
    return image.trim() || fallback;
  }

  if (typeof image === 'object') {
    return (
      image.url ||
      image.secure_url ||
      image.src ||
      image.image ||
      fallback
    );
  }

  return fallback;
};

export const getProductImage = (
  product,
  fallback = DEFAULT_PRODUCT_IMAGE
) => {
  if (!product) return fallback;

  if (Array.isArray(product.images) && product.images.length > 0) {
    const validImage = product.images
      .map((image) => getImageUrl(image, ''))
      .find(Boolean);

    if (validImage) return validImage;
  }

  return getImageUrl(product.image, fallback);
};

export default getImageUrl;
