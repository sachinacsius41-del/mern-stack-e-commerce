
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  MoveDown,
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

const categoryImages = [
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85',
];

/* ==========================================
   DEFAULT HOME HERO SLIDES
   Used when no active admin banner exists.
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

const getProducts = (response) =>
  response?.data?.products ||
  response?.data?.data?.products ||
  response?.data?.data ||
  [];

const getBannerList = (response) => {
  const payload = response?.data;

  if (Array.isArray(payload?.banners)) return payload.banners;
  if (Array.isArray(payload?.data?.banners)) return payload.data.banners;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;

  return [];
};

const getBannerImage = (banner, mobile = false) => {
  const image = mobile
    ? banner?.mobileImage
    : banner?.image || banner?.imageUrl;

  if (typeof image === 'string') return image;
  if (typeof image?.url === 'string') return image.url;

  return '';
};

/* ==========================================
   PRODUCT SECTION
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
      className={`px-5 py-16 sm:px-8 sm:py-20 lg:px-14 lg:py-24 ${
        background === 'cream' ? 'bg-[#f5f2ed]' : 'bg-[#fbfaf8]'
      }`}
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[0.35em] text-[#a37547]">
              {eyebrow}
            </p>

            <h2 className="font-serif text-3xl font-normal tracking-tight text-[#26231f] sm:text-4xl lg:text-5xl">
              {title}
            </h2>

            {description && (
              <p className="mt-3 max-w-xl text-sm leading-7 text-[#77716a]">
                {description}
              </p>
            )}
          </div>

          <Link
            to="/shop"
            className="group inline-flex w-fit items-center gap-2 border-b border-[#a37547] pb-2 text-[10px] font-semibold tracking-[0.2em] text-[#554333] transition hover:text-[#a37547]"
          >
            EXPLORE ALL
            <ArrowUpRight
              size={15}
              className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </Link>
        </div>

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
          <div className="border border-[#e9e3da] bg-[#fbfaf8] px-5 py-14 text-center">
            <ShoppingBag
              size={26}
              strokeWidth={1.2}
              className="mx-auto mb-4 text-[#a37547]"
            />

            <p className="font-serif text-xl text-[#36302a]">
              Coming soon to MAISON
            </p>

            <p className="mt-2 text-sm text-[#817970]">
              {emptyMessage}
            </p>

            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 text-[10px] font-semibold tracking-widest text-[#8f623b] transition-colors hover:text-[#29231e]"
            >
              EXPLORE COLLECTION
              <ArrowRight size={14} />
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

  // Admin-managed home banners
  const [homeBanners, setHomeBanners] = useState([]);

  // Hero slider state
  const [activeSlide, setActiveSlide] = useState(0);

  // Use admin banners when available, otherwise default slides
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

  const currentSlide =
    heroSlides[activeSlide] || heroSlides[0];

  const nextSlide = () => {
    setActiveSlide((current) => (current + 1) % heroSlides.length);
  };

  const previousSlide = () => {
    setActiveSlide(
      (current) =>
        (current - 1 + heroSlides.length) % heroSlides.length
    );
  };

  // Fetch active home banners
  const loadHomeBanners = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'home' },
      });

      const banners = getBannerList(response);

      const activeBanners = banners
        .filter((banner) => {
          const image = getBannerImage(banner);

          return (
            banner.isActive !== false &&
            typeof image === 'string' &&
            image.trim().length > 0
          );
        })
        .sort(
          (a, b) =>
            Number(a.sortOrder || 0) -
            Number(b.sortOrder || 0)
        );

      setHomeBanners(activeBanners);
    } catch (error) {
      console.error('Unable to load home banners:', error);
      setHomeBanners([]);
    }
  }, []);

  useEffect(() => {
    loadHomeBanners();

    const handleFocus = () => {
      loadHomeBanners();
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadHomeBanners();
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
  }, [loadHomeBanners]);

  // Keep active slide in range when admin changes banner count
  useEffect(() => {
    setActiveSlide(0);
  }, [homeBanners.length]);

  // Automatic hero slider
  useEffect(() => {
    if (heroSlides.length <= 1) return undefined;

    const interval = setInterval(() => {
      setActiveSlide(
        (current) => (current + 1) % heroSlides.length
      );
    }, 6000);

    return () => clearInterval(interval);
  }, [heroSlides.length]);

  // Scroll reveal observer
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
        threshold: 0.12,
        rootMargin: '0px 0px -45px 0px',
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [allProducts, featured, categories]);

  // Load products and categories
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
      } catch (error) {
        console.error(
          'Unable to load homepage products:',
          error
        );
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

  // Wishlist IDs
  const wishlistIds = wishlistItems.map((item) =>
    String(
      item.product?._id ||
      item.product ||
      item._id
    )
  );

  // New arrivals
  const newArrivals = useMemo(() => {
    return [...allProducts]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      )
      .slice(0, 8);
  }, [allProducts]);

  // Popular products
  const popularProducts = useMemo(() => {
    return [...allProducts]
      .sort(
        (a, b) =>
          Number(b.averageRating || b.avgRating || 0) -
          Number(a.averageRating || a.avgRating || 0)
      )
      .slice(0, 8);
  }, [allProducts]);

  // Featured products
  const featuredProducts =
    featured.length > 0
      ? featured
      : allProducts
          .filter(
            (product) =>
              product.isFeatured || product.featured
          )
          .slice(0, 8);

  // Add to cart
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

    // Success toast intentionally removed.
  } catch (error) {
    toast.error(
      typeof error === 'string'
        ? error
        : error?.message || 'Unable to add product.'
    );
  }
};

  // Wishlist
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
      toast.error(error || 'Unable to update wishlist.');
    }
  };

  return (
    <main className="overflow-hidden bg-[#fbfaf8] text-[#29251f]">

      {/* ==========================================
          PREMIUM ANIMATION STYLES
      ========================================== */}

      <style>{`
        @keyframes maisonHeroZoom {
          from {
            transform: scale(1.04);
          }
          to {
            transform: scale(1.13);
          }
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
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes maisonLine {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }

        .maison-hero-image {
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

        [data-reveal] {
          opacity: 0;
          transform: translateY(35px);
          transition:
            opacity .85s cubic-bezier(.2,.65,.3,1),
            transform .85s cubic-bezier(.2,.65,.3,1);
        }

        [data-reveal].is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .maison-image-hover img {
          transition: transform 1s cubic-bezier(.2,.65,.3,1);
        }

        .maison-image-hover:hover img {
          transform: scale(1.075);
        }

        .maison-underline {
          position: relative;
        }

        .maison-underline::after {
          content: '';
          position: absolute;
          bottom: -5px;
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
          .maison-hero-image,
          .maison-hero-content,
          .maison-hero-eyebrow,
          .maison-hero-title,
          .maison-hero-description,
          .maison-hero-actions,
          .maison-gold-line {
            animation: none !important;
          }

          [data-reveal] {
            opacity: 1;
            transform: none;
            transition: none;
          }

          .maison-image-hover img {
            transition: none;
          }
        }
      `}</style>


