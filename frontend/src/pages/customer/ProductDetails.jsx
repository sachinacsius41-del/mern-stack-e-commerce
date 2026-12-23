
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  LoaderCircle,
  Check,
  Palette,
  Ruler,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';

import ProductGallery from '../../components/product/ProductGallery';
import ProductReviews from '../../components/product/ProductReviews';
import ProductCard from '../../components/product/ProductCard';
import MiniCart from '../../components/cart/MiniCart';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

import {
  fetchProductById,
  fetchProducts,
  clearSelectedProduct,
} from '../../store/slices/productSlice';

import {
  addCartItem,
  fetchCart,
  updateCartItem,
} from '../../store/slices/cartSlice';

import {
  addWishlistItem,
  removeWishlistItem,
} from '../../store/slices/wishlistSlice';

import reviewService from '../../services/reviewService';
import api from '../../store/api/apiSlice';

const isValidObjectId = (value) =>
  /^[a-f\d]{24}$/i.test(String(value || ''));

const DEMO_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80';

function getCategoryValue(item) {
  const category =
    item?.category ||
    item?.categoryId ||
    item?.categoryID ||
    '';

  if (typeof category === 'object' && category !== null) {
    return String(
      category._id ||
      category.id ||
      category.slug ||
      category.name ||
      ''
    ).toLowerCase();
  }

  return String(category).toLowerCase();
}

function getBannerImage(banner) {
  const image =
    banner?.image?.url ||
    banner?.image ||
    banner?.imageUrl ||
    '';

  return typeof image === 'string' ? image.trim() : '';
}

function getBannerList(response) {
  const data = response?.data;

  const banners = Array.isArray(data?.banners)
    ? data.banners
    : Array.isArray(data?.data?.banners)
      ? data.data.banners
      : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data)
          ? data
          : [];

  return banners
    .filter(
      (banner) =>
        banner?.isActive !== false && getBannerImage(banner)
    )
    .sort(
      (a, b) =>
        (Number(a.sortOrder) || 0) -
        (Number(b.sortOrder) || 0)
    );
}

function getCartData(response) {
  return (
    response?.cart ||
    response?.data?.cart ||
    response?.data ||
    response ||
    {}
  );
}

function getCartProductId(item) {
  const product = item?.product;
  const productId = item?.productId;

  return String(
    product?._id ||
    product?.id ||
    productId?._id ||
    productId?.id ||
    productId ||
    ''
  );
}

function getCartItemId(item) {
  return item?._id || item?.id || '';
}

function getProductImage(product) {
  if (!product) return '';

  if (Array.isArray(product.images)) {
    const firstImage = product.images.find((image) => {
      if (typeof image === 'string') return image.trim();
      return Boolean(image?.url || image?.secure_url);
    });

    if (typeof firstImage === 'string') {
      return firstImage;
    }

    if (firstImage?.url || firstImage?.secure_url) {
      return firstImage.url || firstImage.secure_url;
    }
  }

  if (typeof product.image === 'string') {
    return product.image;
  }

  return (
    product.image?.url ||
    product.image?.secure_url ||
    DEMO_PRODUCT_IMAGE
  );
}

function getVariantImage(variant, product) {
  const variantImage = getProductImage({
    images: variant?.images || [],
  });

  if (
    variantImage &&
    variantImage !== DEMO_PRODUCT_IMAGE
  ) {
    return variantImage;
  }

  return getProductImage(product);
}

