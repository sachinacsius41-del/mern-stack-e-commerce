import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';

import ProductGrid from '../../components/product/ProductGrid';
import api from '../../store/api/apiSlice';

import { fetchCategories } from '../../store/slices/categorySlice';
import { addCartItem } from '../../store/slices/cartSlice';

import {
  addWishlistItem,
  removeWishlistItem,
} from '../../store/slices/wishlistSlice';

/* ==========================================
   DEFAULT IMAGES
========================================== */

const categoryImages = [
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85',
];

/* ==========================================
   DEFAULT HERO SLIDES
========================================== */

const defaultHeroSlides = [
  {
    image:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=2400&q=90',
    eyebrow: 'THE MAISON COLLECTION · EST. IN STYLE',
    title: 'A quieter kind',
    highlight: 'of luxury.',
    description:
      'Thoughtfully selected essentials, timeless silhouettes and considered details — made to feel right, season after season.',
    primary: 'SHOP THE COLLECTION',
    secondary: 'DISCOVER MAISON',
  },
  {
    image:
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=2400&q=90',
    eyebrow: 'THE ART OF EVERYDAY STYLE',
    title: 'Elegance in',
    highlight: 'every detail.',
    description:
      'Discover carefully selected pieces that bring effortless sophistication to your everyday wardrobe.',
    primary: 'EXPLORE NEW ARRIVALS',
    secondary: 'OUR PHILOSOPHY',
  },
  {
    image:
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=2400&q=90',
    eyebrow: 'TIMELESS BY DESIGN',
    title: 'Style that',
    highlight: 'stays.',
    description:
      'Beyond passing trends, discover timeless essentials designed to become part of your signature style.',
    primary: 'VIEW COLLECTION',
    secondary: 'ABOUT MAISON',
  },
];

/* ==========================================
   RESPONSE HELPERS
========================================== */

const getProducts = (response) => {
  const payload = response?.data;

  if (Array.isArray(payload?.products)) {
    return payload.products;
  }

  if (Array.isArray(payload?.data?.products)) {
    return payload.data.products;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload)) {
    return payload;
  }

  return [];
};

const getBannerList = (response) => {
  const payload = response?.data;

  if (Array.isArray(payload?.banners)) {
    return payload.banners;
  }

  if (Array.isArray(payload?.data?.banners)) {
    return payload.data.banners;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload)) {
    return payload;
  }

  return [];
};

const getBannerImage = (banner, mobile = false) => {
  const image = mobile
    ? banner?.mobileImage
    : banner?.image || banner?.imageUrl;

  if (typeof image === 'string') {
    return image;
  }

  return image?.url || '';
};

const getCategoryImage = (category, index) => {
  const image = category?.image;

  if (typeof image === 'string' && image.trim()) {
    return image;
  }

  if (image?.url) {
    return image.url;
  }

  return categoryImages[index % categoryImages.length];
};

/* ==========================================
   PREMIUM SECTION HEADING
========================================== */

function SectionHeading({
  eyebrow,
  title,
  description,
  link = '/shop',
  linkText = 'Explore collection',
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
      <div>
        <div className="mb-3 flex items-center gap-3">
          <span className="h-px w-8 bg-[#a37547]" />

          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#946a42]">
            {eyebrow}
          </p>
        </div>

        <h2 className="font-serif text-3xl font-normal leading-tight tracking-[-0.035em] text-[#26231f] sm:text-4xl lg:text-[48px]">
          {title}
        </h2>

        {description && (
          <p className="mt-3 max-w-lg text-sm leading-7 text-[#746c63]">
            {description}
          </p>
        )}
      </div>

      <Link
        to={link}
        className="group inline-flex w-fit shrink-0 items-center gap-3 border-b border-[#a37547] pb-2 text-[11px] font-semibold uppercase tracking-[0.15em] !text-[#49392c] transition-colors hover:!text-[#a37547]"
      >
        {linkText}

        <ArrowUpRight
          size={15}
          className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </Link>
    </div>
  );
}

/* ==========================================
   PREMIUM PRODUCT SECTION
========================================== */

