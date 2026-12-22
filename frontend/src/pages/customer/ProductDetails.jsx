
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  LoaderCircle,
  Check,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';

import ProductGallery from '../../components/product/ProductGallery';
import ProductReviews from '../../components/product/ProductReviews';
import MiniCart from '../../components/cart/MiniCart';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

import {
  fetchProductById,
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
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80'
  );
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

  return {
    itemId: String(getCartItemId(item) || ''),
    productId: getCartProductId(item),
    name: cartProduct?.name || cartProduct?.title || 'Selected product',
    image: getProductImage(cartProduct),
    price: Number(
      item?.unitPrice ??
      item?.price ??
      cartProduct?.salePrice ??
      cartProduct?.price ??
      0
    ),
    quantity: Number(item?.quantity || item?.qty || 1),
    stock: Math.max(
      1,
      Number(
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

  const { selectedProduct: product, detailsLoading } = useSelector(
    (state) => state.products
  );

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

  const price = Number(product?.salePrice ?? product?.price ?? 0);
  const originalPrice = Number(product?.price ?? 0);
  const stock = Number(product?.stock ?? 0);

  const bannerImage = getBannerImage(banner);
  const mobileImage = getBannerImage({
    image: banner?.mobileImage,
  });

  // Add product and always place the latest product at the top.
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add products to your bag.');
      return;
    }

    if (!product?._id || addingToCart) return;

    if (stock <= 0) {
      toast.error('This product is currently out of stock.');
      return;
    }

    const selectedQuantity = Math.min(
      Math.max(1, quantity),
      stock
    );

    const optimisticItem = {
      itemId: '',
      productId,
      name: product.name || 'Selected product',
      image: getProductImage(product),
      price,
      quantity: selectedQuantity,
      stock: Math.max(1, stock),
    };

    setAddedToBag(true);
    setQuantity(1);
    setAddingToCart(true);

    // Immediately move the newly added product to first position.
    setMiniCartItems((current) => {
      const existingItem = current.find(
        (item) => String(item.productId) === productId
      );

      const remainingItems = current.filter(
        (item) => String(item.productId) !== productId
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

        // Preserve latest added product at the top.
        setMiniCartItems((current) => {
          const latestLocalItem = current.find(
            (item) => String(item.productId) === productId
          );

          const latestServerItem = mappedItems.find(
            (item) => String(item.productId) === productId
          );

          const latestItem =
            latestServerItem ||
            latestLocalItem ||
            optimisticItem;

          const otherItems = mappedItems.filter(
            (item) => String(item.productId) !== productId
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

      // Refresh Redux cart in background.
      // Do not replace MiniCart order with this response.
      dispatch(fetchCart()).catch((error) => {
        console.error('Background cart refresh failed:', error);
      });

    } catch (error) {
      setMiniCartItems((current) =>
        current.filter(
          (item) => String(item.productId) !== productId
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

  // Optimistic MiniCart quantity update.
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

    // Update UI immediately.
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
      // Restore quantity if API request fails.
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
        <section className="relative mb-8 min-h-[220px] overflow-hidden rounded-2xl border border-[#e9e4dc] bg-[#25231f] shadow-[0_15px_45px_rgba(41,35,31,0.08)] sm:min-h-[270px] md:min-h-[310px]">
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

          <div className="relative flex min-h-[220px] items-center px-7 py-10 sm:min-h-[270px] sm:px-12 md:min-h-[310px] md:px-14">
            <div className="max-w-xl text-white">
              <p className="text-[9px] font-semibold tracking-[0.35em] text-[#d8b58d] sm:text-[10px]">
                MAISON / THE COLLECTION
              </p>

              <h2 className="mt-4 font-serif text-3xl font-normal leading-tight sm:text-4xl md:text-5xl">
                {banner?.title || 'Discover the Details'}
              </h2>

              <p className="mt-3 max-w-md text-xs leading-6 text-white/75 sm:text-sm">
                {banner?.subtitle ||
                  'Thoughtfully selected pieces, designed for everyday living.'}
              </p>
            </div>
          </div>
        </section>

        {/* Breadcrumb */}
        <div className="mb-8 text-xs text-neutral-500">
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
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <ProductGallery
            images={product.images || []}
            productName={product.name}
          />

          <div className="py-2 lg:py-8">
            {product.brand && (
              <p className="mb-3 text-[10px] tracking-[0.3em] text-neutral-500">
                {product.brand}
              </p>
            )}

            <h1 className="text-3xl font-light leading-tight tracking-wide sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-6 flex items-center gap-3">
              <span className="text-xl font-medium">
                {formatPrice(price)}
              </span>

              {originalPrice > price && (
                <>
                  <span className="text-sm text-neutral-400 line-through">
                    {formatPrice(originalPrice)}
                  </span>

                  <span className="text-xs text-green-700">
                    {Math.round(
                      ((originalPrice - price) / originalPrice) * 100
                    )}% OFF
                  </span>
                </>
              )}
            </div>

            <div className="my-8 border-y border-neutral-200 py-6">
              <p className="text-sm leading-7 text-neutral-600">
                {product.description ||
                  'Discover the details of this MAISON collection piece.'}
              </p>
            </div>

            <p
              className={`mb-6 text-xs ${
                stock > 0 ? 'text-green-700' : 'text-red-600'
              }`}
            >
              {stock > 0
                ? `${stock} items available`
                : 'Currently out of stock'}
            </p>

            {stock > 0 && (
              <>
                <div className="mb-7">
                  <p className="mb-3 text-xs font-medium tracking-widest">
                    QUANTITY
                  </p>

                  <div className="inline-flex items-center border border-neutral-300">
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((value) =>
                          Math.max(1, value - 1)
                        )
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
                        setQuantity((value) =>
                          Math.min(stock, value + 1)
                        )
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
                    disabled={addingToCart}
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
                      className={
                        isWishlisted ? 'text-red-600' : ''
                      }
                    />
                  </button>
                </div>
              </>
            )}

            <div className="mt-10 space-y-3 border-t border-neutral-200 pt-6 text-xs text-neutral-500">
              <p>Secure checkout and payment options.</p>
              <p>Customer support for order assistance.</p>
            </div>
          </div>
        </div>

        {/* Product Reviews */}
        <div className="mt-20">
          <ProductReviews
            reviews={reviews}
            onSubmitReview={handleReviewSubmit}
            loading={reviewLoading}
          />
        </div>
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
