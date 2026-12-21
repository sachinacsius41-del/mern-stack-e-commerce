
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight } from 'lucide-react';

import { fetchCategories } from '../../store/slices/categorySlice';
import api from '../../store/api/apiSlice';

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

function Categories() {
  const dispatch = useDispatch();

  const { categories = [], loading } = useSelector(
    (state) => state.categories
  );

  const [banners, setBanners] = useState([]);

  const loadBanners = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'category' },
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
              Number(a.sortOrder || 0) - Number(b.sortOrder || 0)
          )
      );
    } catch (error) {
      console.error('Category banners could not be loaded:', error);
      setBanners([]);
    }
  }, []);

  useEffect(() => {
    dispatch(fetchCategories());
    loadBanners();

    const handleFocus = () => loadBanners();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadBanners();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [dispatch, loadBanners]);

  const heroBanner = banners[0];

  return (
    <main className="maison-page min-h-screen">

      {/* DYNAMIC CATEGORY BANNER */}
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
                alt={heroBanner.title || 'MAISON Categories'}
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
                Discover MAISON
              </span>
            </div>

            <h1 className="max-w-3xl font-serif text-5xl font-light leading-[1.08] tracking-wide sm:text-6xl lg:text-8xl">
              {heroBanner?.title?.trim() || 'All Categories'}
            </h1>

            <div className="my-7 h-px w-16 bg-[#c49a70]" />

            <p className="max-w-xl text-sm leading-7 text-white/85 sm:text-base">
              {heroBanner?.subtitle?.trim() ||
                'Explore thoughtfully selected collections and discover timeless pieces curated for your style.'}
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

      {/* CATEGORIES */}
      <section className="mx-auto max-w-[1420px] px-5 pb-16 pt-5 sm:px-8 sm:pb-20 lg:px-12">

        <div className="flex flex-col justify-between gap-4 border-b border-[#e9e4dc] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="maison-eyebrow">
              EXPLORE MAISON
            </p>

            <h2 className="maison-heading mt-3 text-3xl text-[#29241f] sm:text-4xl">
              Our Collections
            </h2>

            <p className="mt-3 text-sm text-[#948c82]">
              Explore our collections and find something that feels like you.
            </p>
          </div>

          {!loading && categories.length > 0 && (
            <p className="text-xs font-medium tracking-wider text-[#948c82]">
              {categories.length} {categories.length === 1 ? 'CATEGORY' : 'CATEGORIES'}
            </p>
          )}
        </div>

        {loading ? (
          <div className="flex min-h-[250px] items-center justify-center">
            <p className="text-sm text-[#948c82]">
              Loading categories...
            </p>
          </div>
        ) : categories.length > 0 ? (
          <div className="mt-9 grid grid-cols-2 gap-x-5 gap-y-9 sm:gap-x-7 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4">

            {categories.map((category) => {
              const categoryImage =
                category.image?.url ||
                category.image ||
                'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80';

              return (
                <Link
                  key={category._id}
                  to={`/shop?category=${category._id}`}
                  className="group block"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-[#e9e4dc] bg-[#f4f1ec] shadow-sm">
                    <img
                      src={categoryImage}
                      alt={category.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-70 transition duration-300 group-hover:opacity-100" />

                    <div className="absolute bottom-4 right-4 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full border border-white/50 bg-white/15 text-white opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <ArrowRight size={16} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <h3 className="maison-heading text-base text-[#29241f] transition-colors duration-300 group-hover:text-[#a37547] sm:text-lg">
                      {category.name}
                    </h3>

                    <ArrowRight
                      size={15}
                      className="shrink-0 text-[#a37547] transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </div>
                </Link>
              );
            })}

          </div>
        ) : (
          <div className="maison-card mt-10 px-6 py-16 text-center">
            <p className="maison-heading text-2xl text-[#29241f]">
              No categories available
            </p>

            <p className="mt-3 text-sm text-[#948c82]">
              Please check back soon for our latest collections.
            </p>

            <Link
              to="/shop"
              className="maison-btn-primary mt-7"
            >
              EXPLORE SHOP <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}

export default Categories;
