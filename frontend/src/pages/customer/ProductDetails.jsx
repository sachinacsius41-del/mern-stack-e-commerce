
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  ArrowRight,
  X,
  Check,
  LoaderCircle,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';

import ProductGallery from '../../components/product/ProductGallery';
import ProductReviews from '../../components/product/ProductReviews';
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

  return String(
    product?._id ||
    product?.id ||
    item?.productId?._id ||
    item?.productId ||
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

  // Mini cart state
  const [miniCart, setMiniCart] = useState(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const [updatingMiniCart, setUpdatingMiniCart] = useState(false);

  // Fetch product page banner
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

  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(id));
    }

    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [dispatch, id]);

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

  // Close mini cart when product changes
  useEffect(() => {
    setMiniCart(null);
    setQuantity(1);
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

  // Add product to cart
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

    setAddingToCart(true);

    try {
      await dispatch(
        addCartItem({
          productId: product._id,
          quantity: selectedQuantity,
        })
      ).unwrap();

      // Fetch populated cart so we can get the actual cart item ID.
      const cartResponse = await dispatch(fetchCart()).unwrap();
      const cart = getCartData(cartResponse);
      const cartItems = Array.isArray(cart.items) ? cart.items : [];

      const cartItem = cartItems.find(
        (item) => getCartProductId(item) === productId
      );

      const itemId = getCartItemId(cartItem);

      const cartProduct = cartItem?.product || product;

      const unitPrice = Number(
        cartItem?.unitPrice ??
        cartItem?.price ??
        cartProduct?.salePrice ??
        cartProduct?.price ??
        price
      );

      const currentQuantity = Number(
        cartItem?.quantity || selectedQuantity
      );

      setMiniCart({
        itemId,
        productId,
        name: cartProduct?.name || product.name,
        image: getProductImage(product),
        price: unitPrice,
        quantity: currentQuantity,
        stock: Number(cartProduct?.stock ?? stock),
      });

      // Reset product page quantity
      setQuantity(1);
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to add product.'
      );
    } finally {
      setAddingToCart(false);
    }
  };

  // Change mini cart quantity and update backend
  const handleMiniCartQuantity = async (change) => {
    if (!miniCart?.itemId || updatingMiniCart) return;

    const newQuantity = miniCart.quantity + change;

    if (newQuantity < 1) return;

    if (newQuantity > miniCart.stock) {
      toast.error('You have reached the available stock.');
      return;
    }

    setUpdatingMiniCart(true);

    try {
      await dispatch(
        updateCartItem({
          itemId: miniCart.itemId,
          quantity: newQuantity,
        })
      ).unwrap();

      setMiniCart((current) =>
        current
          ? {
              ...current,
              quantity: newQuantity,
            }
          : null
      );
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to update quantity.'
      );
    } finally {
      setUpdatingMiniCart(false);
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
      toast.error('Invalid product ID. Please reload the product page.');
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
        result.message || 'Review submitted and awaiting approval.'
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
        <h1 className="text-2xl font-light">Product not found</h1>

        <Link
          to="/shop"
          className="mt-6 inline-block border-b border-neutral-900 pb-1 text-sm"
        >
          Return to shop
        </Link>
      </div>
    );
  }

  const miniCartSubtotal = miniCart
    ? miniCart.price * miniCart.quantity
    : 0;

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
          <span className="text-neutral-900">{product.name}</span>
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
                    className="flex-1"
                    startIcon={
                      addingToCart ? (
                        <LoaderCircle size={17} className="animate-spin" />
                      ) : (
                        <ShoppingBag size={17} />
                      )
                    }
                  >
                    {addingToCart ? 'ADDING...' : 'ADD TO BAG'}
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

      {/* MAISON Bottom Mini Cart */}
      {miniCart && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] px-3 pb-3 sm:px-6 sm:pb-5">
          <div className="pointer-events-auto mx-auto max-w-2xl overflow-hidden rounded-2xl border border-[#e9e4dc] bg-white shadow-[0_-12px_55px_rgba(25,24,22,0.16)]">

            {/* Success Header */}
            <div className="flex items-center justify-between border-b border-[#eee9e2] bg-[#f8f6f1] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#a37547] text-white">
                  <Check size={14} strokeWidth={2.5} />
                </span>

                <div>
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[#29231f]">
                    ADDED TO YOUR BAG
                  </p>
                  <p className="mt-0.5 text-[10px] text-neutral-500">
                    Your selection is ready.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMiniCart(null)}
                aria-label="Close mini cart"
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 transition hover:bg-white hover:text-neutral-900"
              >
                <X size={17} />
              </button>
            </div>

            {/* Product Row */}
            <div className="flex gap-3 p-4 sm:gap-5 sm:p-5">
              <div className="h-[82px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-[#f5f3ef] sm:h-24 sm:w-20">
                <img
                  src={miniCart.image}
                  alt={miniCart.name}
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.src =
                      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80';
                  }}
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-medium leading-5 text-[#29231f]">
                  {miniCart.name}
                </p>

                <p className="mt-1.5 text-sm font-semibold text-[#a37547]">
                  {formatPrice(miniCart.price)}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  {/* Quantity Control */}
                  <div className="inline-flex h-9 items-center rounded-lg border border-[#e5dfd6] bg-white">
                    <button
                      type="button"
                      onClick={() => handleMiniCartQuantity(-1)}
                      disabled={
                        updatingMiniCart ||
                        miniCart.quantity <= 1 ||
                        !miniCart.itemId
                      }
                      aria-label="Decrease cart quantity"
                      className="flex h-9 w-9 items-center justify-center text-neutral-700 transition hover:bg-[#f8f6f1] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      {updatingMiniCart ? (
                        <LoaderCircle
                          size={14}
                          className="animate-spin"
                        />
                      ) : (
                        <Minus size={14} />
                      )}
                    </button>

                    <span className="min-w-8 text-center text-xs font-semibold tabular-nums">
                      {miniCart.quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleMiniCartQuantity(1)}
                      disabled={
                        updatingMiniCart ||
                        miniCart.quantity >= miniCart.stock ||
                        !miniCart.itemId
                      }
                      aria-label="Increase cart quantity"
                      className="flex h-9 w-9 items-center justify-center text-neutral-700 transition hover:bg-[#f8f6f1] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-[9px] tracking-[0.12em] text-neutral-400">
                      SUBTOTAL
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#29231f] tabular-nums">
                      {formatPrice(miniCartSubtotal)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-[#eee9e2] px-4 py-3 sm:px-5">
              <button
                type="button"
                onClick={() => setMiniCart(null)}
                className="text-[10px] font-semibold tracking-[0.13em] text-neutral-500 transition hover:text-neutral-900"
              >
                CONTINUE SHOPPING
              </button>

              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#29231f] px-5 text-[10px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#a37547] sm:px-6"
              >
                <ShoppingBag size={15} />
                VIEW BAG
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ProductDetails;
