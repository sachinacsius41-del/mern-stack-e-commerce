import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  Sparkles,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';

import { fetchCategories } from '../../store/slices/categorySlice';
import api from '../../store/api/apiSlice';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=85';

// ---------------------------------------------
// Banner helpers
// ---------------------------------------------

function getBannerList(response) {
  const data = response?.data;

  if (Array.isArray(data?.banners)) {
    return data.banners;
  }

  if (Array.isArray(data?.data?.banners)) {
    return data.data.banners;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  if (Array.isArray(data)) {
    return data;
  }

  return [];
}

function getImageUrl(image) {
  if (typeof image === 'string') {
    return image.trim();
  }

  if (typeof image?.url === 'string') {
    return image.url.trim();
  }

  return '';
}

function getBannerImage(banner) {
  return (
    getImageUrl(banner?.image) ||
    getImageUrl(banner?.imageUrl)
  );
}

function getCategoryImage(category) {
  return (
    getImageUrl(category?.image) ||
    getImageUrl(category?.imageUrl) ||
    FALLBACK_IMAGE
  );
}

function handleImageError(event) {
  const image = event.currentTarget;

  if (image.dataset.fallback === 'true') {
    image.style.visibility = 'hidden';
    return;
  }

  image.dataset.fallback = 'true';
  image.src = FALLBACK_IMAGE;
}

// ---------------------------------------------
// Premium category card
// ---------------------------------------------

function CategoryCard({ category, index }) {
  const categoryId = category._id || category.id;

  const categoryImage = getCategoryImage(category);

  const collectionNumber = String(index + 1).padStart(2, '0');

  return (
    <Link
      to={`/shop?category=${categoryId}`}
      aria-label={`Explore ${category.name} collection`}
      className="
        group relative block min-w-0 overflow-hidden
        rounded-[20px] border border-[#e5ddd2]
        bg-[#eee9e1]
        shadow-[0_8px_25px_rgba(41,35,31,0.06)]
        transition-all duration-500
        hover:-translate-y-1
        hover:border-[#b99067]
        hover:shadow-[0_18px_40px_rgba(41,35,31,0.14)]
        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-[#a37547]
      "
    >
      {/* Category image */}
      <div className="relative aspect-[4/5] overflow-hidden">
        <img
          src={categoryImage}
          alt={category.name}
          loading="lazy"
          onError={handleImageError}
          className="
            absolute inset-0 h-full w-full
            object-cover object-center
            transition-transform duration-700 ease-out
            group-hover:scale-[1.06]
          "
        />

        {/* Editorial image overlay */}
        <div
          className="
            pointer-events-none absolute inset-0
            bg-gradient-to-t
            from-[#191816]/90
            via-[#191816]/15
            to-[#191816]/10
          "
        />

        {/* Collection number */}
        <div className="absolute left-4 top-4 sm:left-5 sm:top-5">
          <span
            className="
              inline-flex items-center gap-2
              rounded-full border border-white/30
              bg-[#191816]/25 px-3 py-1.5
              text-[10px] font-medium tracking-[0.15em]
              text-white backdrop-blur-md
            "
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#d6b28b]" />
            {collectionNumber}
          </span>
        </div>

        {/* Category information */}
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 lg:p-6">
          <p
            className="
              mb-2 text-[9px] font-semibold uppercase
              tracking-[0.24em] text-[#e3c6a5]
              sm:text-[10px]
            "
          >
            MAISON Collection
          </p>

          <div className="flex items-end justify-between gap-2">
            <h3
              className="
                font-serif text-[22px] font-normal
                leading-tight text-white
                sm:text-2xl lg:text-[28px]
              "
            >
              {category.name}
            </h3>

            <span
              className="
                flex h-9 w-9 shrink-0 items-center
                justify-center rounded-full
                border border-white/40
                bg-white/15 text-white
                backdrop-blur-md
                transition-all duration-300
                group-hover:border-[#a37547]
                group-hover:bg-[#a37547]
                sm:h-11 sm:w-11
              "
            >
              <ArrowUpRight
                size={19}
                strokeWidth={1.7}
              />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// ---------------------------------------------
// Loading skeleton
// ---------------------------------------------

function CategorySkeleton() {
  return (
    <div
      className="
        aspect-[4/5] animate-pulse
        rounded-[20px] border border-[#e9e4dc]
        bg-[#eae4db]
      "
    />
  );
}

// ---------------------------------------------
// Main Categories page
// ---------------------------------------------

function Categories() {
  const dispatch = useDispatch();

  const {
    categories = [],
    loading,
    error,
  } = useSelector((state) => state.categories);

  const [banner, setBanner] = useState(null);

  const loadBanners = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: {
          position: 'category',
        },
      });

      const activeBanners = getBannerList(response)
        .filter(
          (item) =>
            item?.isActive !== false &&
            getBannerImage(item)
        )
        .sort(
          (a, b) =>
            Number(a.sortOrder || 0) -
            Number(b.sortOrder || 0)
        );

      setBanner(activeBanners[0] || null);
    } catch (error) {
      console.error('Unable to load category banner:', error);
      setBanner(null);
    }
  }, []);

  useEffect(() => {
    dispatch(fetchCategories());
    loadBanners();

    const handleFocus = () => {
      loadBanners();
    };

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
  }, [dispatch, loadBanners]);

  const bannerImage = getBannerImage(banner);

  const mobileImage = getImageUrl(
    banner?.mobileImage
  );

  const bannerTitle =
    banner?.title?.trim() || 'Explore Collections';

  const bannerSubtitle =
    banner?.subtitle?.trim() ||
    'Discover our curated collections, thoughtfully selected for your everyday style.';

  const categoryList = Array.isArray(categories)
    ? categories.filter(
        (category) => category?._id || category?.id
      )
    : [];

  return (
    <main className="min-h-screen bg-[#f7f5f1] text-[#191816]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-7 lg:px-10">

        {/* ---------------------------------------
            PREMIUM DYNAMIC HERO
        --------------------------------------- */}

        <section
          className="
            relative mt-5 overflow-hidden
            rounded-[24px] border border-[#ded5c9]
            bg-[#25231f]
            shadow-[0_12px_35px_rgba(41,35,31,0.09)]
            sm:mt-7 sm:rounded-[28px]
          "
        >
          {/* Dynamic banner image */}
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
                fetchPriority="high"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
                className="
                  absolute inset-0 h-full w-full
                  object-cover object-center
                "
              />
            </picture>
          )}

          {/* Hero gradient */}
          <div
            className="
              absolute inset-0
              bg-gradient-to-r
              from-[#191816]/95
              via-[#191816]/75
              to-[#191816]/25
            "
          />

          <div
            className="
              absolute inset-0
              bg-gradient-to-t
              from-[#191816]/35
              via-transparent
              to-transparent
            "
          />

          {/* Inner decorative border */}
          <div
            className="
              pointer-events-none absolute
              inset-3 rounded-[17px]
              border border-white/15
              sm:inset-4 sm:rounded-[20px]
            "
          />

          {/* Hero content */}
          <div
            className="
              relative z-10 flex min-h-[230px]
              items-center px-8 py-10
              sm:min-h-[270px] sm:px-12
              lg:min-h-[310px] lg:px-16
            "
          >
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#d4ae83]" />

                <p
                  className="
                    text-[10px] font-semibold uppercase
                    tracking-[0.3em] text-[#e1bd96]
                  "
                >
                  MAISON / Collections
                </p>
              </div>

              <h1
                className="
                  mt-4 font-serif text-4xl
                  font-normal leading-[1.1]
                  tracking-tight text-white
                  sm:text-5xl lg:text-6xl
                "
              >
                {bannerTitle}
              </h1>

              <p
                className="
                  mt-4 max-w-lg text-sm
                  leading-6 text-white/80
                  sm:text-base sm:leading-7
                "
              >
                {bannerSubtitle}
              </p>

              
            </div>
          </div>
        </section>

        {/* ---------------------------------------
            COLLECTIONS SECTION
        --------------------------------------- */}

        <section
          id="collections"
          className="scroll-mt-28 pb-16 pt-10 sm:pb-20 sm:pt-14"
        >
          {/* Section heading */}
          <div
            className="
              mb-7 flex flex-col gap-4
              border-b border-[#e4dcd1] pb-6
              sm:mb-9 sm:flex-row
              sm:items-end sm:justify-between
            "
          >
            <div>
              <div className="mb-3 flex items-center gap-2">
                <Sparkles
                  size={15}
                  strokeWidth={1.6}
                  className="text-[#a37547]"
                />

                <p
                  className="
                    text-[10px] font-semibold uppercase
                    tracking-[0.26em] text-[#a37547]
                  "
                >
                  Curated by MAISON
                </p>
              </div>

              <h2
                className="
                  font-serif text-3xl font-normal
                  leading-tight tracking-tight
                  text-[#191816]
                  sm:text-4xl lg:text-[42px]
                "
              >
                Shop by Category
              </h2>

              <p
                className="
                  mt-2 max-w-xl text-sm
                  leading-6 text-[#81796f]
                "
              >
                Explore each collection and discover
                the pieces that match your style.
              </p>
            </div>

            {!loading && !error && (
              <div
                className="
                  inline-flex w-fit items-center gap-2
                  rounded-full border border-[#e4d9ca]
                  bg-white px-4 py-2
                  text-xs font-medium text-[#766554]
                  shadow-[0_3px_12px_rgba(41,35,31,0.04)]
                "
              >
                <LayoutGrid
                  size={15}
                  className="text-[#a37547]"
                />

                {categoryList.length}{' '}
                {categoryList.length === 1
                  ? 'Collection'
                  : 'Collections'}
              </div>
            )}
          </div>

          {/* Loading state */}
          {loading && categoryList.length === 0 && (
            <div
              className="
                grid grid-cols-2 gap-4
                sm:gap-6
                lg:grid-cols-3
                xl:grid-cols-4
              "
              aria-label="Loading categories"
            >
              {Array.from({ length: 4 }).map((_, index) => (
                <CategorySkeleton key={index} />
              ))}
            </div>
          )}

          {/* Error state */}
          {!loading && error && categoryList.length === 0 && (
            <div
              className="
                rounded-[24px] border border-[#e5ddd2]
                bg-white px-6 py-14 text-center
                shadow-[0_10px_30px_rgba(41,35,31,0.04)]
              "
            >
              <div
                className="
                  mx-auto flex h-14 w-14
                  items-center justify-center
                  rounded-full bg-[#f3eee7]
                  text-[#a37547]
                "
              >
                <RefreshCw size={23} />
              </div>

              <h3 className="mt-5 font-serif text-2xl">
                Unable to load collections
              </h3>

              <p className="mt-2 text-sm text-[#81796f]">
                Please try again to view our categories.
              </p>

              <button
                type="button"
                onClick={() => dispatch(fetchCategories())}
                className="
                  mt-6 inline-flex min-h-12
                  items-center justify-center gap-2
                  rounded-full bg-[#191816]
                  px-7 text-sm font-semibold
                  !text-white
                  transition-all duration-300
                  hover:bg-[#a37547]
                  focus-visible:outline-2
                  focus-visible:outline-offset-4
                  focus-visible:outline-[#a37547]
                "
              >
                <RefreshCw size={16} />
                Try again
              </button>
            </div>
          )}

          {/* Category grid */}
          {categoryList.length > 0 && (
            <div
              className="
                grid grid-cols-2 gap-4
                sm:gap-6
                lg:grid-cols-3
                xl:grid-cols-4
                xl:gap-7
              "
            >
              {categoryList.map((category, index) => (
                <CategoryCard
                  key={category._id || category.id}
                  category={category}
                  index={index}
                />
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && categoryList.length === 0 && (
            <div
              className="
                flex flex-col items-center
                rounded-[24px] border border-[#e5ddd2]
                bg-white px-6 py-14 text-center
                shadow-[0_10px_35px_rgba(41,35,31,0.05)]
                sm:py-16
              "
            >
              <div
                className="
                  flex h-16 w-16 items-center
                  justify-center rounded-full
                  border border-[#e8d9c8]
                  bg-[#f5efe7] text-[#a37547]
                "
              >
                <LayoutGrid
                  size={27}
                  strokeWidth={1.5}
                />
              </div>

              <p
                className="
                  mt-6 text-[10px] font-semibold
                  uppercase tracking-[0.25em]
                  text-[#a37547]
                "
              >
                MAISON Collections
              </p>

              <h3
                className="
                  mt-3 font-serif text-3xl
                  text-[#191816]
                "
              >
                No collections available
              </h3>

              <p
                className="
                  mt-3 max-w-sm text-sm
                  leading-6 text-[#81796f]
                "
              >
                New collections will appear here
                when they become available.
              </p>

              <Link
                to="/shop"
                className="
                  group mt-6 inline-flex min-h-12
                  items-center justify-center gap-3
                  rounded-full bg-[#191816]
                  px-7 text-sm font-semibold
                  !text-white
                  shadow-[0_6px_18px_rgba(25,24,22,0.15)]
                  transition-all duration-300
                  hover:-translate-y-0.5
                  hover:bg-[#a37547]
                  focus-visible:outline-2
                  focus-visible:outline-offset-4
                  focus-visible:outline-[#a37547]
                "
              >
                Explore shop

                <ArrowRight
                  size={17}
                  className="
                    transition-transform duration-300
                    group-hover:translate-x-1
                  "
                />
              </Link>
            </div>
          )}

          {/* Background refresh indicator */}
          {loading && categoryList.length > 0 && (
            <div className="mt-5 flex items-center gap-2 text-xs text-[#81796f]">
              <LoaderCircle
                size={15}
                className="animate-spin text-[#a37547]"
              />
              Updating collections...
            </div>
          )}
        </section>

        {/* ---------------------------------------
            PREMIUM BOTTOM SHOP CTA
        --------------------------------------- */}

        <section
          className="
            mb-10 flex flex-col items-start
            justify-between gap-5
            rounded-[22px] border border-[#e4d9cb]
            bg-[#eee8df] px-6 py-7
            sm:flex-row sm:items-center sm:px-9
          "
        >
          <div>
            <p
              className="
                text-[10px] font-semibold uppercase
                tracking-[0.25em] text-[#a37547]
              "
            >
              The MAISON Edit
            </p>

            <h3
              className="
                mt-2 font-serif text-2xl
                text-[#191816] sm:text-3xl
              "
            >
              Discover the entire collection
            </h3>
          </div>

          <Link
            to="/shop"
            className="
              group inline-flex min-h-12
              shrink-0 items-center justify-center gap-3
              rounded-full bg-[#191816]
              px-7 py-3 text-sm font-semibold
              !text-white
              shadow-[0_6px_18px_rgba(25,24,22,0.14)]
              transition-all duration-300
              hover:-translate-y-0.5
              hover:bg-[#a37547]
              hover:shadow-[0_10px_22px_rgba(163,117,71,0.25)]
              focus-visible:outline-2
              focus-visible:outline-offset-4
              focus-visible:outline-[#a37547]
            "
          >
            Shop all products

            <ArrowRight
              size={17}
              className="
                transition-transform duration-300
                group-hover:translate-x-1
              "
            />
          </Link>
        </section>
      </div>
    </main>
  );
}

export default Categories;