import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';

import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';

import {
  fetchWishlist,
  removeWishlistItem,
} from '../../store/slices/wishlistSlice';

import formatCurrency from '../../utils/formatCurrency';
import { getProductImage } from '../../utils/getImageUrl';
import api from '../../store/api/apiSlice';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85';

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
        banner?.isActive !== false &&
        getBannerImage(banner)
    )
    .sort(
      (a, b) =>
        (Number(a.sortOrder) || 0) -
        (Number(b.sortOrder) || 0)
    );
}

function Wishlist() {
  const dispatch = useDispatch();

  const [removingId, setRemovingId] = useState(null);
  const [banner, setBanner] = useState(null);

  const {
    items = [],
    loading,
    error,
  } = useSelector((state) => state.wishlist);

  // Fetch dynamic wishlist banner.
  const fetchBanner = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: {
          position: 'wishlist',
        },
      });

      const banners = getBannerList(response);

      setBanner(banners[0] || null);
    } catch (error) {
      console.error('Failed to fetch wishlist banner:', error);
      setBanner(null);
    }
  }, []);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  useEffect(() => {
    fetchBanner();

    const handleFocus = () => {
      fetchBanner();
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchBanner();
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
  }, [fetchBanner]);

  // Remove saved product.
  const handleRemove = async (productId) => {
    if (!productId || removingId) return;

    setRemovingId(productId);

    try {
      await dispatch(
        removeWishlistItem(productId)
      ).unwrap();

      toast.success('Removed from wishlist.');
    } catch (err) {
      const message =
        typeof err === 'string'
          ? err
          : err?.message || 'Unable to remove item.';

      toast.error(message);
    } finally {
      setRemovingId(null);
    }
  };

  // Support populated product objects and direct products.
  const products = (Array.isArray(items) ? items : [])
    .map((item) =>
      item?.product && typeof item.product === 'object'
        ? item.product
        : item
    )
    .filter((product) => product?._id);

  const bannerImage = getBannerImage(banner);

  const mobileImage = getBannerImage({
    image: banner?.mobileImage,
  });

  const bannerTitle = banner?.title || 'My Wishlist';

  const bannerSubtitle =
    banner?.subtitle ||
    'Your personal collection of favourite pieces, saved for whenever you are ready.';

  const errorMessage =
    typeof error === 'string'
      ? error
      : error?.message || 'Please try again.';

  return (
    <main className="min-h-screen bg-[#f7f5f1] text-[#191816]">
      <div className="mx-auto max-w-[1440px] px-4 pb-14 pt-7 sm:px-8 lg:px-10 lg:pb-20">

        {/* Dynamic Wishlist Banner */}
        <section className="relative mb-9 overflow-hidden rounded-2xl border border-[#e9e4dc] bg-[#25231f] shadow-[0_12px_35px_rgba(41,35,31,0.08)] sm:mb-12">

          {bannerImage && (
            <picture className="absolute inset-0">
              {mobileImage && (
                <source
                  media="(max-width: 767px)"
                  srcSet={mobileImage}
                />
              )}

              <img
                src={bannerImage}
                alt=""
                className="h-full w-full object-cover"
              />
            </picture>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#191816]/95 via-[#191816]/70 to-[#191816]/25" />

          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/15" />

          <div className="relative flex min-h-[190px] items-center px-7 py-10 sm:min-h-[230px] sm:px-12 lg:min-h-[260px] lg:px-16">
            <div className="max-w-xl text-white">

              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#d8b58d]" />

                <p className="text-[10px] font-semibold tracking-[0.25em] text-[#d8b58d]">
                  MAISON / PERSONAL COLLECTION
                </p>
              </div>

              <h1 className="mt-4 font-serif text-4xl font-normal leading-tight sm:text-5xl">
                {bannerTitle}
              </h1>

              <p className="mt-3 max-w-md text-sm leading-6 text-white/80">
                {bannerSubtitle}
              </p>
            </div>
          </div>
        </section>

        {/* Collection Heading */}
        <section className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-[#e5ddd2] pb-6">

          <div>
            <p className="mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#a37547]">
              SAVED COLLECTION
            </p>

            <h2 className="font-serif text-3xl font-normal text-[#191816] sm:text-4xl">
              Your favourites
            </h2>
          </div>

          {!loading && !error && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e5ddd2] bg-white px-4 py-2 text-xs font-medium text-[#766b60] shadow-sm">
              <Heart
                size={15}
                className="text-[#a37547]"
              />

              {products.length}{' '}
              {products.length === 1 ? 'SAVED ITEM' : 'SAVED ITEMS'}
            </div>
          )}
        </section>

        {/* Loading State */}
        {loading && (
          <div
            role="status"
            className="flex min-h-[300px] flex-col items-center justify-center gap-4 rounded-2xl border border-[#e9e4dc] bg-white"
          >
            <LoaderCircle
              size={32}
              className="animate-spin text-[#a37547]"
            />

            <p className="text-xs font-semibold tracking-[0.15em] text-[#817970]">
              LOADING YOUR COLLECTION
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div
            role="alert"
            className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-[#e9e4dc] bg-white px-6 py-14 text-center shadow-[0_10px_35px_rgba(25,24,22,0.04)]"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f5f0e9] text-[#a37547]">
              <RefreshCw size={27} />
            </div>

            <h2 className="mt-5 font-serif text-3xl text-[#191816]">
              Something went wrong
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#817970]">
              {errorMessage}
            </p>

            <button
              type="button"
              onClick={() => dispatch(fetchWishlist())}
              className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-full !bg-[#a37547] px-7 text-xs font-semibold tracking-[0.12em] !text-white shadow-md transition-all duration-300 hover:!bg-[#29231f] hover:!text-white hover:shadow-lg"
            >
              TRY AGAIN
              <ArrowRight size={15} />
            </button>
          </div>
        )}

        {/* Empty Wishlist */}
        {!loading && !error && products.length === 0 && (
          <section className="relative overflow-hidden rounded-2xl border border-[#e9e4dc] bg-white px-6 py-14 text-center shadow-[0_10px_35px_rgba(25,24,22,0.04)] sm:py-20">

            <div className="pointer-events-none absolute left-1/2 top-0 h-px w-32 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#a37547] to-transparent" />

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#e9ddce] bg-gradient-to-br from-[#faf6f0] to-[#efe3d4] text-[#a37547] shadow-sm">
              <Heart
                size={34}
                strokeWidth={1.4}
              />
            </div>

            <p className="mt-7 text-[10px] font-semibold tracking-[0.25em] text-[#a37547]">
              YOUR COLLECTION AWAITS
            </p>

            <h2 className="mt-3 font-serif text-3xl font-normal text-[#191816] sm:text-4xl">
              Your wishlist is empty
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#817970]">
              Discover thoughtfully selected pieces and save
              the ones you love to your personal collection.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-3 rounded-full !bg-[#a37547] px-8 text-xs font-semibold tracking-[0.14em] !text-white shadow-md transition-all duration-300 hover:!bg-[#29231f] hover:!text-white hover:shadow-lg"
            >
              EXPLORE COLLECTION
              <ArrowRight size={16} />
            </Link>
          </section>
        )}

        {/* Wishlist Products */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">

            {products.map((product) => {
              const imageUrl = getProductImage(
                product,
                FALLBACK_IMAGE
              );

              const isRemoving =
                removingId === product._id;

              const hasDiscount =
                product.salePrice != null &&
                product.price != null &&
                Number(product.salePrice) <
                  Number(product.price);

              return (
                <article
                  key={product._id}
                  className="group min-w-0"
                >
                  {/* Product Image */}
                  <div className="relative overflow-hidden rounded-xl border border-[#e9e3da] bg-[#f0ede7] shadow-[0_5px_20px_rgba(25,24,22,0.04)] transition-all duration-300 group-hover:border-[#c7a17e] group-hover:shadow-[0_10px_30px_rgba(25,24,22,0.08)]">

                    <Link
                      to={`/product/${product._id}`}
                      aria-label={`View ${product.name}`}
                      className="block aspect-[3/4] overflow-hidden"
                    >
                      <img
                        src={imageUrl}
                        alt={
                          product.images?.[0]?.alt ||
                          product.name ||
                          'Wishlist product'
                        }
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        onError={(event) => {
                          const image = event.currentTarget;

                          if (
                            image.getAttribute('src') !==
                            FALLBACK_IMAGE
                          ) {
                            image.src = FALLBACK_IMAGE;
                          }
                        }}
                      />
                    </Link>

                    {/* Remove Button */}
                    <button
                      type="button"
                      onClick={() =>
                        handleRemove(product._id)
                      }
                      disabled={Boolean(removingId)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      title="Remove from wishlist"
                      className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#eee9e2] !bg-white !text-[#a34d45] shadow-md transition-all duration-300 hover:!bg-[#a34d45] hover:!text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isRemoving ? (
                        <LoaderCircle
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2
                          size={16}
                          strokeWidth={1.8}
                        />
                      )}
                    </button>
                  </div>

                  {/* Product Information */}
                  <div className="px-0.5 pt-4">
                    <Link
                      to={`/product/${product._id}`}
                      className="block"
                    >
                      <h3 className="line-clamp-2 text-sm font-medium leading-5 text-[#24221f] transition-colors duration-300 group-hover:text-[#a37547]">
                        {product.name}
                      </h3>
                    </Link>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[#191816]">
                        {formatCurrency(
                          hasDiscount
                            ? product.salePrice
                            : product.price
                        )}
                      </p>

                      {hasDiscount && (
                        <p className="text-xs text-[#9b938a] line-through">
                          {formatCurrency(product.price)}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Brand Footer */}
        <div className="mt-12 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-[#d8c7b5]" />

          <p className="text-center text-[9px] font-medium tracking-[0.2em] text-[#a37547]">
            MAISON / PREMIUM COLLECTION
          </p>

          <span className="h-px w-8 bg-[#d8c7b5]" />
        </div>

      </div>
    </main>
  );
}

export default Wishlist;