function formatPrice(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`;
}

function mapMiniCartItem(item) {
  const cartProduct =
    item?.product && typeof item.product === 'object'
      ? item.product
      : item?.productId && typeof item.productId === 'object'
        ? item.productId
        : {};

  const variant = item?.variant || {};

  const color = item?.color || variant?.color || '';
  const size = item?.size || variant?.size || '';

  const productName =
    cartProduct?.name ||
    cartProduct?.title ||
    'Selected product';

  return {
    itemId: String(getCartItemId(item) || ''),
    productId: getCartProductId(item),
    variantId: String(
      item?.variantId?._id ||
      item?.variantId ||
      variant?._id ||
      ''
    ),
    name:
      color || size
        ? `${productName} · ${[color, size].filter(Boolean).join(' / ')}`
        : productName,
    image:
      item?.image ||
      getVariantImage(variant, cartProduct),
    price: Number(
      item?.unitPrice ??
      item?.price ??
      variant?.salePrice ??
      variant?.price ??
      cartProduct?.salePrice ??
      cartProduct?.price ??
      0
    ),
    quantity: Number(item?.quantity || item?.qty || 1),
    stock: Math.max(
      1,
      Number(
        item?.availableStock ??
        variant?.stock ??
        cartProduct?.stock ??
        cartProduct?.stockQuantity ??
        item?.stock ??
        99
      )
    ),
  };
}

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    selectedProduct: product,
    products: allProducts,
    detailsLoading,
  } = useSelector((state) => state.products);

  const { items: wishlistItems } = useSelector(
    (state) => state.wishlist
  );

  const { isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const [quantity, setQuantity] = useState(1);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [banner, setBanner] = useState(null);

  const [miniCartItems, setMiniCartItems] = useState([]);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedToBag, setAddedToBag] = useState(false);
  const [updatingMiniCartId, setUpdatingMiniCartId] = useState('');

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');

  // Fetch products for related products.
  useEffect(() => {
    if (!Array.isArray(allProducts) || allProducts.length === 0) {
      dispatch(fetchProducts());
    }
  }, [dispatch, allProducts]);

  // Related products: same category first, then other categories.
  const relatedProducts = useMemo(() => {
    if (!product?._id || !Array.isArray(allProducts)) {
      return [];
    }

    const currentId = String(product._id);
    const currentCategory = getCategoryValue(product);

    const availableProducts = allProducts.filter((item) => {
      const itemId = String(item?._id || item?.id || '');

      return (
        itemId &&
        itemId !== currentId &&
        item.isActive !== false &&
        item.status !== 'inactive'
      );
    });

    const sameCategory = availableProducts.filter(
      (item) =>
        currentCategory &&
        getCategoryValue(item) === currentCategory
    );

    const otherCategory = availableProducts.filter(
      (item) =>
        !sameCategory.some(
          (related) =>
            String(related._id || related.id) ===
            String(item._id || item.id)
        )
    );

    return [...sameCategory, ...otherCategory].slice(0, 4);
  }, [product, allProducts]);

  // Only color-size combinations are treated as selectable variants.
  const variants = useMemo(
    () =>
      Array.isArray(product?.variants)
        ? product.variants.filter(
            (variant) =>
              variant?.color &&
              variant?.size &&
              variant?._id
          )
        : [],
    [product?.variants]
  );

  const hasVariants = variants.length > 0;

  const colors = useMemo(() => {
    const uniqueColors = new Map();

    variants.forEach((variant) => {
      const key = variant.color.trim().toLowerCase();

      if (!uniqueColors.has(key)) {
        uniqueColors.set(key, {
          name: variant.color.trim(),
          code: variant.colorCode || '#29231f',
        });
      }
    });

    return Array.from(uniqueColors.values());
  }, [variants]);

  const availableSizes = useMemo(() => {
    if (!selectedColor) return [];

    return variants
      .filter(
        (variant) =>
          variant.color.trim().toLowerCase() ===
          selectedColor.trim().toLowerCase()
      )
      .map((variant) => variant.size.trim())
      .filter((size, index, list) => list.indexOf(size) === index);
  }, [variants, selectedColor]);

  const selectedVariant = useMemo(
    () =>
      variants.find(
        (variant) =>
          variant.color.trim().toLowerCase() ===
            selectedColor.trim().toLowerCase() &&
          variant.size.trim().toLowerCase() ===
            selectedSize.trim().toLowerCase()
      ) || null,
    [variants, selectedColor, selectedSize]
  );

  // Select first available color and size whenever product changes.
  useEffect(() => {
    if (!hasVariants) {
      setSelectedColor('');
      setSelectedSize('');
      return;
    }

    const firstVariant = variants.find(
      (variant) => Number(variant.stock || 0) > 0
    ) || variants[0];

    setSelectedColor(firstVariant.color);
    setSelectedSize(firstVariant.size);
    setQuantity(1);
    setAddedToBag(false);
  }, [product?._id, variants, hasVariants]);

  // Fetch product banner.
  const fetchBanner = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'product' },
      });

      const banners = getBannerList(response);
      setBanner(banners[0] || null);
    } catch (error) {
      console.error('Failed to fetch product banner:', error);
      setBanner(null);
    }
  }, []);

  useEffect(() => {
    fetchBanner();

    const handleFocus = () => fetchBanner();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchBanner();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener(
        'visibilitychange',
        handleVisibility
      );
    };
  }, [fetchBanner]);

  // Fetch product details.
  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(id));
    }

    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [dispatch, id]);

  // Fetch product reviews.
  useEffect(() => {
    const currentProductId = product?._id;

    if (!isValidObjectId(currentProductId)) {
      setReviews([]);
      return;
    }

    let cancelled = false;

    reviewService
      .getProductReviews(currentProductId)
      .then((result) => {
        if (!cancelled) {
          setReviews(result.reviews || result.data?.reviews || []);
        }
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      });

    return () => {
      cancelled = true;
    };
  }, [product?._id]);

  // Reset product-specific states.
  useEffect(() => {
    setQuantity(1);
    setAddedToBag(false);
  }, [id]);

  const productId = String(product?._id || '');

  const isWishlisted = wishlistItems.some((item) => {
    const itemId = item.product?._id || item.product || item._id;
    return String(itemId) === productId;
  });

  const price = Number(
    selectedVariant
      ? selectedVariant.salePrice != null &&
        Number(selectedVariant.salePrice) < Number(selectedVariant.price)
        ? selectedVariant.salePrice
        : selectedVariant.price
      : product?.salePrice != null &&
          Number(product.salePrice) < Number(product.price)
        ? product.salePrice
        : product?.price ?? 0
  );

  const originalPrice = Number(
    selectedVariant?.price ?? product?.price ?? 0
  );

  const stock = Number(
    selectedVariant?.stock ?? product?.stock ?? 0
  );

  const discount =
    originalPrice > price && originalPrice > 0
      ? Math.round(
          ((originalPrice - price) / originalPrice) * 100
        )
      : 0;

  const displayImages =
    selectedVariant?.images?.length > 0
      ? selectedVariant.images
      : product?.images || [];

  const bannerImage = getBannerImage(banner);
  const mobileImage = getBannerImage({
    image: banner?.mobileImage,
  });

  // Color selection.
  const handleColorSelect = (color) => {
    setSelectedColor(color);

    const colorVariants = variants.filter(
      (variant) =>
        variant.color.trim().toLowerCase() ===
        color.trim().toLowerCase()
    );

    const currentSizeAvailable = colorVariants.some(
      (variant) =>
        variant.size.trim().toLowerCase() ===
        selectedSize.trim().toLowerCase()
    );

    const nextVariant = currentSizeAvailable
      ? colorVariants.find(
          (variant) =>
            variant.size.trim().toLowerCase() ===
            selectedSize.trim().toLowerCase()
        )
      : colorVariants.find(
          (variant) => Number(variant.stock || 0) > 0
        ) || colorVariants[0];

    setSelectedSize(nextVariant?.size || '');
    setQuantity(1);
    setAddedToBag(false);
  };

  // Size selection.
  const handleSizeSelect = (size) => {
    setSelectedSize(size);
    setQuantity(1);
    setAddedToBag(false);
  };

  // Add product to cart.
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add products to your bag.');
      return;
    }

    if (!product?._id || addingToCart) return;

    if (hasVariants && !selectedVariant) {
      toast.error('Please select a valid color and size.');
      return;
    }

    if (stock <= 0) {
      toast.error('This product is currently out of stock.');
      return;
    }

    const selectedQuantity = Math.min(
      Math.max(1, quantity),
      stock
    );

    const variantId = selectedVariant?._id
      ? String(selectedVariant._id)
      : '';

    const variantKey = `${productId}_${variantId}`;

    const optimisticItem = {
      itemId: '',
      productId,
      variantId,
      name:
        hasVariants && selectedVariant
          ? `${product.name} · ${selectedVariant.color} / ${selectedVariant.size}`
          : product.name || 'Selected product',
      image: getVariantImage(selectedVariant, product),
      price,
      quantity: selectedQuantity,
      stock: Math.max(1, stock),
    };

    setAddedToBag(true);
    setQuantity(1);
    setAddingToCart(true);

    setMiniCartItems((current) => {
      const existingItem = current.find(
        (item) =>
          `${item.productId}_${item.variantId || ''}` === variantKey
      );

      const remainingItems = current.filter(
        (item) =>
          `${item.productId}_${item.variantId || ''}` !== variantKey
      );

      const latestItem = existingItem
        ? {
            ...existingItem,
            ...optimisticItem,
            itemId: existingItem.itemId,
            quantity:
              Number(existingItem.quantity || 0) +
              selectedQuantity,
          }
        : optimisticItem;

      return [latestItem, ...remainingItems];
    });

    try {
      const response = await dispatch(
        addCartItem({
          productId: product._id,
          quantity: selectedQuantity,
          variant: variantId ? { variantId } : {},
        })
      ).unwrap();

      const cart = getCartData(response);

      const cartItems = Array.isArray(cart.items)
        ? cart.items
        : [];

      if (cartItems.length > 0) {
        const mappedItems = cartItems
          .map(mapMiniCartItem)
          .filter((item) => item.productId);

        setMiniCartItems((current) => {
          const latestLocalItem = current.find(
            (item) =>
              `${item.productId}_${item.variantId || ''}` === variantKey
          );

          const latestServerItem = mappedItems.find(
            (item) =>
              `${item.productId}_${item.variantId || ''}` === variantKey
          );

          const latestItem =
            latestServerItem ||
            latestLocalItem ||
            optimisticItem;

          const otherItems = mappedItems.filter(
            (item) =>
              `${item.productId}_${item.variantId || ''}` !== variantKey
          );

          return [
            {
              ...latestItem,
              itemId:
                latestServerItem?.itemId ||
                latestLocalItem?.itemId ||
                '',
            },
            ...otherItems,
          ];
        });
      }

      dispatch(fetchCart()).catch((error) => {
        console.error('Background cart refresh failed:', error);
      });
    } catch (error) {
      setMiniCartItems((current) =>
        current.filter(
          (item) =>
            `${item.productId}_${item.variantId || ''}` !== variantKey
        )
      );

      setAddedToBag(false);

      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to add product.'
      );
    } finally {
      setAddingToCart(false);
    }
  };

  // MiniCart quantity update.
  const handleMiniCartQuantity = async (itemId, change) => {
    const selectedItem = miniCartItems.find(
      (item) => item.itemId === itemId
    );

    if (!selectedItem?.itemId || updatingMiniCartId) return;

    const previousQuantity = Number(
      selectedItem.quantity || 1
    );

    const newQuantity = previousQuantity + change;

    if (newQuantity < 1) return;

    if (newQuantity > selectedItem.stock) {
      toast.error('You have reached the available stock.');
      return;
    }

    setMiniCartItems((current) =>
      current.map((item) =>
        item.itemId === itemId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );

    setUpdatingMiniCartId(itemId);

    try {
      await dispatch(
        updateCartItem({
          itemId,
          quantity: newQuantity,
        })
      ).unwrap();
    } catch (error) {
      setMiniCartItems((current) =>
        current.map((item) =>
          item.itemId === itemId
            ? { ...item, quantity: previousQuantity }
            : item
        )
      );

      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to update quantity.'
      );
    } finally {
      setUpdatingMiniCartId('');
    }
  };

  // Current product wishlist.
  const handleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to use your wishlist.');
      return;
    }

    try {
      if (isWishlisted) {
        await dispatch(removeWishlistItem(product._id)).unwrap();
        toast.success('Removed from wishlist.');
      } else {
        await dispatch(addWishlistItem(product._id)).unwrap();
        toast.success('Added to wishlist.');
      }
    } catch (error) {
      toast.error(error || 'Unable to update wishlist.');
    }
  };

  // Related product wishlist.
  const handleRelatedWishlist = async (relatedProduct) => {
    if (!isAuthenticated) {
      toast.error('Please login to use your wishlist.');
      return;
    }

    const relatedId = String(
      relatedProduct?._id || relatedProduct?.id || ''
    );

    if (!relatedId) return;

    const alreadyWishlisted = wishlistItems.some((item) => {
      const itemId =
        item.product?._id ||
        item.product ||
        item._id;

      return String(itemId) === relatedId;
    });

    try {
      if (alreadyWishlisted) {
        await dispatch(removeWishlistItem(relatedId)).unwrap();
        toast.success('Removed from wishlist.');
      } else {
        await dispatch(addWishlistItem(relatedId)).unwrap();
        toast.success('Added to wishlist.');
      }
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to update wishlist.'
      );
    }
  };

  const handleReviewSubmit = async ({ rating, comment }) => {
    if (!isAuthenticated) {
      toast.error('Please login to submit a review.');
      return;
    }

    const currentProductId = product?._id;

    if (!isValidObjectId(currentProductId)) {
      toast.error(
        'Invalid product ID. Please reload the product page.'
      );
      return;
    }

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      toast.error('Please select a valid rating.');
      return;
    }

    if (!comment?.trim()) {
      toast.error('Please write your review.');
      return;
    }

    setReviewLoading(true);

    try {
      const result = await reviewService.createReview({
        productId: String(currentProductId),
        rating: Number(rating),
        comment: comment.trim(),
      });

      toast.success(
        result.message ||
        'Review submitted and awaiting approval.'
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        'Unable to submit review.'
      );

      throw error;
    } finally {
      setReviewLoading(false);
    }
  };

  if (detailsLoading) {
    return <Loader fullScreen label="Loading product..." />;
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-24 text-center">
        <h1 className="text-2xl font-light">
          Product not found
        </h1>

        <Link
          to="/shop"
          className="mt-6 inline-block border-b border-neutral-900 pb-1 text-sm"
        >
          Return to shop
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-10 lg:px-16">

        {/* Dynamic Product Banner */}
        <section className="relative mb-8 min-h-[180px] overflow-hidden rounded-2xl border border-[#e9e4dc] bg-[#25231f] shadow-[0_15px_45px_rgba(41,35,31,0.08)] sm:min-h-[210px] md:min-h-[240px]">
          {bannerImage && (
            <>
              {mobileImage ? (
                <picture>
                  <source
                    media="(max-width: 767px)"
                    srcSet={mobileImage}
                  />
                  <img
                    src={bannerImage}
                    alt={banner?.title || 'MAISON product collection'}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </picture>
              ) : (
                <img
                  src={bannerImage}
                  alt={banner?.title || 'MAISON product collection'}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
            </>
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-[#191816]/90 via-[#191816]/65 to-[#191816]/20" />
          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/20" />

          <div className="relative flex min-h-[180px] items-center px-6 py-8 sm:min-h-[210px] sm:px-10 md:min-h-[240px] md:px-12">
            <div className="max-w-xl text-white">
              <p className="text-[9px] font-semibold tracking-[0.35em] text-[#d8b58d] sm:text-[10px]">
                MAISON / THE COLLECTION
              </p>

              <h2 className="mt-3 font-serif text-2xl font-normal leading-tight sm:text-3xl md:text-4xl">
                {banner?.title || 'Discover the Details'}
              </h2>

              <p className="mt-2 max-w-md text-xs leading-6 text-white/75 sm:text-sm">
                {banner?.subtitle ||
                  'Thoughtfully selected pieces, designed for everyday living.'}
              </p>
            </div>
          </div>
        </section>

        {/* Breadcrumb */}
        <div className="mb-7 text-xs text-neutral-500">
          <Link to="/" className="hover:text-neutral-900">
            Home
          </Link>
          {' / '}
          <Link to="/shop" className="hover:text-neutral-900">
            Shop
          </Link>
          {' / '}
          <span className="text-neutral-900">
            {product.name}
          </span>
        </div>

        {/* Product Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 xl:gap-3 items-start">

     {/* Product Gallery */}
<div className="mx-auto w-full max-w-[480px] h-[500px] lg:mx-0">
  <ProductGallery
    images={displayImages}
    productName={product.name}
  />
</div>

          <div className="py-2 lg:py-4">
            {product.brand && (
              <p className="mb-3 text-[10px] tracking-[0.3em] text-neutral-500">
                {product.brand}
              </p>
            )}

            <h1 className="text-2xl font-light leading-tight tracking-wide sm:text-3xl">
              {product.name}
            </h1>

            {/* Pricing */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="text-xl font-medium">
                {formatPrice(price)}
              </span>

              {originalPrice > price && (
                <>
                  <span className="text-sm text-neutral-400 line-through">
                    {formatPrice(originalPrice)}
                  </span>

                  <span className="text-xs font-medium text-green-700">
                    {discount}% OFF
                  </span>
                </>
              )}
            </div>

            <div className="my-6 border-y border-neutral-200 py-5">
              <p className="text-sm leading-7 text-neutral-600">
                {product.description ||
                  'Discover the details of this MAISON collection piece.'}
              </p>
            </div>

            {/* Color selector */}
            {hasVariants && (
              <div className="mb-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Palette size={15} className="text-[#a37547]" />
                    <p className="text-xs font-semibold tracking-widest">
                      COLOR
                    </p>
                  </div>

                  <span className="text-xs text-neutral-500">
                    {selectedColor || 'Select color'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-3">
                  {colors.map((color) => {
                    const active =
                      selectedColor.toLowerCase() ===
                      color.name.toLowerCase();

                    const colorAvailable = variants.some(
                      (variant) =>
                        variant.color.toLowerCase() ===
                          color.name.toLowerCase() &&
                        Number(variant.stock || 0) > 0
                    );

                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => handleColorSelect(color.name)}
                        disabled={!colorAvailable}
                        title={color.name}
                        aria-label={`Select ${color.name}`}
                        aria-pressed={active}
                        className={`group flex h-10 w-10 items-center justify-center rounded-full border-2 transition ${
                          active
                            ? 'border-[#a37547] ring-2 ring-[#a37547]/15'
                            : 'border-transparent hover:border-[#d8c7b4]'
                        } disabled:cursor-not-allowed disabled:opacity-30`}
                      >
                        <span
                          className="h-6 w-6 rounded-full border border-black/10"
                          style={{ backgroundColor: color.code }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size selector */}
            {hasVariants && (
              <div className="mb-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ruler size={15} className="text-[#a37547]" />
                    <p className="text-xs font-semibold tracking-widest">
                      SIZE
                    </p>
                  </div>

                  <span className="text-xs text-neutral-500">
                    {selectedSize || 'Select size'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((size) => {
                    const sizeVariant = variants.find(
                      (variant) =>
                        variant.color.toLowerCase() ===
                          selectedColor.toLowerCase() &&
                        variant.size.toLowerCase() ===
                          size.toLowerCase()
                    );

                    const sizeAvailable =
                      Number(sizeVariant?.stock || 0) > 0;

                    const active =
                      selectedSize.toLowerCase() ===
                      size.toLowerCase();

                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => handleSizeSelect(size)}
                        disabled={!sizeAvailable}
                        aria-pressed={active}
                        className={`min-w-14 rounded-lg border px-4 py-3 text-xs font-semibold transition ${
                          active
                            ? 'border-[#29231f] bg-[#29231f] text-white'
                            : 'border-neutral-300 bg-white text-neutral-700 hover:border-[#a37547]'
                        } disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-300 disabled:line-through`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Stock information */}
            <div className="mb-5">
              {!selectedVariant && hasVariants ? (
                <p className="text-xs text-amber-700">
                  Please select a color and size.
                </p>
              ) : stock > 0 ? (
                <p className="text-xs text-green-700">
                  {stock} items available
                </p>
              ) : (
                <p className="text-xs text-red-600">
                  Currently out of stock
                </p>
              )}
            </div>

            {/* Quantity and actions */}
            {stock > 0 && (
              <>
                <div className="mb-6">
                  <p className="mb-3 text-xs font-medium tracking-widest">
                    QUANTITY
                  </p>

                  <div className="inline-flex items-center border border-neutral-300">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((value) => Math.max(1, value - 1))
                      }
                      aria-label="Decrease quantity"
                      disabled={quantity <= 1}
                      className="p-3 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus size={15} />
                    </button>

                    <span className="min-w-10 text-center text-sm">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((value) => Math.min(stock, value + 1))
                      }
                      aria-label="Increase quantity"
                      disabled={quantity >= stock}
                      className="p-3 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={handleAddToCart}
                    fullWidth
                    disabled={
                      addingToCart ||
                      (hasVariants && !selectedVariant)
                    }
                    className={`flex-1 transition-all duration-200 ${
                      addedToBag ? 'bg-[#a37547]' : ''
                    }`}
                    startIcon={
                      addedToBag ? (
                        <Check
                          size={19}
                          strokeWidth={3}
                          className="text-blue-400"
                        />
                      ) : addingToCart ? (
                        <LoaderCircle
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <ShoppingBag size={17} />
                      )
                    }
                  >
                    {addedToBag
                      ? 'ADDED TO BAG'
                      : addingToCart
                        ? 'ADDING...'
                        : 'ADD TO BAG'}
                  </Button>

                  <button
                    type="button"
                    onClick={handleWishlist}
                    aria-label="Toggle wishlist"
                    className="flex h-12 w-12 items-center justify-center border border-neutral-300 transition hover:border-neutral-900"
                  >
                    <Heart
                      size={19}
                      fill={isWishlisted ? 'currentColor' : 'none'}
                      className={isWishlisted ? 'text-red-600' : ''}
                    />
                  </button>
                </div>
              </>
            )}

            <div className="mt-8 space-y-3 border-t border-neutral-200 pt-5 text-xs text-neutral-500">
              <p>Secure checkout and payment options.</p>
              <p>Customer support for order assistance.</p>
            </div>
          </div>
        </div>

        {/* Product Reviews */}
        <div className="mt-16">
          <ProductReviews
            reviews={reviews}
            onSubmitReview={handleReviewSubmit}
            loading={reviewLoading}
          />
        </div>

        {/* You May Also Like */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-[#e9e4dc] pt-12">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#a37547]">
                  MAISON / CURATED FOR YOU
                </p>

                <h2 className="font-serif text-2xl font-normal tracking-wide text-[#191816] sm:text-3xl">
                  You May Also Like
                </h2>

                <p className="mt-2 text-xs text-[#82796f] sm:text-sm">
                  Discover more pieces selected for your collection.
                </p>
              </div>

              <Link
                to="/shop"
                className="border-b border-[#a37547] pb-1 text-[10px] font-semibold tracking-[0.18em] text-[#191816] transition hover:text-[#a37547]"
              >
                VIEW ALL PRODUCTS
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
              {relatedProducts.map((relatedProduct) => {
                const relatedId = String(
                  relatedProduct._id || relatedProduct.id
                );

                const relatedWishlisted = wishlistItems.some((item) => {
                  const itemId =
                    item.product?._id ||
                    item.product ||
                    item._id;

                  return String(itemId) === relatedId;
                });

                return (
                  <ProductCard
                    key={relatedId}
                    product={relatedProduct}
                    isWishlisted={relatedWishlisted}
                    onToggleWishlist={handleRelatedWishlist}
                    onAddToCart={(item) => {
                      navigate(`/product/${item._id || item.id}`);
                    }}
                  />
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Shared MAISON MiniCart */}
      <MiniCart
        items={miniCartItems}
        onClose={() => setMiniCartItems([])}
        onQuantityChange={handleMiniCartQuantity}
        onViewBag={() => navigate('/cart')}
        updatingItemId={updatingMiniCartId}
      />
    </>
  );
}

export default ProductDetails;