function ProductSection({
  eyebrow,
  title,
  description,
  products,
  loading,
  background = 'white',
  onAddToCart,
  onToggleWishlist,
  wishlistIds,
  emptyMessage,
}) {
  return (
    <section
      data-reveal
      className={`px-5 py-14 sm:px-8 sm:py-20 lg:px-14 lg:py-24 ${
        background === 'cream'
          ? 'bg-[#f3efe8]'
          : 'bg-[#fbfaf8]'
      }`}
    >
      <div className="mx-auto max-w-[1400px]">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          linkText="View collection"
        />

        {loading ? (
          <ProductGrid
            products={[]}
            loading
            onAddToCart={onAddToCart}
            onToggleWishlist={onToggleWishlist}
            wishlistIds={wishlistIds}
          />
        ) : products.length > 0 ? (
          <ProductGrid
            products={products}
            loading={false}
            onAddToCart={onAddToCart}
            onToggleWishlist={onToggleWishlist}
            wishlistIds={wishlistIds}
          />
        ) : (
          <div className="flex flex-col items-center rounded-xl border border-[#e4dcd1] bg-[#fbfaf8] px-6 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#e5d8c8] bg-[#f3ece3]">
              <ShoppingBag
                size={24}
                strokeWidth={1.4}
                className="text-[#a37547]"
              />
            </div>

            <h3 className="mt-5 font-serif text-2xl text-[#29241f]">
              Collection coming soon
            </h3>

            <p className="mt-2 text-sm text-[#746c63]">
              {emptyMessage}
            </p>

            <Link
              to="/shop"
              className="group mt-6 inline-flex min-h-11 items-center justify-center gap-3 rounded-md !bg-[#191816] px-6 text-[11px] font-semibold tracking-wider !text-white transition-all duration-300 hover:!bg-[#a37547] hover:!text-white"
            >
              EXPLORE SHOP
              <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

/* ==========================================
   HOME PAGE
========================================== */

function Home() {
  const dispatch = useDispatch();

  const { categories = [] } = useSelector(
    (state) => state.categories
  );

  const { items: wishlistItems = [] } = useSelector(
    (state) => state.wishlist
  );

  const { isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const [allProducts, setAllProducts] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);

  const [homeBanners, setHomeBanners] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);

  /* ==========================================
     ADMIN BANNERS
  ========================================== */

  const heroSlides = useMemo(() => {
    if (homeBanners.length === 0) {
      return defaultHeroSlides;
    }

    return homeBanners.map((banner, index) => ({
      id: banner._id || banner.id || `home-banner-${index}`,
      image: getBannerImage(banner),
      mobileImage: getBannerImage(banner, true),
      eyebrow: banner.eyebrow || 'THE MAISON COLLECTION',
      title: banner.title || 'Discover MAISON',
      highlight: banner.highlight || '',
      description: banner.subtitle || '',
      isAdminBanner: true,
    }));
  }, [homeBanners]);

  const currentSlide = heroSlides[activeSlide] || heroSlides[0];

  const nextSlide = () => {
    setActiveSlide((current) => (current + 1) % heroSlides.length);
  };

  const previousSlide = () => {
    setActiveSlide(
      (current) =>
        (current - 1 + heroSlides.length) % heroSlides.length
    );
  };

  const loadHomeBanners = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'home' },
      });

      const activeBanners = getBannerList(response)
        .filter(
          (banner) =>
            banner.isActive !== false &&
            getBannerImage(banner).trim()
        )
        .sort(
          (a, b) =>
            Number(a.sortOrder || 0) - Number(b.sortOrder || 0)
        );

      setHomeBanners(activeBanners);
    } catch (error) {
      console.error('Unable to load home banners:', error);
      setHomeBanners([]);
    }
  }, []);

  useEffect(() => {
    loadHomeBanners();

    const handleFocus = () => loadHomeBanners();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadHomeBanners();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [loadHomeBanners]);

  useEffect(() => {
    setActiveSlide(0);
  }, [homeBanners.length]);

  useEffect(() => {
    if (heroSlides.length <= 1) return undefined;

    const interval = setInterval(() => {
      setActiveSlide(
        (current) => (current + 1) % heroSlides.length
      );
    }, 6000);

    return () => clearInterval(interval);
  }, [heroSlides.length]);

  /* ==========================================
     PRODUCTS AND CATEGORIES
  ========================================== */

  useEffect(() => {
    let active = true;

    dispatch(fetchCategories());

    const loadProducts = async () => {
      setProductsLoading(true);

      try {
        const [productsResult, featuredResult] =
          await Promise.allSettled([
            api.get('/products', {
              params: { limit: 24 },
            }),
            api.get('/products/featured', {
              params: { limit: 8 },
            }),
          ]);

        if (!active) return;

        if (productsResult.status === 'fulfilled') {
          setAllProducts(getProducts(productsResult.value));
        } else {
          console.error(
            'Unable to load products:',
            productsResult.reason
          );

          setAllProducts([]);
        }

        if (featuredResult.status === 'fulfilled') {
          setFeatured(getProducts(featuredResult.value));
        } else {
          setFeatured([]);
        }
      } finally {
        if (active) {
          setProductsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, [dispatch]);

  /* ==========================================
     PRODUCT COLLECTIONS
  ========================================== */

  const wishlistIds = wishlistItems.map((item) =>
    String(
      item.product?._id ||
      item.product ||
      item._id
    )
  );

  const newArrivals = useMemo(() => {
    return [...allProducts]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      )
      .slice(0, 8);
  }, [allProducts]);

  const popularProducts = useMemo(() => {
    return [...allProducts]
      .sort(
        (a, b) =>
          Number(b.averageRating || b.avgRating || 0) -
          Number(a.averageRating || a.avgRating || 0)
      )
      .slice(0, 8);
  }, [allProducts]);

  const featuredProducts =
    featured.length > 0
      ? featured
      : allProducts
          .filter(
            (product) => product.isFeatured || product.featured
          )
          .slice(0, 8);

  /* ==========================================
     CART
  ========================================== */

  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      toast.error('Please login to add products to your bag.');
      return;
    }

    try {
      await dispatch(
        addCartItem({
          productId: product._id || product.id,
          quantity: 1,
        })
      ).unwrap();
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to add product.'
      );
    }
  };

  /* ==========================================
     WISHLIST
  ========================================== */

  const handleWishlist = async (product) => {
    if (!isAuthenticated) {
      toast.error('Please login to use your wishlist.');
      return;
    }

    const productId = product._id || product.id;

    try {
      if (wishlistIds.includes(String(productId))) {
        await dispatch(
          removeWishlistItem(productId)
        ).unwrap();

        toast.success('Removed from wishlist.');
      } else {
        await dispatch(
          addWishlistItem(productId)
        ).unwrap();

        toast.success('Added to wishlist.');
      }
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : 'Unable to update wishlist.'
      );
    }
  };

  /* ==========================================
     SCROLL REVEAL
  ========================================== */

  useEffect(() => {
    const elements = document.querySelectorAll('[data-reveal]');

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) =>
        element.classList.add('is-visible')
      );

      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -25px 0px',
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [allProducts, featured, categories, productsLoading]);

  return (
    <main className="maison-home overflow-hidden bg-[#fbfaf8] text-[#29251f]">

      {/* ==========================================
          HOME ANIMATIONS
      ========================================== */}

      <style>{`
        @keyframes maisonHeroZoom {
          from { transform: scale(1.04); }
          to { transform: scale(1.13); }
        }

        @keyframes maisonFadeUp {
          from {
            opacity: 0;
            transform: translateY(28px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes maisonFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes maisonLine {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }

        @keyframes maisonProgress {
          from { width: 0%; }
          to { width: 100%; }
        }

        .maison-hero-background {
          transform: scale(1.04);
        }

        .maison-hero-image-active {
          animation: maisonHeroZoom 18s ease-in-out infinite alternate;
          will-change: transform;
        }

        .maison-hero-content {
          animation: maisonFadeUp 1s ease-out both;
        }

        .maison-hero-eyebrow {
          animation: maisonFadeIn 1.2s ease-out both;
          animation-delay: .15s;
        }

        .maison-hero-title {
          animation: maisonFadeUp 1s ease-out both;
          animation-delay: .25s;
        }

        .maison-hero-description {
          animation: maisonFadeUp 1s ease-out both;
          animation-delay: .45s;
        }

        .maison-hero-actions {
          animation: maisonFadeUp 1s ease-out both;
          animation-delay: .6s;
        }

        .maison-hero-bottom-progress,
        .maison-indicator-progress {
          animation: maisonProgress 6s linear both;
        }

        .maison-home [data-reveal] {
          opacity: 0;
          transform: translateY(25px);
          transition:
            opacity .8s ease,
            transform .8s cubic-bezier(.2,.65,.3,1);
        }

        .maison-home [data-reveal].is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .maison-image-hover img {
          transition: transform 1.1s cubic-bezier(.2,.65,.3,1);
        }

        .maison-image-hover:hover img {
          transform: scale(1.06);
        }

        .maison-underline {
          position: relative;
        }

        .maison-underline::after {
          content: '';
          position: absolute;
          bottom: -3px;
          left: 0;
          width: 100%;
          height: 1px;
          background: currentColor;
          transform: scaleX(0);
          transform-origin: right;
          transition: transform .4s ease;
        }

        .maison-underline:hover::after {
          transform: scaleX(1);
          transform-origin: left;
        }

        .maison-gold-line {
          transform-origin: left;
          animation: maisonLine 1.2s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .maison-home *,
          .maison-home *::before,
          .maison-home *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
            scroll-behavior: auto !important;
          }

          .maison-home [data-reveal] {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      {/* ==========================================
          HERO SLIDER — EXISTING DESIGN
      ========================================== */}

      <section className="maison-premium-hero relative isolate flex min-h-[580px] h-[85vh] max-h-[1000px] items-center overflow-hidden bg-[#191816]">

        {heroSlides.map((slide, index) => (
          <div
            key={slide.id || slide.image}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ease-in-out ${
              activeSlide === index
                ? 'z-0 opacity-100'
                : 'z-0 opacity-0'
            }`}
            aria-hidden={activeSlide !== index}
          >
            {slide.mobileImage ? (
              <picture>
                <source
                  media="(max-width: 767px)"
                  srcSet={slide.mobileImage}
                />

                <img
                  src={slide.image}
                  alt={slide.title || 'MAISON premium collection'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  className={`maison-hero-background h-full w-full object-cover object-[58%_center] ${
                    activeSlide === index
                      ? 'maison-hero-image-active'
                      : ''
                  }`}
                />
              </picture>
            ) : (
              <img
                src={slide.image}
                alt={slide.title || 'MAISON premium collection'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                className={`maison-hero-background h-full w-full object-cover object-[58%_center] ${
                  activeSlide === index
                    ? 'maison-hero-image-active'
                    : ''
                }`}
              />
            )}
          </div>
        ))}

        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#15120f]/85 via-[#191510]/55 to-transparent" />

        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#15120f]/65 via-transparent to-[#15120f]/20" />

        <div className="pointer-events-none absolute inset-0 z-[1] bg-[#191816]/[0.08]" />

        <div className="pointer-events-none absolute inset-4 z-[2] border border-white/20 sm:inset-7 lg:inset-9">
          <span className="absolute -left-px -top-px h-12 w-12 border-l border-t border-[#c9a77e]" />
          <span className="absolute -bottom-px -right-px h-12 w-12 border-b border-r border-[#c9a77e]" />
        </div>

        <div className="pointer-events-none absolute right-10 top-1/2 z-[3] hidden -translate-y-1/2 rotate-90 text-[9px] font-medium tracking-[0.45em] text-white/45 xl:block">
          MAISON — PREMIUM COLLECTION
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1600px] px-8 py-28 sm:px-14 lg:px-24">
          <div
            key={activeSlide}
            className="maison-hero-content max-w-[820px] text-white"
          >
            <div className="maison-hero-eyebrow mb-7 flex items-center gap-4">
              <span className="h-px w-10 bg-[#c9a77e] sm:w-14" />

              <p className="text-[9px] font-semibold tracking-[0.42em] text-[#e5c9a8] sm:text-[11px]">
                {currentSlide.eyebrow}
              </p>
            </div>

            <h1 className="maison-hero-title font-serif text-[clamp(3.4rem,8vw,8rem)] font-normal leading-[0.96] tracking-[-0.045em]">
              {currentSlide.title}

              {currentSlide.highlight && (
                <>
                  <br />

                  <span className="maison-hero-highlight block italic text-[#d2b28e]">
                    {currentSlide.highlight}
                  </span>
                </>
              )}
            </h1>

            {currentSlide.description && (
              <p className="maison-hero-description mt-8 max-w-[460px] text-[13px] leading-8 text-white/75 sm:text-[15px]">
                {currentSlide.description}
              </p>
            )}

            {!currentSlide.isAdminBanner && (
              <div className="maison-hero-actions mt-10 flex flex-wrap items-center gap-4">
                <Link
                  to="/shop"
                  className="group inline-flex min-h-[54px] items-center justify-center gap-5 rounded-sm !bg-[#a37547] px-8 py-4 text-[10px] font-bold tracking-[0.19em] !text-white shadow-[0_12px_35px_rgba(0,0,0,0.2)] transition-all duration-500 hover:-translate-y-1 hover:!bg-[#f7f5f1] hover:!text-[#191816]"
                >
                  {currentSlide.primary}

                  <ArrowRight
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/about"
                  className="group inline-flex min-h-[54px] items-center justify-center gap-3 rounded-sm border border-white/45 bg-white/[0.05] px-8 py-4 text-[10px] font-bold tracking-[0.19em] !text-white backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-white hover:!bg-white hover:!text-[#191816]"
                >
                  {currentSlide.secondary}

                  <ArrowUpRight
                    size={15}
                    className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            )}

            <div className="maison-hero-signature mt-14 flex items-center gap-4 text-[9px] font-medium tracking-[0.32em] text-white/65 sm:mt-16">
              <span className="h-px w-10 bg-[#c9a77e]" />
              SIMPLE. REFINED. TIMELESS.
            </div>
          </div>
        </div>
      {/* PREMIUM HERO NAVIGATION */}
      <div className="absolute inset-x-0 bottom-6 z-20 px-[10%] sm:bottom-8 lg:bottom-12">

        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:gap-4 lg:px-8 xl:px-10">

          {/* SLIDE INDICATORS */}
          {heroSlides.length > 1 && (
            <div className="flex items-center gap-4 sm:gap-5">

              <div className="flex items-center gap-2">
                {heroSlides.map((slide, index) => (
                  <button
                    key={slide.id || slide.image || index}
                    type="button"
                    onClick={() => setActiveSlide(index)}
                    aria-label={`Go to slide ${index + 1}`}
                    aria-current={
                      activeSlide === index ? 'true' : undefined
                    }
                    className={`
                      relative h-[3px] overflow-hidden rounded-full
                      transition-all duration-500
                      ${
                        activeSlide === index
                          ? 'w-10 !bg-[#c9a77e] sm:w-14'
                          : 'w-5 !bg-white/30 hover:!bg-white/65 sm:w-7'
                      }
                    `}
                  >
                    {activeSlide === index && (
                      <span className="maison-indicator-progress absolute inset-y-0 left-0 !bg-white/70" />
                    )}
                  </button>
                ))}
              </div>

              {/* SLIDE COUNTER */}
              <div className="flex items-center gap-1.5 border-l border-white/25 pl-4 text-xs font-medium tabular-nums tracking-[0.12em] sm:pl-5">
                <span className="text-[#d6b58e]">
                  {String(activeSlide + 1).padStart(2, '0')}
                </span>

                <span className="text-white/35">/</span>

                <span className="text-white/70">
                  {String(heroSlides.length).padStart(2, '0')}
                </span>
              </div>
            </div>
          )}

          {/* PREMIUM SCROLL + ARROWS */}
          <div className="ml-auto flex items-center gap-4 sm:gap-6">

          

            {/* PREVIOUS / NEXT */}
            {heroSlides.length > 1 && (
              <div className="flex items-center gap-2 sm:gap-3">

                <button
                  type="button"
                  onClick={previousSlide}
                  aria-label="Previous slide"
                  className="group flex h-10 w-10 items-center justify-center rounded-full border border-white/30 !bg-white/10 !text-white backdrop-blur-md transition-all duration-300 hover:!border-[#c9a77e] hover:!bg-[#a37547] sm:h-12 sm:w-12"
                >
                  <ChevronLeft
                    size={20}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:-translate-x-0.5"
                  />
                </button>

                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="group flex h-10 w-10 items-center justify-center rounded-full border border-[#c9a77e]/60 !bg-[#a37547]/85 !text-white backdrop-blur-md transition-all duration-300 hover:!border-[#e1c7a8] hover:!bg-[#a37547] sm:h-12 sm:w-12"
                >
                  <ChevronRight
                    size={20}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:translate-x-0.5"
                  />
                </button>

              </div>
            )}

          </div>
        </div>
      </div>

      {/* BOTTOM SLIDE PROGRESS */}
      {heroSlides.length > 1 && (
        <div className="absolute bottom-0 left-0 z-20 h-[2px] w-full bg-white/15">
          <div
            key={activeSlide}
            className="maison-hero-bottom-progress h-full bg-[#c9a77e]"
          />
        </div>
      )}
    </section>





      {/* ==========================================
          PREMIUM SERVICE STRIP
      ========================================== */}

     <section className="border-b border-[#e6ded3] bg-[#f7f3ed]">
  <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-3 px-5 py-5 sm:grid-cols-3 sm:gap-0 sm:px-8 sm:py-0 lg:px-14">
    {[
      {
        icon: Truck,
        title: 'Delivery',
        detail: 'Shipping on your orders',
      },
      {
        icon: ShieldCheck,
        title: 'Secure shopping',
        detail: 'A trusted shopping experience',
      },
      {
        icon: RefreshCw,
        title: 'Customer assistance',
        detail: "We're here to help",
      },
    ].map((item, index) => {
      const Icon = item.icon;

      return (
        <div
          key={item.title}
          className={`
            mx-auto flex w-full max-w-[360px] items-center gap-4
            rounded-2xl border border-[#e4d8c9]
            bg-[#fffcf7] px-5 py-4
            text-left
            shadow-[0_3px_12px_rgba(64,45,25,0.06)]
            transition-all duration-300
            hover:border-[#c5a580]
            hover:shadow-[0_5px_18px_rgba(64,45,25,0.10)]

            sm:max-w-none sm:justify-center
            sm:rounded-none sm:border-0
            sm:bg-transparent sm:px-3 sm:py-7
            sm:shadow-none sm:hover:shadow-none

            ${
              index > 0
                ? 'sm:border-l sm:border-[#e4dcd1]'
                : ''
            }
          `}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d8c4ab] bg-[#f0e7da]">
            <Icon
              size={21}
              strokeWidth={1.5}
              className="text-[#946a42]"
            />
          </div>

          <div className="min-w-0 text-left">
            <p className="text-sm font-semibold text-[#302a24]">
              {item.title}
            </p>

            <p className="mt-1 text-xs leading-relaxed text-[#786e63]">
              {item.detail}
            </p>
          </div>
        </div>
      );
    })}
  </div>
