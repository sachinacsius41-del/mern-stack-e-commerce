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

const containerClass =
  'mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8';

function formatDate(value) {
  if (!value) return '';

  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function RatingStars({ rating = 0, size = 16 }) {
  const value = Math.max(0, Math.min(5, Number(rating) || 0));

  return (
    <div
      className="flex items-center gap-1"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          strokeWidth={1.6}
          className={
            star <= value
              ? 'fill-[#a37547] text-[#a37547]'
              : 'fill-[#eee9e1] text-[#ded8ce]'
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
    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e8dfd2] bg-[#f1e9de] font-serif text-base font-semibold text-[#a37547]">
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
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#e7e1d8] bg-white p-5 shadow-[0_4px_16px_rgba(35,29,22,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#c6aa89] hover:shadow-[0_12px_30px_rgba(35,29,22,0.08)] sm:p-6">
      {/* TOP ACCENT */}
      <div className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#a37547] transition-transform duration-300 group-hover:scale-x-100" />

      {/* RATING */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <RatingStars rating={review.rating} />

        {review.isFeatured && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e9d9c5] bg-[#f7f0e7] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#a37547]">
            <Sparkles size={11} />
            Featured
          </span>
        )}
      </div>

      {/* REVIEW CONTENT */}
      <div className="relative mt-5 flex-1">
        <Quote
          size={26}
          strokeWidth={1.4}
          className="absolute left-0 top-0 text-[#a37547]/35"
        />

        <div className="pl-9">
          {review.title && (
            <h3 className="mb-2 font-serif text-xl font-semibold leading-snug text-[#29231f]">
              {review.title}
            </h3>
          )}

          <p className="whitespace-pre-line text-sm leading-7 text-[#6d665e]">
            {review.comment || 'No written review.'}
          </p>
        </div>
      </div>

      {/* CUSTOMER DETAILS */}
      <div className="mt-6 border-t border-[#eee9e2] pt-4">
        <div className="flex items-center gap-3">
          <CustomerAvatar user={user} />

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#29231f]">
              {user?.name || 'MAISON Customer'}
            </p>

            <p className="mt-0.5 text-xs text-[#928a80]">
              Customer review
            </p>
          </div>

          {review.createdAt && (
            <span className="shrink-0 text-[11px] text-[#928a80]">
              {formatDate(review.createdAt)}
            </span>
          )}
        </div>

        {/* REVIEWED PRODUCT */}
        {product && (
          <Link
            to={product._id ? `/product/${product._id}` : '/shop'}
            className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#eee8df] bg-[#faf8f5] px-3.5 py-3 transition-colors hover:border-[#cbb89f] hover:bg-[#f4eee5]"
          >
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#a37547]">
                Reviewed product
              </p>

              <p className="mt-1 truncate text-xs font-semibold text-[#514940]">
                {product.name || 'MAISON Product'}
              </p>
            </div>

            <ArrowRight
              size={15}
              className="shrink-0 text-[#a37547]"
            />
          </Link>
        )}
      </div>
    </article>
  );
}

function ReviewSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-[#e9e3da] bg-white p-6">
      <div className="h-4 w-28 rounded bg-[#eee7dc]" />
      <div className="mt-6 h-5 w-3/4 rounded bg-[#eee7dc]" />

      <div className="mt-4 space-y-2">
        <div className="h-3 w-full rounded bg-[#f1ece5]" />
        <div className="h-3 w-full rounded bg-[#f1ece5]" />
        <div className="h-3 w-2/3 rounded bg-[#f1ece5]" />
      </div>

      <div className="mt-6 flex items-center gap-3 border-t border-[#eee9e2] pt-4">
        <div className="h-11 w-11 rounded-full bg-[#eee7dc]" />

        <div className="flex-1 space-y-2">
          <div className="h-3 w-24 rounded bg-[#eee7dc]" />
          <div className="h-2 w-16 rounded bg-[#f1ece5]" />
        </div>
      </div>
    </div>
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

  // ADMIN-MANAGED REVIEWS BANNER
  useEffect(() => {
    let cancelled = false;

    const loadBanner = async () => {
      try {
        const response =
          await bannerService.getPublicBanners('reviews');

        if (!cancelled) {
          setPageBanner(response?.banners?.[0] || null);
        }
      } catch {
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

  // LOAD CUSTOMER REVIEWS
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
    pageBanner?.image || pageBanner?.mobileImage || '';

  const mobileHeroImage =
    pageBanner?.mobileImage || heroImage;

  const averageRating = Number(stats.averageRating || 0);
  const totalReviews = Number(stats.totalReviews || 0);

  return (
    <main className="min-h-screen bg-[#f7f5f1]">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#e9e3da] bg-[#211e1a]">
        {heroImage && (
          <picture>
            <source
              media="(max-width: 640px)"
              srcSet={mobileHeroImage}
            />

            <img
              src={heroImage}
              alt={pageBanner?.title || 'MAISON Customer Reviews'}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </picture>
        )}

        <div
          className={`absolute inset-0 ${
            heroImage
              ? 'bg-[#191816]/65'
              : 'bg-gradient-to-br from-[#211e1a] via-[#302820] to-[#191816]'
          }`}
        />

        {/* DECORATIVE DETAILS */}
        <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-[#a37547]/20 sm:h-96 sm:w-96" />

        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border border-[#a37547]/15 sm:h-72 sm:w-72" />

        <div className="pointer-events-none absolute -bottom-36 -left-24 h-72 w-72 rounded-full border border-[#a37547]/15" />

        <div
          className={`${containerClass} relative z-10 py-14 text-center sm:py-16 lg:py-20`}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#c49a6c]/30 bg-white/5 px-4 py-2">
            <Sparkles
              size={13}
              className="text-[#c49a6c]"
            />

            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d6b58e]">
              The MAISON Experience
            </span>
          </div>

          <h1 className="mt-5 font-serif text-4xl font-medium leading-tight text-[#f8f5ef] sm:text-5xl lg:text-6xl">
            {pageBanner?.title || 'Customer Reviews'}
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            {pageBanner?.subtitle ||
              'Explore genuine customer stories, product experiences and feedback from the MAISON community.'}
          </p>

          <div className="mt-6 flex items-center justify-center gap-2">
            <span className="h-px w-9 bg-[#a37547]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#c49a6c]" />
            <span className="h-px w-9 bg-[#a37547]" />
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <div className={containerClass}>
        {/* RATING SUMMARY */}
        <section className="relative z-10 -mt-5">
          <div className="grid overflow-hidden rounded-xl border border-[#e6dfd5] bg-white shadow-[0_8px_25px_rgba(35,29,22,0.06)] sm:grid-cols-2">
            {/* AVERAGE RATING */}
            <div className="flex items-center justify-center gap-4 border-b border-[#eee9e2] px-5 py-5 sm:border-b-0 sm:border-r">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#e8d9c7] bg-[#f7f0e7]">
                <Star
                  size={23}
                  className="fill-[#a37547] text-[#a37547]"
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <p className="font-serif text-3xl font-semibold leading-none text-[#29231f]">
                    {averageRating.toFixed(1)}
                  </p>

                  <span className="text-sm text-[#928a80]">
                    / 5
                  </span>
                </div>

                <div className="mt-2">
                  <RatingStars
                    rating={averageRating}
                    size={14}
                  />
                </div>
              </div>

              <div className="border-l border-[#eee9e2] pl-4">
                <p className="text-sm font-semibold text-[#29231f]">
                  Average rating
                </p>

                <p className="mt-1 text-xs text-[#928a80]">
                  Customer satisfaction
                </p>
              </div>
            </div>

            {/* TOTAL REVIEWS */}
            <div className="flex items-center justify-center gap-4 px-5 py-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#e8d9c7] bg-[#f7f0e7]">
                <MessageSquare
                  size={23}
                  className="text-[#a37547]"
                />
              </div>

              <div>
                <p className="font-serif text-3xl font-semibold leading-none text-[#29231f]">
                  {totalReviews.toLocaleString('en-IN')}
                </p>

                <p className="mt-1 text-xs text-[#928a80]">
                  Published reviews
                </p>
              </div>

              <div className="border-l border-[#eee9e2] pl-4">
                <p className="text-sm font-semibold text-[#29231f]">
                  Customer stories
                </p>

                <p className="mt-1 text-xs text-[#928a80]">
                  Shared by our community
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CUSTOMER REVIEWS */}
        <section className="py-10 sm:py-12 lg:py-14">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="h-px w-6 bg-[#a37547]" />

                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a37547]">
                  Customer Stories
                </p>
              </div>

              <h2 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#29231f] sm:text-4xl">
                What Our Customers Say
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#858078]">
                Genuine feedback from the MAISON community.
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadReviews(page)}
              disabled={loading}
              className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg border border-[#e3dcd1] bg-white px-4 text-xs font-semibold text-[#514940] shadow-sm transition hover:border-[#a37547] hover:text-[#a37547] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
              <RefreshCw
                size={14}
                className={loading ? 'animate-spin' : ''}
              />

              Refresh reviews
            </button>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <ReviewSkeleton key={item} />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            /* EMPTY STATE */
            <div className="rounded-xl border border-[#e6dfd5] bg-white px-6 py-12 text-center shadow-[0_4px_16px_rgba(35,29,22,0.035)] sm:py-14">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-[#e8d9c7] bg-[#f7f0e7]">
                <UserRound
                  size={25}
                  className="text-[#a37547]"
                />
              </div>

              <h3 className="mt-4 font-serif text-2xl font-semibold text-[#29231f]">
                No reviews yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#858078]">
                Customer reviews will appear here once they have
                been approved.
              </p>

              <Link
                to="/shop"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#191816] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#a37547]"
              >
                Explore collection
                <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <>
              {/* REVIEW CARDS */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {reviews.map((review) => (
                  <ReviewCard
                    key={review._id}
                    review={review}
                  />
                ))}
              </div>

              {/* PAGINATION */}
              {pagination.pages > 1 && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={page <= 1 || loading}
                    onClick={() =>
                      setPage((current) => current - 1)
                    }
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#e3dcd1] bg-white px-4 text-xs font-semibold text-[#514940] transition hover:border-[#a37547] hover:text-[#a37547] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={15} />
                    Previous
                  </button>

                  <span className="rounded-lg border border-[#e9e3da] bg-[#f1ece4] px-4 py-2.5 text-xs font-medium text-[#6d665e]">
                    Page {pagination.page || page} of{' '}
                    {pagination.pages}
                  </span>

                  <button
                    type="button"
                    disabled={page >= pagination.pages || loading}
                    onClick={() =>
                      setPage((current) => current + 1)
                    }
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#e3dcd1] bg-white px-4 text-xs font-semibold text-[#514940] transition hover:border-[#a37547] hover:text-[#a37547] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* BOTTOM CTA */}
        <section className="pb-10 sm:pb-12 lg:pb-14">
          <div className="relative overflow-hidden rounded-2xl border border-[#e3d9cb] bg-[#eeeae3] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
            <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full border border-[#a37547]/20" />

            <div className="pointer-events-none absolute -bottom-32 -left-16 h-64 w-64 rounded-full border border-[#a37547]/15" />

            <div className="relative z-10 flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a37547]">
                  MAISON Collection
                </p>

                <h2 className="mt-2 font-serif text-3xl font-medium leading-tight text-[#29231f] sm:text-4xl">
                  Discover your next favourite.
                </h2>

                <p className="mt-2 text-sm leading-6 text-[#77716a]">
                  Explore the collection and find pieces loved by
                  our customers.
                </p>
              </div>
<Link
  to="/shop"
  className="group inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-3 rounded-lg border border-[#a37547] !bg-[#a37547] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] !text-white shadow-sm transition-all duration-300 hover:!border-[#191816] hover:!bg-[#191816] sm:w-auto"
>
  Discover collection

  <ArrowUpRight
    size={16}
    className="shrink-0 !text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
  />
</Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}