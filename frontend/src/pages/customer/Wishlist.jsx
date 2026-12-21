
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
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
    .filter((banner) => banner?.isActive !== false && getBannerImage(banner))
    .sort(
      (a, b) =>
        (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0)
    );
}

function Wishlist() {
  const dispatch = useDispatch();

  const [removingId, setRemovingId] = useState(null);
  const [banner, setBanner] = useState(null);

  const { items = [], loading, error } = useSelector(
    (state) => state.wishlist
  );

  // Fetch Wishlist Page banner
  const fetchBanner = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'wishlist' },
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
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [fetchBanner]);

  const handleRemove = async (productId) => {
    if (!productId || removingId) return;

    setRemovingId(productId);

    try {
      await dispatch(removeWishlistItem(productId)).unwrap();
      toast.success('Removed from wishlist.');
    } catch (err) {
      toast.error(err || 'Unable to remove item.');
    } finally {
      setRemovingId(null);
    }
  };

  const products = items
    .map((item) =>
      item.product && typeof item.product === 'object'
        ? item.product
        : item
    )
    .filter((product) => product?._id);

  const bannerImage = getBannerImage(banner);
  const mobileImage = getBannerImage({
    image: banner?.mobileImage,
  });

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-4 py-10 sm:px-8 sm:py-14 lg:px-16">
      <div className="mx-auto max-w-7xl">

        {/* Dynamic Wishlist Banner */}
        <section className="relative mb-9 min-h-[220px] overflow-hidden rounded-2xl border border-[#e9e4dc] bg-[#25231f] shadow-[0_15px_45px_rgba(41,35,31,0.08)] sm:mb-12 sm:min-h-[270px] md:min-h-[310px]">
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
                    alt={banner?.title || 'MAISON wishlist'}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </picture>
              ) : (
                <img
                  src={bannerImage}
                  alt={banner?.title || 'MAISON wishlist'}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
            </>
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-[#191816]/90 via-[#191816]/65 to-[#191816]/20" />

          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/20" />

          <div className="relative flex min-h-[220px] items-center px-7 py-10 sm:min-h-[270px] sm:px-12 md:min-h-[310px] md:px-14">
            <div className="max-w-xl text-white">
              <p className="flex items-center gap-2 text-[9px] font-semibold tracking-[0.35em] text-[#d8b58d] sm:text-[10px]">
                <Heart size={14} />
                MAISON / YOUR PERSONAL COLLECTION
              </p>

              <h1 className="mt-4 font-serif text-3xl font-normal leading-tight sm:text-4xl md:text-5xl">
                {banner?.title || 'My Wishlist'}
              </h1>

              <p className="mt-3 max-w-md text-xs leading-6 text-white/75 sm:text-sm">
                {banner?.subtitle ||
                  'A collection of pieces you love. Keep your favourites close and find them whenever you are ready.'}
              </p>
            </div>
          </div>
        </section>

        {/* Page heading */}
        <section className="mb-9 border-b border-[#e8e1d8] pb-7 sm:mb-12 sm:pb-9">
          <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-[0.24em] text-[#a37547]">
            <Heart size={15} strokeWidth={1.8} />
            <span>YOUR PERSONAL COLLECTION</span>
          </div>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-serif text-4xl tracking-tight text-[#191816] sm:text-5xl">
                My Wishlist
              </h2>

              <p className="mt-3 max-w-md text-sm leading-6 text-[#77716a]">
                A collection of pieces you love. Keep your favourites close
                and find them whenever you are ready.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#e5ddd2] bg-white px-4 py-2 text-xs font-medium text-[#766b60]">
              <Heart size={14} className="text-[#a37547]" />
              {products.length}{' '}
              {products.length === 1 ? 'SAVED ITEM' : 'SAVED ITEMS'}
            </div>
          </div>
        </section>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#e5ddd2] border-t-[#a37547]" />

            <p className="text-xs tracking-[0.15em] text-[#82796f]">
              LOADING YOUR COLLECTION
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-[#eadfd8] bg-white px-6 py-14 text-center shadow-[0_12px_40px_rgba(25,24,22,0.04)]">
            <Heart
              size={34}
              strokeWidth={1.3}
              className="text-[#a37547]"
            />

            <h2 className="mt-5 font-serif text-2xl text-[#191816]">
              Something went wrong
            </h2>

            <p className="mt-2 text-sm text-[#817970]">{error}</p>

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

        {/* Empty wishlist */}
        {!loading && !error && products.length === 0 && (
          <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-[#e9e2d9] bg-white px-6 py-16 text-center shadow-[0_12px_40px_rgba(25,24,22,0.035)] sm:py-20">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#f5f0e9]">
              <ShoppingBag
                size={32}
                strokeWidth={1.3}
                className="text-[#a37547]"
              />
            </div>

            <p className="mt-7 text-[10px] font-semibold tracking-[0.25em] text-[#a37547]">
              YOUR COLLECTION AWAITS
            </p>

            <h2 className="mt-3 font-serif text-3xl text-[#191816]">
              Your wishlist is empty
            </h2>

            <p className="mt-3 max-w-sm text-sm leading-6 text-[#817970]">
              Discover thoughtfully selected pieces and save the ones
              that speak to your style.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-3 rounded-full !bg-[#a37547] px-8 text-xs font-semibold tracking-[0.14em] !text-white shadow-md transition-all duration-300 hover:!bg-[#29231f] hover:!text-white hover:shadow-lg"
            >
              EXPLORE COLLECTION
              <ArrowRight size={16} />
            </Link>
          </div>
        )}

        {/* Wishlist products */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12">
            {products.map((product) => {
              const imageUrl = getProductImage(product, FALLBACK_IMAGE);
              const isRemoving = removingId === product._id;

              return (
                <article key={product._id} className="group min-w-0">
                  <div className="relative overflow-hidden rounded-xl border border-[#e9e3da] bg-[#f0ede7]">
                    <Link
                      to={`/product/${product._id}`}
                      aria-label={`View ${product.name}`}
                      className="block aspect-[3/4] overflow-hidden"
                    >
                      <img
                        src={imageUrl}
                        alt={product.images?.[0]?.alt || product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = FALLBACK_IMAGE;
                        }}
                      />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleRemove(product._id)}
                      disabled={isRemoving}
                      aria-label={`Remove ${product.name} from wishlist`}
                      title="Remove from wishlist"
                      className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#eee9e2] !bg-white !text-[#a34d45] shadow-md transition-all duration-300 hover:!bg-[#a34d45] hover:!text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isRemoving ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#a34d45]/30 border-t-[#a34d45]" />
                      ) : (
                        <Trash2 size={16} strokeWidth={1.8} />
                      )}
                    </button>
                  </div>

                  <div className="px-0.5">
                    <Link
                      to={`/product/${product._id}`}
                      className="block"
                    >
                      <h2 className="mt-4 line-clamp-2 text-sm font-medium leading-5 text-[#24221f] transition-colors duration-300 group-hover:text-[#a37547]">
                        {product.name}
                      </h2>
                    </Link>

                    <p className="mt-2 text-sm font-semibold text-[#191816]">
                      {formatCurrency(product.salePrice ?? product.price)}
                    </p>

                    {product.salePrice != null &&
                      product.price != null &&
                      Number(product.salePrice) < Number(product.price) && (
                        <p className="mt-1 text-xs text-[#9b938a] line-through">
                          {formatCurrency(product.price)}
                        </p>
                      )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default Wishlist;
