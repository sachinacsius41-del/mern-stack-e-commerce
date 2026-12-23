
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';

import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ShieldCheck,
  Truck,
  PackageCheck,
  LockKeyhole,
  Sparkles,
  Palette,
  Ruler,
} from 'lucide-react';

import {
  fetchCart,
  updateCartItem,
  removeCartItem,
} from '../../store/slices/cartSlice';

import api from '../../store/api/apiSlice';
import formatCurrency from '../../utils/formatCurrency';
import { getProductImage } from '../../utils/getImageUrl';
import Loader from '../../components/common/Loader';

const FREE_SHIPPING_LIMIT = 2500;

const getBannerList = (response) => {
  if (Array.isArray(response?.data?.banners)) {
    return response.data.banners;
  }

  if (Array.isArray(response?.banners)) {
    return response.banners;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  return [];
};

const getBannerImage = (banner) => {
  if (typeof banner?.image === 'string') {
    return banner.image;
  }

  if (banner?.image && typeof banner.image === 'object') {
    return banner.image.url || '';
  }

  return banner?.imageUrl || '';
};

const getVariantFromCartItem = (item) => {
  if (item?.variant && typeof item.variant === 'object') {
    return item.variant;
  }

  const product = item?.product || {};
  const variantId =
    item?.variantId?._id ||
    item?.variantId ||
    '';

  if (!variantId || !Array.isArray(product.variants)) {
    return {};
  }

  return (
    product.variants.find(
      (variant) => String(variant._id) === String(variantId)
    ) || {}
  );
};

const getVariantImage = (variant, product) => {
  const variantImages = Array.isArray(variant?.images)
    ? variant.images
    : [];

  const firstVariantImage = variantImages.find((image) => {
    if (typeof image === 'string') return image.trim();

    return Boolean(image?.url || image?.secure_url);
  });

  if (typeof firstVariantImage === 'string') {
    return firstVariantImage;
  }

  if (firstVariantImage?.url || firstVariantImage?.secure_url) {
    return firstVariantImage.url || firstVariantImage.secure_url;
  }

  return (
    product?.images?.length
      ? getProductImage(product)
      : getProductImage(product)
  );
};

function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    items = [],
    subtotal = 0,
    loading,
  } = useSelector((state) => state.cart);

  const { isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const [banners, setBanners] = useState([]);
  const [updatingItemId, setUpdatingItemId] = useState(null);
  const [removingItemId, setRemovingItemId] = useState(null);

  // Load cart banners.
  const loadBanners = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'cart' },
      });

      const bannerList = getBannerList(response);

      setBanners(
        bannerList
          .filter(
            (banner) =>
              banner?.isActive !== false &&
              getBannerImage(banner).trim()
          )
          .sort(
            (a, b) =>
              Number(a.sortOrder || 0) -
              Number(b.sortOrder || 0)
          )
      );
    } catch (error) {
      console.error(
        'Cart banners could not be loaded:',
        error
      );

      setBanners([]);
    }
  }, []);

  useEffect(() => {
    loadBanners();

    const handleFocus = () => loadBanners();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadBanners();
      }
    };

    window.addEventListener('focus', handleFocus);

    document.addEventListener(
      'visibilitychange',
      handleVisibility
    );

    return () => {
      window.removeEventListener('focus', handleFocus);

      document.removeEventListener(
        'visibilitychange',
        handleVisibility
      );
    };
  }, [loadBanners]);

  // Initial cart loading.
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [dispatch, isAuthenticated]);

  // Update quantity with stock validation.
  const update = async (item, quantity) => {
    if (
      quantity < 1 ||
      updatingItemId !== null ||
      removingItemId !== null
    ) {
      return;
    }

    const itemId = item._id || item.id;

    if (!itemId) {
      toast.error('Cart item ID is missing.');
      return;
    }

    const variant = getVariantFromCartItem(item);
    const product = item.product || {};

    const availableStock = Number(
      item.availableStock ??
      variant.stock ??
      product.stock ??
      product.stockQuantity ??
      0
    );

    if (quantity > availableStock) {
      toast.error('You have reached the available stock.');
      return;
    }

    try {
      setUpdatingItemId(itemId);

      await dispatch(
        updateCartItem({
          itemId,
          quantity: Number(quantity),
        })
      ).unwrap();

    } catch (error) {
      toast.error(
        error || 'Unable to update quantity.'
      );
    } finally {
      setUpdatingItemId(null);
    }
  };

  // Remove item.
  const remove = async (item) => {
    if (
      updatingItemId !== null ||
      removingItemId !== null
    ) {
      return;
    }

    const itemId = item._id || item.id;

    if (!itemId) {
      toast.error('Cart item ID is missing.');
      return;
    }

    try {
      setRemovingItemId(itemId);

      await dispatch(
        removeCartItem(itemId)
      ).unwrap();

      toast.success('Item removed from your bag.');

    } catch (error) {
      toast.error(
        error || 'Unable to remove item.'
      );
    } finally {
      setRemovingItemId(null);
    }
  };

  const totalItems = items.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  );

  const shippingProgress = Math.min(
    (Number(subtotal) / FREE_SHIPPING_LIMIT) * 100,
    100
  );

  const remainingForFreeShipping = Math.max(
    FREE_SHIPPING_LIMIT - Number(subtotal),
    0
  );

  const heroBanner = banners[0];

  // Authentication screen.
  if (!isAuthenticated) {
    return (
      <main className="maison-page flex min-h-[65vh] items-center justify-center px-5 py-20">
        <section className="maison-card w-full max-w-lg px-7 py-12 text-center sm:px-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f7f2eb] text-[#a37547]">
            <ShoppingBag size={32} strokeWidth={1.3} />
          </div>

          <p className="maison-eyebrow mt-7">
            YOUR MAISON BAG
          </p>

          <h1 className="maison-heading mt-3 text-3xl text-[#29241f]">
            Your bag awaits
          </h1>

          <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-[#948c82]">
            Sign in to view your shopping bag and continue
            with your favourite selections.
          </p>

          <Link
            to="/login"
            className="maison-btn-primary mt-8 w-full sm:w-auto"
          >
            SIGN IN TO CONTINUE
            <ArrowRight size={15} />
          </Link>

          <p className="mt-6 text-xs text-[#948c82]">
            New to MAISON?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#a37547] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </section>
      </main>
    );
  }

  // Initial cart loading.
  if (loading && !items.length) {
    return <Loader fullScreen />;
  }

  return (
    <main className="maison-page">

      {/* CART BANNER */}

      <section className="mx-auto w-full max-w-[1500px] px-4 pb-8 pt-7 sm:px-6 sm:pb-10 sm:pt-10 lg:px-10">
        <div className="relative mx-auto min-h-[340px] w-full max-w-[1420px] overflow-hidden rounded-2xl border border-[#e8e0d5] bg-[#191816] shadow-[0_18px_50px_rgba(37,31,25,0.10)] sm:min-h-[410px] lg:min-h-[470px]">

          {heroBanner && (
            <picture className="absolute inset-0">
              {heroBanner.mobileImage && (
                <source
                  media="(max-width: 767px)"
                  srcSet={heroBanner.mobileImage}
                />
              )}

              <img
                src={getBannerImage(heroBanner)}
                alt={heroBanner.title || 'MAISON Shopping Bag'}
                className="h-full w-full object-cover object-center"
                fetchPriority="high"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </picture>
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/10" />

          <div className="absolute inset-0 bg-black/10" />

          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/25 sm:inset-5" />

          <div className="relative z-10 flex min-h-[340px] flex-col justify-center px-8 py-16 text-white sm:min-h-[410px] sm:px-14 lg:min-h-[470px] lg:px-20">

            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#d0a77c]" />

              <span className="text-[9px] font-medium uppercase tracking-[0.45em] text-white/85 sm:text-[10px]">
                The MAISON collection
              </span>
            </div>

            <h1 className="max-w-3xl font-serif text-5xl font-light leading-[1.08] tracking-wide sm:text-6xl lg:text-8xl">
              {heroBanner?.title?.trim() || 'Shopping Bag'}
            </h1>

            <div className="my-7 h-px w-16 bg-[#c49a70]" />

            <p className="max-w-xl text-sm leading-7 text-white/85 sm:text-base">
              {heroBanner?.subtitle?.trim() ||
                'Your selected pieces, thoughtfully gathered in one place. Review your favourites and continue your MAISON experience.'}
            </p>

            <div className="mt-9 flex items-center gap-3">
              <span className="h-px w-7 bg-white/60" />

              <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-white/85">
                Thoughtful essentials. Timeless design.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* PAGE HEADING */}

      <section className="border-b border-[#e9e4dc] bg-white">
        <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12">

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="maison-eyebrow">
                MAISON / YOUR SELECTION
              </p>

              <h2 className="maison-heading mt-3 text-3xl text-[#29241f] sm:text-4xl">
                Shopping Bag
              </h2>

              <p className="mt-3 text-sm text-[#948c82]">
                Review your selections and prepare for something special.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#948c82]">
              <ShoppingBag
                size={16}
                className="text-[#a37547]"
              />
              {totalItems} {totalItems === 1 ? 'ITEM' : 'ITEMS'}
            </div>
          </div>

          <div className="mt-9 flex max-w-md items-center gap-3">

            <div className="flex items-center gap-2 text-[#a37547]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f4ede5]">
                <ShoppingBag size={14} />
              </span>

              <span className="text-[10px] font-bold tracking-wider">
                BAG
              </span>
            </div>

            <div className="h-px flex-1 bg-[#e9e4dc]" />

            <div className="flex items-center gap-2 text-[#aaa198]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e9e4dc]">
                <Truck size={14} />
              </span>

              <span className="text-[10px] font-semibold tracking-wider">
                DELIVERY
              </span>
            </div>

            <div className="h-px flex-1 bg-[#e9e4dc]" />

            <div className="flex items-center gap-2 text-[#aaa198]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e9e4dc]">
                <LockKeyhole size={13} />
              </span>

              <span className="text-[10px] font-semibold tracking-wider">
                PAYMENT
              </span>
            </div>

          </div>
        </div>
      </section>

      {/* EMPTY CART */}

      {!items.length ? (
        <section className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
          <div className="maison-card mx-auto max-w-xl px-6 py-14 text-center sm:px-12">

            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#f7f2eb]">
              <ShoppingBag
                size={39}
                strokeWidth={1.2}
                className="text-[#a37547]"
              />
            </div>

            <p className="maison-eyebrow mt-8">
              A LITTLE SOMETHING IS MISSING
            </p>

            <h2 className="maison-heading mt-3 text-3xl text-[#29241f]">
              Your bag is empty
            </h2>

            <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-[#948c82]">
              Discover thoughtfully selected essentials and find
              something that feels like you.
            </p>

            <Link
              to="/shop"
              className="maison-btn-primary mt-8"
            >
              EXPLORE COLLECTION
              <ArrowRight size={15} />
            </Link>

          </div>

          <div className="mt-10 flex items-center justify-center gap-2 text-xs text-[#948c82]">
            <Sparkles
              size={15}
              className="text-[#a37547]"
            />
            Thoughtful essentials. Timeless design.
          </div>
        </section>
      ) : (

        /* CART CONTENT */

        <section className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12">

          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_370px] lg:gap-10">

            {/* CART PRODUCTS */}

            <div>

              <div className="mb-5 flex items-center justify-between">
                <h2 className="maison-heading text-2xl text-[#29241f]">
                  Your selections
                </h2>

                <span className="text-xs text-[#948c82]">
                  {items.length} {items.length === 1 ? 'PRODUCT' : 'PRODUCTS'}
                </span>
              </div>

              <div className="space-y-4">

                {items.map((item) => {
                  const product = item.product || {};
                  const variant = getVariantFromCartItem(item);

                  const productId = product._id || product.id;
                  const itemId = item._id || item.id;

                  const price = Number(
                    item.unitPrice ??
                    item.price ??
                    (
                      variant.salePrice != null &&
                      Number(variant.salePrice) < Number(variant.price)
                        ? variant.salePrice
                        : variant.price
                    ) ??
                    product.salePrice ??
                    product.price ??
                    0
                  );

                  const image =
                    item.image ||
                    getVariantImage(variant, product);

                  const quantity = Number(item.quantity || 1);

                  const availableStock = Number(
                    item.availableStock ??
                    variant.stock ??
                    product.stock ??
                    product.stockQuantity ??
                    0
                  );

                  const color =
                    item.color ||
                    variant.color ||
                    '';

                  const colorCode =
                    item.colorCode ||
                    variant.colorCode ||
                    '';

                  const size =
                    item.size ||
                    variant.size ||
                    '';

                  const isUpdating = updatingItemId === itemId;
                  const isRemoving = removingItemId === itemId;

                  return (
                    <article
                      key={itemId || `${productId}-${variant._id || ''}`}
                      className="maison-card group flex gap-4 p-4 transition-all duration-300 hover:-translate-y-0.5 sm:gap-6 sm:p-5"
                    >

                      <Link
                        to={`/product/${productId}`}
                        className="h-32 w-24 shrink-0 overflow-hidden rounded-lg bg-[#f4f1ec] sm:h-40 sm:w-32"
                      >
                        <img
                          src={image}
                          alt={product.name || 'Product'}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src =
                              'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85';
                          }}
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col justify-between py-1">

                        <div>

                          <div className="flex items-start justify-between gap-2">

                            <div className="min-w-0">

                              <p className="text-[9px] font-bold tracking-[0.17em] text-[#a37547]">
                                MAISON COLLECTION
                              </p>

                              <Link
                                to={`/product/${productId}`}
                                className="maison-heading mt-2 block text-lg leading-snug text-[#29241f] transition hover:text-[#a37547] sm:text-xl"
                              >
                                {product.name || 'Selected Product'}
                              </Link>

                            </div>

                            <button
                              type="button"
                              onClick={() => remove(item)}
                              disabled={
                                removingItemId !== null ||
                                updatingItemId !== null
                              }
                              aria-label={`Remove ${product.name || 'product'}`}
                              className="rounded-full p-2 text-[#aaa198] transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              {isRemoving ? (
                                <span className="block h-4 w-4 animate-spin rounded-full border-2 border-[#a37547] border-t-transparent" />
                              ) : (
                                <Trash2
                                  size={17}
                                  strokeWidth={1.6}
                                />
                              )}
                            </button>

                          </div>

                          {product.category?.name && (
                            <p className="mt-2 text-xs text-[#948c82]">
                              {product.category.name}
                            </p>
                          )}

                          {/* Selected variant information */}

                          {(color || size) && (
                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">

                              {color && (
                                <div className="flex items-center gap-2 text-xs text-[#81796f]">
                                  <Palette
                                    size={13}
                                    className="text-[#a37547]"
                                  />

                                  {colorCode && (
                                    <span
                                      className="h-3.5 w-3.5 rounded-full border border-black/10"
                                      style={{
                                        backgroundColor: colorCode,
                                      }}
                                    />
                                  )}

                                  <span>
                                    Color: {color}
                                  </span>
                                </div>
                              )}

                              {size && (
                                <div className="flex items-center gap-2 text-xs text-[#81796f]">
                                  <Ruler
                                    size={13}
                                    className="text-[#a37547]"
                                  />

                                  <span>
                                    Size: {size}
                                  </span>
                                </div>
                              )}

                            </div>
                          )}

                          <p className="mt-3 text-sm font-semibold text-[#29241f]">
                            {formatCurrency(price)}
                          </p>

                          {availableStock > 0 && (
                            <p className="mt-1 text-[10px] text-[#948c82]">
                              {availableStock} available
                            </p>
                          )}

                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

                          <div className="inline-flex items-center rounded-lg border border-[#e9e4dc] bg-white">

                            <button
                              type="button"
                              onClick={() =>
                                update(
                                  item,
                                  Math.max(1, quantity - 1)
                                )
                              }
                              disabled={
                                quantity <= 1 ||
                                updatingItemId !== null ||
                                removingItemId !== null
                              }
                              aria-label="Decrease quantity"
                              className="flex h-9 w-9 items-center justify-center text-[#514a42] transition hover:bg-[#f7f5f1] disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <Minus size={13} />
                            </button>

                            <span className="flex min-w-8 items-center justify-center gap-1 text-xs font-semibold tabular-nums text-[#29241f]">
                              {isUpdating && (
                                <span className="h-3 w-3 animate-spin rounded-full border border-[#a37547] border-t-transparent" />
                              )}

                              {quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                update(item, quantity + 1)
                              }
                              disabled={
                                updatingItemId !== null ||
                                removingItemId !== null ||
                                quantity >= availableStock
                              }
                              aria-label="Increase quantity"
                              className="flex h-9 w-9 items-center justify-center text-[#514a42] transition hover:bg-[#f7f5f1] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Plus size={13} />
                            </button>

                          </div>

                          <p className="text-xs font-semibold text-[#29241f]">
                            {formatCurrency(price * quantity)}
                          </p>

                        </div>

                      </div>
                    </article>
                  );
                })}

              </div>

              <Link
                to="/shop"
                className="mt-7 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#8f623b] transition hover:gap-3"
              >
                <ArrowLeft size={15} />
                CONTINUE SHOPPING
              </Link>

            </div>

            {/* ORDER SUMMARY */}

            <aside className="maison-card sticky top-28 overflow-hidden">

              <div className="border-b border-[#eee9e1] px-6 py-6">
                <p className="maison-eyebrow">
                  YOUR ORDER
                </p>

                <h2 className="maison-heading mt-2 text-2xl text-[#29241f]">
                  Order Summary
                </h2>
              </div>

              <div className="p-6">

                <div className="rounded-xl bg-[#f8f5f0] p-4">

                  <div className="flex items-center gap-2">
                    <Truck
                      size={17}
                      className="text-[#a37547]"
                    />

                    <p className="text-xs font-semibold text-[#514a42]">
                      {remainingForFreeShipping === 0
                        ? 'You have unlocked free shipping!'
                        : `Add ${formatCurrency(remainingForFreeShipping)} for free shipping`}
                    </p>
                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e8dfd3]">
                    <div
                      className="h-full rounded-full bg-[#a37547] transition-all duration-500"
                      style={{
                        width: `${shippingProgress}%`,
                      }}
                    />
                  </div>

                  <p className="mt-2 text-[10px] text-[#948c82]">
                    Free shipping on orders over ₹2,500.
                  </p>

                </div>

                <div className="mt-7 space-y-4">

                  <div className="flex justify-between text-sm">
                    <span className="text-[#81796f]">
                      Subtotal ({totalItems} items)
                    </span>

                    <span className="font-semibold text-[#29241f]">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#81796f]">
                      Shipping
                    </span>

                    <span className="text-xs font-medium text-[#a37547]">
                      {remainingForFreeShipping === 0
                        ? 'FREE'
                        : 'Calculated at checkout'}
                    </span>
                  </div>

                  <p className="text-[11px] leading-5 text-[#948c82]">
                    Applicable discounts and final delivery charges are
                    confirmed during checkout.
                  </p>

                </div>

                <div className="maison-divider my-6" />

                <div className="flex items-center justify-between gap-3">

                  <span className="text-sm font-semibold text-[#29241f]">
                    Estimated total
                  </span>

                  <span className="maison-heading text-2xl text-[#29241f]">
                    {formatCurrency(subtotal)}
                  </span>

                </div>

                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="maison-btn-primary mt-7 w-full py-4"
                >
                  PROCEED TO CHECKOUT
                  <ArrowRight size={16} />
                </button>

                <div className="mt-5 flex items-center justify-center gap-2 text-[10px] text-[#948c82]">
                  <LockKeyhole
                    size={13}
                    className="text-[#a37547]"
                  />
                  SECURE CHECKOUT
                </div>

                <div className="mt-6 border-t border-[#eee9e1] pt-5">

                  <div className="flex items-center gap-3">

                    <ShieldCheck
                      size={19}
                      className="shrink-0 text-[#a37547]"
                    />

                    <div>
                      <p className="text-xs font-semibold text-[#514a42]">
                        Shopping with confidence
                      </p>

                      <p className="mt-1 text-[10px] text-[#948c82]">
                        A thoughtful experience from bag to delivery.
                      </p>
                    </div>

                  </div>

                  <div className="mt-4 flex items-center gap-3">

                    <PackageCheck
                      size={19}
                      className="shrink-0 text-[#a37547]"
                    />

                    <div>
                      <p className="text-xs font-semibold text-[#514a42]">
                        Carefully prepared orders
                      </p>

                      <p className="mt-1 text-[10px] text-[#948c82]">
                        Your selections, handled with care.
                      </p>
                    </div>

                  </div>

                </div>

              </div>
            </aside>

          </div>
        </section>
      )}
    </main>
  );
}

export default Cart;
