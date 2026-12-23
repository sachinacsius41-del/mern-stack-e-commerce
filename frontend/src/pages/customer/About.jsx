
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Heart,
  Leaf,
  Sparkles,
  Award,
} from 'lucide-react';
import api from '../../store/api/apiSlice';

const values = [
  {
    icon: Sparkles,
    number: '01',
    title: 'TIMELESS DESIGN',
    description:
      'Clean silhouettes and thoughtful details designed to remain relevant season after season.',
  },
  {
    icon: Award,
    number: '02',
    title: 'QUALITY FIRST',
    description:
      'Every detail matters. We believe in pieces that look beautiful, feel comfortable and last.',
  },
  {
    icon: Heart,
    number: '03',
    title: 'MADE TO BE LOVED',
    description:
      'Collections designed to become a natural and effortless part of your everyday life.',
  },
  {
    icon: Leaf,
    number: '04',
    title: 'CONSIDERED STYLE',
    description:
      'A thoughtful approach to modern fashion, with less noise, more meaning and lasting appeal.',
  },
];

const images = {
  story:
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=90',
};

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

function About() {
  const [banners, setBanners] = useState([]);
  const [bannerLoading, setBannerLoading] = useState(true);

  const loadBanners = useCallback(async (showLoader = false) => {
    if (showLoader) setBannerLoading(true);

    try {
      const response = await api.get('/banners', {
        params: { position: 'about' },
      });

      const bannerList = getBannerList(response);

      setBanners(
        bannerList
          .filter(
            (banner) =>
              banner?.isActive !== false &&
              getBannerImage(banner).trim(),
          )
          .sort(
            (a, b) =>
              Number(a.sortOrder || 0) - Number(b.sortOrder || 0),
          ),
      );
    } catch (error) {
      console.error('About banners could not be loaded:', error);
      setBanners([]);
    } finally {
      setBannerLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBanners(true);

    const handleFocus = () => {
      loadBanners(false);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadBanners(false);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [loadBanners]);

  useEffect(() => {
    const elements = document.querySelectorAll('.about-reveal');

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) =>
        element.classList.add('about-visible'),
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('about-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const heroBanner = banners[0];
  const editorialBanner = banners[1];

  const getBannerTitle = (banner, fallback) =>
    banner?.title?.trim() || fallback;

  const getBannerSubtitle = (banner, fallback) =>
    banner?.subtitle?.trim() || fallback;

  return (
    <main className="overflow-hidden bg-[#faf9f6] text-[#25231f]">
      <style>{`
        .about-reveal {
          opacity: 0;
          transform: translateY(32px);
          transition: opacity 850ms ease, transform 850ms cubic-bezier(.2,.7,.2,1);
        }

        .about-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .about-delay-1 { transition-delay: 120ms; }
        .about-delay-2 { transition-delay: 240ms; }
        .about-delay-3 { transition-delay: 360ms; }

        .about-image {
          transition: transform 1000ms cubic-bezier(.2,.7,.2,1);
        }

        .about-image-wrap:hover .about-image {
          transform: scale(1.045);
        }

        .about-cta {
          background: #25231f;
          color: #ffffff;
          transition: background-color 300ms ease, color 300ms ease,
            transform 300ms ease, box-shadow 300ms ease;
        }

        .about-cta:hover {
          background: #a37547;
          color: #ffffff;
          transform: translateY(-3px);
          box-shadow: 0 12px 28px rgba(163,117,71,.25);
        }

        .about-link {
          transition: color 250ms ease;
        }

        .about-link:hover {
          color: #a37547;
        }

        @media (prefers-reduced-motion: reduce) {
          .about-reveal,
          .about-image,
          .about-cta {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* BREADCRUMB + DYNAMIC ABOUT HERO */}
      <div className="mx-auto w-full max-w-[1500px] px-4 pb-7 pt-7 sm:px-6 sm:pb-10 sm:pt-10 lg:px-10">
        <div className="mb-6 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#999087]">
          <span>MAISON</span>
          <span>/</span>
          <span className="text-[#8f623b]">About</span>
        </div>

        {/* HERO BANNER - BLACK BACKGROUND FALLBACK */}
        <section className="relative mx-auto mb-10 min-h-[340px] w-full max-w-[1420px] overflow-hidden rounded-2xl border border-[#e8e0d5] bg-[#191816] shadow-[0_18px_50px_rgba(37,31,25,0.10)] sm:min-h-[410px] lg:min-h-[470px]">
          {heroBanner && getBannerImage(heroBanner) && (
            <picture className="absolute inset-0 block">
              {heroBanner.mobileImage && (
                <source
                  media="(max-width: 767px)"
                  srcSet={heroBanner.mobileImage}
                />
              )}

              <img
                src={getBannerImage(heroBanner)}
                alt={heroBanner.title || 'About MAISON'}
                className="h-full w-full object-cover object-center"
                fetchPriority="high"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </picture>
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" />

          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/25 sm:inset-5" />

          <div className="relative z-10 flex min-h-[340px] flex-col justify-center px-8 py-16 text-white sm:min-h-[410px] sm:px-14 lg:min-h-[470px] lg:px-20">
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#d0a77c]" />

              <span className="text-[9px] font-medium uppercase tracking-[0.45em] text-white/85 sm:text-[10px]">
                The MAISON collection
              </span>
            </div>

            <h1 className="max-w-3xl font-serif text-5xl font-light leading-[1.08] tracking-wide sm:text-6xl lg:text-8xl">
              {getBannerTitle(heroBanner, 'About MAISON')}
            </h1>

            <div className="my-7 h-px w-16 bg-[#c49a70]" />

            <p className="max-w-xl text-sm leading-7 text-white/85 sm:text-base">
              {getBannerSubtitle(
                heroBanner,
                'Thoughtful essentials. Timeless design. A more considered approach to everyday style.',
              )}
            </p>

            <div className="mt-9 flex items-center gap-3">
              <span className="h-px w-7 bg-white/60" />

              <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-white/85">
                Thoughtful essentials. Timeless design.
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* PHILOSOPHY */}
      <section className="px-6 py-28 text-center md:py-36">
        <div className="about-reveal mx-auto max-w-4xl">
          <p className="mb-7 text-[10px] font-medium tracking-[0.45em] text-[#a37547]">
            OUR PHILOSOPHY
          </p>

          <h2 className="font-serif text-4xl font-light leading-[1.2] md:text-6xl lg:text-7xl">
            Style is not about
            <span className="block">having more.</span>
            <span className="mt-2 block italic text-[#a37547]">
              It is about choosing better.
            </span>
          </h2>

          <p className="mx-auto mt-9 max-w-2xl text-sm leading-8 text-neutral-500 md:text-base">
            MAISON was created around a simple belief: everyday fashion should
            feel effortless, personal and timeless. We bring together
            considered design, beautiful details and pieces that fit naturally
            into your life.
          </p>

          <div className="mx-auto mt-10 h-px w-16 bg-[#a37547]" />
        </div>
      </section>

      {/* BRAND STORY */}
      <section className="mx-auto grid max-w-[1450px] items-center gap-14 px-6 pb-28 md:grid-cols-2 md:gap-24 md:px-14">
        <div className="about-reveal about-image-wrap relative">
          <div className="overflow-hidden">
            <img
              src={images.story}
              alt="A thoughtfully designed fashion boutique"
              className="about-image h-[460px] w-full object-cover md:h-[680px]"
              loading="lazy"
            />
          </div>

          <div className="absolute -bottom-7 -right-3 bg-[#a37547] px-8 py-7 text-white md:-right-7">
            <p className="font-serif text-4xl italic">MAISON</p>
            <p className="mt-2 text-[9px] tracking-[0.3em]">
              PREMIUM COLLECTION
            </p>
          </div>

          <div className="absolute -left-3 -top-3 -z-10 h-full w-full border border-[#d8c9b8] md:-left-5 md:-top-5" />
        </div>

        <div className="about-reveal about-delay-1 py-8 md:py-12">
          <p className="mb-6 text-[10px] font-medium tracking-[0.4em] text-[#a37547]">
            THE MAISON STORY
          </p>

          <h2 className="font-serif text-5xl font-light leading-tight md:text-7xl">
            Less,
            <span className="block italic text-[#a37547]">but better.</span>
          </h2>

          <div className="mt-8 h-px w-16 bg-[#a37547]" />

          <p className="mt-9 text-sm leading-8 text-neutral-600">
            We believe the best pieces are the ones you reach for again and
            again. The ones that make getting dressed feel simple, confident
            and uniquely yours.
          </p>

          <p className="mt-6 text-sm leading-8 text-neutral-600">
            At MAISON, we celebrate modern simplicity. Our approach is built
            around versatile essentials, balanced design and details that make
            a difference without demanding attention.
          </p>

          <p className="mt-6 text-sm leading-8 text-neutral-600">
            Because true style is not temporary. It is a feeling you carry
            with you, every day.
          </p>

          <Link
            to="/shop"
            className="about-link mt-10 inline-flex items-center gap-4 border-b border-[#a37547] pb-3 text-[10px] font-medium tracking-[0.25em]"
          >
            EXPLORE THE COLLECTION
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* SECOND DYNAMIC ABOUT BANNER */}
      {!bannerLoading && editorialBanner && (
        <div className="mx-auto w-full max-w-[1500px] px-4 py-4 sm:px-6 lg:px-10">
          <section className="relative mx-auto min-h-[300px] w-full max-w-[1420px] overflow-hidden rounded-2xl border border-[#e8e0d5] bg-[#191816] shadow-[0_18px_50px_rgba(37,31,25,0.10)] sm:min-h-[360px] lg:min-h-[410px]">
            {getBannerImage(editorialBanner) && (
              <picture className="absolute inset-0 block">
                {editorialBanner.mobileImage && (
                  <source
                    media="(max-width: 767px)"
                    srcSet={editorialBanner.mobileImage}
                  />
                )}

                <img
                  src={getBannerImage(editorialBanner)}
                  alt={editorialBanner.title || 'MAISON editorial'}
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none';
                  }}
                />
              </picture>
            )}

            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" />

            <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/25 sm:inset-5" />

            <div className="relative z-10 flex min-h-[300px] flex-col justify-center px-8 py-14 text-white sm:min-h-[360px] sm:px-14 lg:min-h-[410px] lg:px-20">
              <div className="mb-7 flex items-center gap-3">
                <span className="h-px w-9 bg-[#d0a77c]" />

                <span className="text-[9px] font-medium uppercase tracking-[0.45em] text-white/85 sm:text-[10px]">
                  The art of everyday style
                </span>
              </div>

              <h2 className="max-w-3xl font-serif text-4xl font-light leading-[1.12] tracking-wide sm:text-5xl lg:text-7xl">
                {editorialBanner.title}
              </h2>

              {editorialBanner.subtitle && (
                <>
                  <div className="my-7 h-px w-16 bg-[#c49a70]" />

                  <p className="max-w-xl text-sm leading-7 text-white/85 sm:text-base">
                    {editorialBanner.subtitle}
                  </p>
                </>
              )}
            </div>
          </section>
        </div>
      )}

      {/* VALUES */}
      <section className="mx-auto max-w-[1450px] px-6 py-28 md:px-14 md:py-36">
        <div className="about-reveal mb-16 text-center">
          <p className="mb-6 text-[10px] font-medium tracking-[0.45em] text-[#a37547]">
            WHAT WE BELIEVE IN
          </p>

          <h2 className="font-serif text-5xl font-light md:text-7xl">
            The MAISON values
          </h2>

          <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-neutral-500">
            A few simple principles shape everything we do and everything we
            bring into our collection.
          </p>
        </div>

        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value, index) => {
            const Icon = value.icon;

            return (
              <div
                key={value.number}
                className={`about-reveal border-t border-[#ded9d0] pt-8 ${
                  index === 1 ? 'about-delay-1' : ''
                } ${index === 2 ? 'about-delay-2' : ''} ${
                  index === 3 ? 'about-delay-3' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon
                    size={27}
                    strokeWidth={1.2}
                    className="text-[#a37547]"
                  />

                  <span className="text-xs tracking-widest text-neutral-400">
                    {value.number}
                  </span>
                </div>

                <h3 className="mt-9 text-xs font-semibold tracking-[0.2em]">
                  {value.title}
                </h3>

                <p className="mt-5 text-sm leading-8 text-neutral-500">
                  {value.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#eeeae3] px-6 py-28 text-center md:py-36">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#d8c9b8]/60" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-[#d8c9b8]/60" />

        <div className="about-reveal relative z-10 mx-auto max-w-3xl">
          <p className="mb-7 text-[10px] font-medium tracking-[0.45em] text-[#a37547]">
            YOUR STYLE, YOUR STORY
          </p>

          <h2 className="font-serif text-4xl font-light leading-tight md:text-7xl">
            Find your
            <span className="block italic text-[#a37547]">
              everyday favourite.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-neutral-500">
            Explore considered essentials and discover a more timeless
            approach to your wardrobe.
          </p>

         <Link
  to="/shop"
  className="about-cta mt-10 inline-flex min-h-[54px] w-full max-w-[310px] items-center justify-center gap-4 rounded-sm !bg-black px-6 py-4 text-center text-[10px] font-semibold tracking-[0.18em] !text-white shadow-md transition-all duration-300 hover:!bg-[#a37547] sm:w-auto sm:min-w-[280px] sm:px-10"
>
  <span className="!text-white">SHOP THE COLLECTION</span>
  <ArrowRight size={16} className="shrink-0 !text-white" />
</Link>
          <p className="mt-12 font-serif text-2xl italic tracking-wide text-[#a37547]">
            MAISON
          </p>
        </div>
      </section>
    </main>
  );
}

export default About;
