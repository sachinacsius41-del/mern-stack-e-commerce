
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  MessageSquare,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Quote,
  ArrowRight,
  ArrowUpRight,
  UserRound,
  Sparkles,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

import reviewService from '../../services/reviewService';
import bannerService from '../../services/bannerService';

function formatDate(value) {
  if (!value) return '';

  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function RatingStars({ rating = 0, size = 15 }) {
  const value = Math.max(0, Math.min(5, Number(rating)));

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= value
              ? 'fill-[#a37547] text-[#a37547]'
              : 'text-[#ded8ce]'
          }
        />
      ))}
    </div>
  );
}

function CustomerAvatar({ user }) {
  const [failed, setFailed] = useState(false);

  const name = user?.name || 'Customer';

  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase() || 'C';

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e8dfd2] bg-[#f1e9de] font-serif text-base font-semibold text-[#a37547]">
      {user?.avatar && !failed ? (
        <img
          src={user.avatar}
          alt={`${name} profile`}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        initials
      )}
    </div>
  );
}

function ReviewCard({ review }) {
  const user = review.user;
  const product = review.product;

  return (
    <article className="group flex h-full flex-col rounded-xl border border-[#e9e3da] bg-white p-6 shadow-[0_5px_25px_rgba(35,29,22,0.035)] transition duration-300 hover:-translate-y-1 hover:border-[#cbb89f] hover:shadow-[0_15px_35px_rgba(35,29,22,0.08)] sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <RatingStars rating={review.rating} />

        {review.isFeatured && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5eee6] px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#a37547]">
            <Sparkles size={11} />
            Featured
          </span>
        )}
      </div>

      <div className="relative mt-6 flex-1">
        <Quote
          size={26}
          className="absolute -left-1 -top-2 text-[#a37547]/15"
        />

        {review.title && (
          <h3 className="relative mb-3 pl-7 font-serif text-xl font-semibold leading-snug text-[#29231f]">
            {review.title}
          </h3>
        )}

        <p className="relative whitespace-pre-line pl-7 text-sm leading-7 text-[#6d665e]">
          {review.comment || 'No written review.'}
        </p>
      </div>

      <div className="mt-7 border-t border-[#eee9e2] pt-5">
        <div className="flex items-center gap-3">
          <CustomerAvatar user={user} />

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#29231f]">
              {user?.name || 'Verified Customer'}
            </p>

            <p className="mt-1 text-[11px] text-[#999188]">
              Customer review
            </p>
          </div>

          <span className="shrink-0 text-[10px] text-[#999188]">
            {formatDate(review.createdAt)}
          </span>
        </div>

        {product && (
          <Link
            to={product._id ? `/product/${product._id}` : '/shop'}
            className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-[#faf8f5] px-4 py-3 transition hover:bg-[#f3ede5]"
          >
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#a37547]">
                Reviewed product
              </p>

              <p className="mt-1 truncate text-xs font-semibold text-[#514940]">
                {product.name || 'MAISON Product'}
              </p>
            </div>

            <ArrowRight
              size={15}
              className="shrink-0 text-[#a37547] transition group-hover:translate-x-1"
            />
          </Link>
        )}
      </div>
    </article>
  );
}