</section>

      {/* ==========================================
          SHOP BY CATEGORY
      ========================================== */}

      <section className="mx-auto max-w-[1500px] px-5 py-14 sm:px-8 sm:py-20 lg:px-14 lg:py-24">
        <div data-reveal>
          <SectionHeading
            eyebrow="Discover MAISON"
            title="The collection edit"
            description="Explore our curated categories and discover your next signature piece."
            link="/categories"
            linkText="All categories"
          />
        </div>

        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {categories.slice(0, 8).map((category, index) => (
              <Link
                key={category._id || category.id}
                to={`/shop?category=${category._id || category.id}`}
                data-reveal
                className="maison-image-hover group relative block aspect-[3/4] overflow-hidden rounded-lg border border-[#e4dcd1] bg-[#eee8df] shadow-[0_8px_24px_rgba(42,32,22,0.06)]"
              >
                <img
                  src={getCategoryImage(category, index)}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#17130f]/85 via-[#17130f]/15 to-transparent" />

                <div className="pointer-events-none absolute inset-3 rounded-sm border border-white/25" />

                <div className="absolute bottom-5 left-5 right-5 text-white sm:bottom-7 sm:left-7 sm:right-7">
                  <p className="mb-2 text-[9px] font-semibold tracking-[0.22em] text-[#e4c5a2]">
                    COLLECTION {String(index + 1).padStart(2, '0')}
                  </p>

                  <h3 className="font-serif text-xl leading-tight sm:text-2xl lg:text-3xl">
                    {category.name}
                  </h3>

                  <span className="mt-4 inline-flex items-center gap-2 text-[9px] font-semibold tracking-[0.16em] text-white/90">
                    EXPLORE

                    <ArrowRight
                      size={14}
                      className="transition-transform duration-300 group-hover:translate-x-1.5"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[#e4dcd1] bg-[#f7f3ed] px-6 py-12 text-center">
            <p className="font-serif text-2xl text-[#302a24]">
              Collections are being prepared
            </p>

            <Link
              to="/shop"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium !text-[#946a42]"
            >
              Explore shop
              <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>

      {/* ==========================================
          NEW ARRIVALS
      ========================================== */}

      <ProductSection
        eyebrow="The latest collection"
        title="New arrivals"
        description="Fresh additions, thoughtfully selected for your wardrobe."
        products={newArrivals}
        loading={productsLoading}
        background="cream"
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleWishlist}
        wishlistIds={wishlistIds}
        emptyMessage="New products will be added to this collection soon."
      />

      {/* ==========================================
          EDITORIAL FEATURE
      ========================================== */}

      <section className="bg-[#fbfaf8] px-5 py-12 sm:px-8 sm:py-16 lg:px-14 lg:py-20">
        <div
          data-reveal
          className="relative mx-auto min-h-[400px] max-w-[1400px] overflow-hidden rounded-xl bg-[#28231e] sm:min-h-[480px] lg:min-h-[540px]"
        >
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=90"
            alt="MAISON considered everyday style"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#1d1915]/95 via-[#1d1915]/65 to-[#1d1915]/10" />

          <div className="pointer-events-none absolute inset-4 rounded-lg border border-white/25 sm:inset-6" />

          <div className="relative flex min-h-[400px] items-center px-9 py-16 sm:min-h-[480px] sm:px-16 lg:min-h-[540px] lg:px-24">
            <div className="max-w-xl text-white">
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-10 bg-[#d2b28e]" />

                <p className="text-[10px] font-semibold tracking-[0.3em] text-[#e1c3a1]">
                  THE MAISON EDIT
                </p>
              </div>

              <h2 className="font-serif text-5xl font-normal leading-[1.05] sm:text-6xl lg:text-7xl">
                Less, but
                <br />

                <span className="italic text-[#d2b28e]">
                  better.
                </span>
              </h2>

              <p className="mt-6 max-w-md text-sm leading-7 text-white/85 sm:text-base">
                A considered collection built around simplicity,
                quality and timeless everyday style.
              </p>

              <Link
                to="/shop"
                className="group mt-8 inline-flex min-h-12 items-center justify-center gap-4 rounded-sm border border-white/70 !bg-white/10 px-7 py-3 text-[11px] font-semibold tracking-[0.15em] !text-white backdrop-blur-sm transition-all duration-300 hover:!bg-white hover:!text-[#191816]"
              >
                DISCOVER THE EDIT

                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          POPULAR PRODUCTS
      ========================================== */}

      <ProductSection
        eyebrow="MAISON favourites"
        title="Popular essentials"
        description="Explore timeless pieces from the MAISON collection."
        products={popularProducts}
        loading={productsLoading}
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleWishlist}
        wishlistIds={wishlistIds}
        emptyMessage="Our collection is being updated."
      />

      {/* ==========================================
          FEATURED COLLECTION
      ========================================== */}

      <ProductSection
        eyebrow="Selected for you"
        title="Featured collection"
        description="A selection of pieces highlighted by MAISON."
        products={featuredProducts}
        loading={productsLoading}
        background="cream"
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleWishlist}
        wishlistIds={wishlistIds}
        emptyMessage="Our featured collection is being updated."
      />

      {/* ==========================================
          BRAND STORY
      ========================================== */}

      <section className="bg-[#fbfaf8] px-5 py-16 sm:px-8 sm:py-24 lg:px-14 lg:py-28">
        <div className="mx-auto grid max-w-[1400px] items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div
            data-reveal
            className="relative mx-3 mb-3"
          >
            <div className="absolute -bottom-4 -left-4 h-full w-full rounded-lg border border-[#b99570]" />

            <div className="maison-image-hover relative aspect-[5/4] overflow-hidden rounded-lg bg-[#e7dfd4]">
              <img
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=90"
                alt="Timeless MAISON fashion inspiration"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="absolute -bottom-6 right-5 rounded-md border border-[#e4d5c4] bg-[#f7f3ed] px-5 py-3 shadow-md sm:right-8">
              <p className="font-serif text-xl tracking-[0.12em] text-[#49392c]">
                MAISON
              </p>

              <p className="mt-1 text-[8px] font-semibold tracking-[0.2em] text-[#946a42]">
                PREMIUM COLLECTION
              </p>
            </div>
          </div>

          <div data-reveal className="lg:pl-5">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-[#a37547]" />

              <p className="text-[10px] font-semibold tracking-[0.3em] text-[#946a42]">
                OUR PHILOSOPHY
              </p>
            </div>

            <h2 className="font-serif text-4xl font-normal leading-[1.1] tracking-[-0.03em] text-[#29251f] sm:text-5xl lg:text-6xl">
              Designed to be
              <br />

              <span className="italic text-[#a37547]">
                timeless.
              </span>
            </h2>

            <div className="maison-gold-line mt-7 h-px w-16 bg-[#a37547]" />

            <p className="mt-7 max-w-lg text-sm leading-8 text-[#6e655c] sm:text-base">
              At MAISON, we believe great style is not about
              following every trend. It is about choosing
              quality, simplicity and pieces that feel right
              season after season.
            </p>

            <p className="mt-4 max-w-lg text-sm leading-8 text-[#6e655c] sm:text-base">
              Thoughtful essentials and timeless design make
              everyday dressing feel effortless.
            </p>

            <Link
              to="/about"
              className="group mt-8 inline-flex min-h-12 items-center justify-center gap-4 rounded-md border border-[#b99570] !bg-transparent px-7 py-3 text-[11px] font-semibold tracking-[0.14em] !text-[#49392c] transition-all duration-300 hover:!bg-[#191816] hover:!text-white"
            >
              DISCOVER OUR STORY

              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* ==========================================
          FINAL PREMIUM CTA
      ========================================== */}

      <section className="relative overflow-hidden border-t border-[#e5dbcf] bg-[#f2ece3] px-5 py-16 text-center sm:px-8 sm:py-24">
        <div className="pointer-events-none absolute -left-32 -top-36 h-80 w-80 rounded-full border border-[#a37547]/20" />

        <div className="pointer-events-none absolute -bottom-48 -right-36 h-[450px] w-[450px] rounded-full border border-[#a37547]/20" />

        <div className="pointer-events-none absolute -bottom-40 -right-28 h-[380px] w-[380px] rounded-full border border-[#a37547]/10" />

        <div data-reveal className="relative z-10 mx-auto max-w-3xl">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#d7c3aa] bg-[#e9ddcd]">
            <Sparkles
              size={25}
              strokeWidth={1.3}
              className="text-[#946a42]"
            />
          </div>

          <p className="mb-4 text-[10px] font-semibold tracking-[0.3em] text-[#946a42]">
            YOUR STYLE, YOUR MAISON
          </p>

          <h2 className="font-serif text-4xl font-normal leading-tight tracking-[-0.03em] text-[#191816] sm:text-5xl lg:text-6xl">
            Find your everyday

            <span className="block italic text-[#a37547]">
              essential.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[#6e655c] sm:text-base">
            Explore the collection and discover pieces
            chosen with care.
          </p>

          <Link
            to="/shop"
            className="group mt-8 inline-flex min-h-[52px] w-full max-w-[310px] items-center justify-center gap-4 rounded-md border border-[#191816] !bg-[#191816] px-7 py-4 text-[11px] font-semibold tracking-[0.15em] !text-white shadow-[0_8px_20px_rgba(25,24,22,0.15)] transition-all duration-300 hover:-translate-y-0.5 hover:!border-[#a37547] hover:!bg-[#a37547] hover:!text-white"
          >
            <span className="!text-white">
              SHOP THE COLLECTION
            </span>

            <ArrowRight
              size={16}
              className="shrink-0 !text-white transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Home;