{/* ==========================================
    MAISON — PREMIUM CINEMATIC HERO SLIDER
========================================== */}

<section className="maison-premium-hero relative isolate flex min-h-[680px] h-[90svh] max-h-[1000px] items-center overflow-hidden bg-[#191816]">

  {/* Background slides */}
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
              activeSlide === index ? 'maison-hero-image-active' : ''
            }`}
          />
        </picture>
      ) : (
        <img
          src={slide.image}
          alt={slide.title || 'MAISON premium collection'}
          fetchPriority={index === 0 ? 'high' : 'auto'}
          className={`maison-hero-background h-full w-full object-cover object-[58%_center] ${
            activeSlide === index ? 'maison-hero-image-active' : ''
          }`}
        />
      )}
    </div>
  ))}

  {/* Cinematic overlays */}
  <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#15120f]/85 via-[#191510]/55 to-transparent" />

  <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#15120f]/65 via-transparent to-[#15120f]/20" />

  <div className="pointer-events-none absolute inset-0 z-[1] bg-[#191816]/[0.08]" />

  {/* Decorative frame */}
  <div className="pointer-events-none absolute inset-4 z-[2] border border-white/20 sm:inset-7 lg:inset-9">
    <span className="absolute -left-px -top-px h-12 w-12 border-l border-t border-[#c9a77e]" />
    <span className="absolute -bottom-px -right-px h-12 w-12 border-b border-r border-[#c9a77e]" />
  </div>

  {/* Vertical side label */}
  <div className="pointer-events-none absolute right-10 top-1/2 z-[3] hidden -translate-y-1/2 rotate-90 text-[9px] font-medium tracking-[0.45em] text-white/45 xl:block">
    MAISON — PREMIUM COLLECTION
  </div>

  {/* Hero content */}
  <div className="relative z-10 mx-auto w-full max-w-[1600px] px-8 py-28 sm:px-14 lg:px-24">

    <div
      key={activeSlide}
      className="maison-hero-content max-w-[820px] text-white"
    >

      {/* Eyebrow */}
      <div className="maison-hero-eyebrow mb-7 flex items-center gap-4">
        <span className="h-px w-10 bg-[#c9a77e] sm:w-14" />

        <p className="text-[9px] font-semibold tracking-[0.42em] text-[#e5c9a8] sm:text-[11px]">
          {currentSlide.eyebrow}
        </p>
      </div>

      {/* Heading */}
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

      {/* Description */}
      {currentSlide.description && (
        <p className="maison-hero-description mt-8 max-w-[460px] text-[13px] leading-8 text-white/75 sm:text-[15px]">
          {currentSlide.description}
        </p>
      )}

      {/* CTA buttons */}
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
            className="group inline-flex min-h-[54px] items-center justify-center gap-3 rounded-sm border border-white/45 bg-white/[0.05] px-8 py-4 text-[10px] font-bold tracking-[0.19em] text-white backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-white hover:!bg-white hover:!text-[#191816]"
          >
            {currentSlide.secondary}

            <ArrowUpRight
              size={15}
              className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </Link>

        </div>
      )}

      {/* Bottom signature */}
      <div className="maison-hero-signature mt-14 flex items-center gap-4 text-[9px] font-medium tracking-[0.32em] text-white/65 sm:mt-16">
        <span className="h-px w-10 bg-[#c9a77e]" />
        SIMPLE. REFINED. TIMELESS.
      </div>

    </div>
  </div>

  {/* Slider controls */}
  {heroSlides.length > 1 && (
    <div className="absolute bottom-8 right-8 z-20 flex items-center gap-3 sm:bottom-12 sm:right-14">

      <button
        type="button"
        onClick={previousSlide}
        aria-label="Previous slide"
        className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/35 bg-white/[0.07] text-white backdrop-blur-md transition-all duration-300 hover:border-[#c9a77e] hover:bg-[#a37547] hover:text-white"
      >
        <ChevronLeft
          size={19}
          className="transition-transform duration-300 group-hover:-translate-x-0.5"
        />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/35 bg-white/[0.07] text-white backdrop-blur-md transition-all duration-300 hover:border-[#c9a77e] hover:bg-[#a37547] hover:text-white"
      >
        <ChevronRight
          size={19}
          className="transition-transform duration-300 group-hover:translate-x-0.5"
        />
      </button>

    </div>
  )}

  {/* Slide indicators */}
  {heroSlides.length > 1 && (
    <div className="absolute bottom-12 left-8 z-20 flex items-center gap-3 sm:left-14">

      {heroSlides.map((slide, index) => (
        <button
          key={slide.id || slide.image}
          type="button"
          onClick={() => setActiveSlide(index)}
          aria-label={`Go to slide ${index + 1}`}
          aria-current={activeSlide === index ? 'true' : undefined}
          className={`relative h-[3px] overflow-hidden rounded-full transition-all duration-500 ${
            activeSlide === index
              ? 'w-12 bg-[#d2b28e]'
              : 'w-5 bg-white/35 hover:bg-white/75'
          }`}
        >
          {activeSlide === index && (
            <span className="maison-indicator-progress absolute inset-y-0 left-0 bg-white/70" />
          )}
        </button>
      ))}

      <span className="ml-2 text-[10px] font-medium tracking-[0.2em] text-white/75">
        {String(activeSlide + 1).padStart(2, '0')}
        <span className="mx-1.5 text-white/35">/</span>
        {String(heroSlides.length).padStart(2, '0')}
      </span>
    </div>
  )}

  {/* Scroll indicator */}
  <div className="absolute bottom-28 right-14 z-10 hidden items-center gap-3 text-[9px] font-semibold tracking-[0.25em] text-white/65 lg:flex">
    SCROLL TO DISCOVER
    <MoveDown
      size={15}
      className="animate-bounce text-[#c9a77e]"
    />
  </div>

  {/* Bottom bronze line */}
  <div className="absolute bottom-0 left-0 z-20 h-[2px] w-full bg-white/10">
    <div
      key={activeSlide}
      className="maison-hero-bottom-progress h-full bg-[#a37547]"
    />
  </div>

</section>


      {/* ==========================================
          BENEFITS
      ========================================== */}

      <section className="border-b border-[#eee9e2] bg-[#fbfaf8]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 divide-y divide-[#eee9e2] px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 lg:px-14">
          {[
            {
              icon: Truck,
              title: 'Complimentary shipping',
              detail: 'On orders over ₹1,999',
            },
            {
              icon: ShieldCheck,
              title: 'Secure checkout',
              detail: 'A safe shopping experience',
            },
            {
              icon: RefreshCw,
              title: 'Customer assistance',
              detail: "We're here to help",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex items-center justify-center gap-4 py-7 transition-colors duration-300 hover:bg-[#f5f2ed] sm:py-9"
              >
                <Icon
                  size={24}
                  strokeWidth={1.3}
                  className="text-[#a37547]"
                />

                <div>
                  <p className="text-xs font-semibold tracking-wide">
                    {item.title}
                  </p>

                  <p className="mt-1 text-[11px] text-[#8b8278]">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==========================================
          CATEGORIES
      ========================================== */}

      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 sm:py-24 lg:px-14 lg:py-28">
        <div
          data-reveal
          className="mb-12 flex items-end justify-between gap-5"
        >
          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[0.35em] text-[#a37547]">
              DISCOVER MAISON
            </p>

            <h2 className="font-serif text-4xl text-[#26231f] sm:text-5xl">
              Shop by category
            </h2>

            <p className="mt-4 text-sm text-[#817970]">
              Find the pieces that fit your everyday.
            </p>
          </div>

          <Link
            to="/shop"
            className="maison-underline hidden items-center gap-2 pb-2 text-[10px] font-semibold tracking-widest sm:flex"
          >
            VIEW ALL
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {categories.slice(0, 8).map((category, index) => (
              <Link
                key={category._id || category.id}
                to={`/shop?category=${category._id || category.id}`}
                data-reveal
                style={{
                  transitionDelay: `${index * 100}ms`,
                }}
                className="maison-image-hover group relative aspect-[4/5] overflow-hidden bg-[#eee9e2] shadow-sm"
              >
                <img
                  src={
                    category.image?.url ||
                    category.image ||
                    categoryImages[index % categoryImages.length]
                  }
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-100" />

                <div className="absolute bottom-5 left-5 right-5 text-white sm:bottom-8 sm:left-8">
                  <h3 className="font-serif text-xl sm:text-3xl">
                    {category.name}
                  </h3>

                  <span className="mt-3 inline-flex items-center gap-2 text-[9px] font-semibold tracking-[0.2em]">
                    EXPLORE COLLECTION

                    <ArrowRight
                      size={14}
                      className="transition-transform duration-300 group-hover:translate-x-2"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="border border-[#eee9e2] bg-[#fbfaf8] py-14 text-center text-sm text-[#817970]">
            Collections are being prepared. Please visit our shop.
          </div>
        )}
      </section>

      {/* ==========================================
          NEW ARRIVALS
      ========================================== */}

      <ProductSection
        eyebrow="JUST ARRIVED"
        title="New arrivals"
        description="Fresh additions, thoughtfully selected for your collection."
        products={newArrivals}
        loading={productsLoading}
        background="cream"
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleWishlist}
        wishlistIds={wishlistIds}
        emptyMessage="New products will be added to this collection soon."
      />

      {/* ==========================================
          EDITORIAL BANNER
      ========================================== */}

      <section className="px-5 py-14 sm:px-8 lg:px-14">
        <div
          data-reveal
          className="relative mx-auto min-h-[440px] max-w-[1400px] overflow-hidden bg-[#28231e] sm:min-h-[530px]"
        >
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=90"
            alt="MAISON considered everyday style"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1800ms] hover:scale-105"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#1d1915]/90 via-[#1d1915]/55 to-transparent" />

          <div className="relative flex min-h-[440px] items-center px-7 py-16 sm:min-h-[530px] sm:px-14 lg:px-20">
            <div className="max-w-xl text-white">
              <p className="mb-6 text-[10px] font-semibold tracking-[0.4em] text-[#d2b28e]">
                THE MAISON EDIT
              </p>

              <h2 className="font-serif text-5xl leading-tight sm:text-6xl lg:text-7xl">
                Less, but
                <br />
                <span className="italic text-[#d2b28e]">
                  better.
                </span>
              </h2>

              <p className="mt-7 max-w-md text-sm leading-8 text-white/75">
                A considered collection built around simplicity,
                quality and timeless everyday style.
              </p>

              <Link
                to="/shop"
                className="group mt-9 inline-flex items-center gap-4 border border-white/80 px-8 py-5 text-[10px] font-semibold tracking-[0.2em] transition duration-500 hover:!bg-white hover:!text-[#28231e]"
              >
                DISCOVER THE EDIT

                <ArrowRight
                  size={15}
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
        eyebrow="MAISON FAVOURITES"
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
        eyebrow="SELECTED FOR YOU"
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

      <section className="bg-[#f5f2ed] px-5 py-20 sm:px-8 sm:py-28 lg:px-14">
        <div className="mx-auto grid max-w-[1400px] items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <div data-reveal className="relative order-1">
            <div className="absolute -bottom-5 -left-5 h-full w-full border border-[#c7ad91]" />

            <div className="maison-image-hover relative aspect-[5/4] overflow-hidden bg-[#e7dfd4]">
              <img
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=90"
                alt="Timeless MAISON fashion inspiration"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div data-reveal className="order-2 lg:pl-8">
            <p className="mb-5 text-[10px] font-semibold tracking-[0.35em] text-[#a37547]">
              OUR PHILOSOPHY
            </p>

            <h2 className="font-serif text-4xl leading-tight text-[#29251f] sm:text-5xl lg:text-6xl">
              Designed to be
              <br />
              <span className="italic text-[#a37547]">
                timeless.
              </span>
            </h2>

            <div className="maison-gold-line mt-8 h-px w-16 bg-[#a37547]" />

            <p className="mt-8 max-w-lg text-sm leading-8 text-[#77716a]">
              At MAISON, we believe great style is not about following
              every trend. It is about choosing quality, simplicity
              and pieces that feel right season after season.
            </p>

            <p className="mt-5 max-w-lg text-sm leading-8 text-[#77716a]">
              Thoughtful essentials and timeless design make everyday
              dressing feel effortless.
            </p>

            <Link
              to="/about"
              className="maison-underline mt-9 inline-flex items-center gap-3 pb-2 text-[10px] font-semibold tracking-[0.2em] text-[#554333] transition hover:text-[#a37547]"
            >
              DISCOVER OUR STORY
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ==========================================
    FINAL CTA
========================================== */}

<section className="relative overflow-hidden bg-[#f7f5f1] px-5 py-24 text-center text-[#191816] sm:px-8 sm:py-32">
  <div className="pointer-events-none absolute -left-32 -top-40 h-96 w-96 rounded-full border border-[#a37547]/15" />

  <div className="pointer-events-none absolute -bottom-48 -right-32 h-[500px] w-[500px] rounded-full border border-[#a37547]/15" />

  <div data-reveal className="relative z-10 mx-auto max-w-3xl">
    <Sparkles
      size={27}
      strokeWidth={1.2}
      className="mx-auto mb-7 text-[#a37547]"
    />

    <p className="mb-5 text-[10px] font-semibold tracking-[0.4em] text-[#a37547]">
      YOUR STYLE, YOUR MAISON
    </p>

    <h2 className="font-serif text-4xl font-normal leading-tight text-[#191816] sm:text-6xl">
      Find your everyday

      <span className="block italic text-[#a37547]">
        essential.
      </span>
    </h2>

    <p className="mx-auto mt-7 max-w-lg text-sm leading-8 text-[#191816]/60">
      Explore the collection and discover pieces chosen
      with care.
    </p>

    <Link
      to="/shop"
      className="group mt-10 inline-flex min-h-[54px] w-full max-w-[310px] items-center justify-center gap-4 rounded-sm !bg-black px-6 py-4 text-center text-[10px] font-semibold tracking-[0.18em] !text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:!bg-[#a37547] sm:w-auto sm:min-w-[280px] sm:px-10"
    >
      <span className="!text-white">SHOP THE COLLECTION</span>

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