export default function Reviews() {
  const [reviews, setReviews] = useState([]);

  const [stats, setStats] = useState({
    averageRating: 0,
    totalReviews: 0,
  });

  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
  });

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [pageBanner, setPageBanner] = useState(null);

  // Load Reviews page banner from admin
  useEffect(() => {
    let cancelled = false;

    const loadBanner = async () => {
      try {
        const response = await bannerService.getPublicBanners('reviews');
        const banners = response?.banners || [];

        if (!cancelled) {
          setPageBanner(banners[0] || null);
        }
      } catch (error) {
        if (!cancelled) {
          setPageBanner(null);
        }
      }
    };

    loadBanner();

    return () => {
      cancelled = true;
    };
  }, []);

  const loadReviews = async (currentPage = 1) => {
    setLoading(true);

    try {
      const data = await reviewService.getPublicReviews({
        page: currentPage,
        limit: 12,
      });

      setReviews(data?.reviews || []);

      setStats(
        data?.stats || {
          averageRating: 0,
          totalReviews: 0,
        }
      );

      setPagination(
        data?.pagination || {
          page: currentPage,
          pages: 1,
          total: 0,
        }
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to load customer reviews.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews(page);
  }, [page]);

  const heroImage =
    pageBanner?.mobileImage || pageBanner?.image || '';

  return (
    <main className="min-h-screen bg-[#faf9f6]">
      {/* HERO - ADMIN MANAGED BANNER */}
      <section className="relative overflow-hidden border-b border-[#e9e3da] bg-[#211e1a]">
        {heroImage && (
          <img
            src={heroImage}
            alt={pageBanner?.title || 'MAISON Customer Reviews'}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        <div
          className={`absolute inset-0 ${
            heroImage
              ? 'bg-[#191816]/65'
              : 'bg-gradient-to-br from-[#211e1a] via-[#29231f] to-[#191816]'
          }`}
        />

        {!heroImage && (
          <>
            <div className="absolute -right-24 -top-32 h-[380px] w-[380px] rounded-full border border-[#a37547]/15" />

            <div className="absolute -right-10 -top-16 h-[280px] w-[280px] rounded-full border border-[#a37547]/15" />
          </>
        )}

        <div className="relative mx-auto max-w-[1200px] px-5 py-20 text-center sm:px-8 sm:py-28">
          <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-[#c49a6c]">
            The MAISON experience
          </p>

          <h1 className="mt-5 font-serif text-4xl font-medium tracking-wide text-[#f8f5ef] sm:text-6xl">
            {pageBanner?.title || 'Words of Appreciation'}
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            {pageBanner?.subtitle ||
              'Discover what our customers have to say about their experience with the MAISON collection.'}
          </p>

          <div className="mx-auto mt-8 flex items-center justify-center gap-2">
            <span className="h-px w-10 bg-[#a37547]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#c49a6c]" />
            <span className="h-px w-10 bg-[#a37547]" />
          </div>
        </div>
      </section>

      {/* RATING SUMMARY */}
      <section className="relative z-10 mx-auto -mt-8 max-w-[1000px] px-5 sm:px-8">
        <div className="grid overflow-hidden rounded-xl border border-[#e9e3da] bg-white shadow-[0_12px_40px_rgba(35,29,22,0.07)] sm:grid-cols-2">
          <div className="flex items-center justify-center gap-5 border-b border-[#eee9e2] p-7 sm:border-b-0 sm:border-r">
            <div>
              <p className="font-serif text-5xl font-semibold text-[#29231f]">
                {Number(stats.averageRating || 0).toFixed(1)}
              </p>

              <div className="mt-2">
                <RatingStars rating={stats.averageRating} size={17} />
              </div>
            </div>

            <div className="border-l border-[#eee9e2] pl-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a37547]">
                Customer rating
              </p>

              <p className="mt-2 text-xs text-[#858078]">
                Based on published reviews
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-5 p-7">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f5eee6]">
              <MessageSquare
                size={25}
                className="text-[#a37547]"
              />
            </div>

            <div>
              <p className="font-serif text-4xl font-semibold text-[#29231f]">
                {Number(stats.totalReviews || 0).toLocaleString('en-IN')}
              </p>

              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a37547]">
                Published reviews
              </p>

              <p className="mt-1 text-xs text-[#858078]">
                Shared by our customers
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="mx-auto max-w-[1400px] px-5 pb-20 pt-16 sm:px-8 lg:px-12">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#a37547]">
              Customer stories
            </p>

            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#29231f] sm:text-4xl">
              What Our Customers Say
            </h2>

            <p className="mt-3 text-sm text-[#858078]">
              Genuine feedback from the MAISON community.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadReviews(page)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#e5ded4] bg-white px-4 py-3 text-xs font-semibold text-[#514940] transition hover:border-[#a37547] hover:text-[#a37547] disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={15}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh reviews
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex items-center gap-3 text-sm text-[#858078]">
              <RefreshCw
                size={20}
                className="animate-spin text-[#a37547]"
              />
              Loading customer reviews...
            </div>
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-xl border border-[#e9e3da] bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f5eee6]">
              <UserRound
                size={28}
                className="text-[#a37547]"
              />
            </div>

            <h3 className="mt-5 font-serif text-2xl font-semibold text-[#29231f]">
              Be the first to share your experience
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#858078]">
              Our customer stories will appear here once reviews
              have been approved.
            </p>

            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 bg-[#a37547] px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#805832]"
            >
              Explore collection
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {reviews.map((review) => (
                <ReviewCard
                  key={review._id}
                  review={review}
                />
              ))}
            </div>

            {/* PAGINATION */}
            {pagination.pages > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((current) => current - 1)}
                  className="flex h-11 items-center gap-2 rounded-lg border border-[#e5ded4] bg-white px-4 text-xs font-semibold text-[#514940] transition hover:border-[#a37547] hover:text-[#a37547] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <span className="px-3 text-xs font-medium text-[#858078]">
                  Page {pagination.page || page} of {pagination.pages}
                </span>

                <button
                  type="button"
                  disabled={page >= pagination.pages || loading}
                  onClick={() => setPage((current) => current + 1)}
                  className="flex h-11 items-center gap-2 rounded-lg border border-[#e5ded4] bg-white px-4 text-xs font-semibold text-[#514940] transition hover:border-[#a37547] hover:text-[#a37547] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* BOTTOM CTA */}
      <section className="relative overflow-hidden bg-[#eeeae3] px-6 py-24 text-center md:py-32">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-[#a37547]/15" />

        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-[#a37547]/15" />

        <div className="contact-reveal relative z-10 mx-auto max-w-3xl">
          <p className="mb-6 text-[10px] font-semibold tracking-[0.45em] text-[#a37547]">
            YOUR EXPERIENCE MATTERS
          </p>

          <h2 className="font-serif text-4xl font-light leading-tight text-[#25231f] md:text-6xl">
            Your story could
            <span className="mt-2 block italic text-[#a37547]">
              inspire someone.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-lg text-sm leading-8 text-[#77716a]">
            Have you found something you love at MAISON? Share your
            experience and help others discover pieces worth keeping.
          </p>

        <Link
  to="/shop"
  className="contact-bottom-button mt-10 inline-flex min-h-[54px] w-full max-w-[310px] items-center justify-center gap-4 rounded-sm !bg-black px-6 py-4 text-center text-[10px] font-semibold tracking-[0.18em] !text-white shadow-md transition-all duration-300 hover:!bg-[#a37547] sm:w-auto sm:min-w-[280px] sm:px-10"
>
  <span className="!text-white">DISCOVER THE COLLECTION</span>
  <ArrowUpRight
    size={17}
    strokeWidth={1.7}
    className="shrink-0 !text-white"
  />
</Link>

          <div className="mx-auto mt-12 h-px w-14 bg-[#a37547]/50" />

          <p className="mt-7 font-serif text-2xl italic tracking-wide text-[#a37547]">
            MAISON
          </p>

          <p className="mt-2 text-[9px] tracking-[0.35em] text-[#928a80]">
            PREMIUM COLLECTION
          </p>
        </div>
      </section>
    </main>
  );
}
