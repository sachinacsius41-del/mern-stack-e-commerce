
import { useEffect, useState } from 'react';
import {
  Star,
  MessageSquare,
  CheckCircle2,
  Clock3,
  XCircle,
  RefreshCw,
  ShieldCheck,
  ShieldX,
  Sparkles,
  Trash2,
  Package,
  CalendarDays,
  Award,
  UserRound,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import reviewService from '../../services/reviewService';

const statusStyles = {
  approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  rejected: 'border-red-200 bg-red-50 text-red-700',
  pending: 'border-amber-200 bg-amber-50 text-amber-700',
};

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Date unavailable';

function RatingStars({ rating = 0 }) {
  const value = Math.max(0, Math.min(5, Number(rating)));

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={15}
          className={
            star <= value
              ? 'fill-[#c28b42] text-[#c28b42]'
              : 'text-[#e5dfd5]'
          }
        />
      ))}

      <span className="ml-1 text-xs font-semibold text-[#514940]">
        {value}/5
      </span>
    </div>
  );
}

function CustomerAvatar({ user }) {
  const [imageFailed, setImageFailed] = useState(false);

  const name = user?.name || 'Customer';
  const avatar = user?.avatar;

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase() || 'C';

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e9e4dc] bg-[#f5eee6] font-serif text-base font-semibold text-[#a37547] shadow-sm">
      {avatar && !imageFailed ? (
        <img
          src={avatar}
          alt={`${name}'s profile`}
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        initials
      )}
    </div>
  );
}

export default function Reviews() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    setLoading(true);

    try {
      const data = await reviewService.getAllReviews({ limit: 100 });
      setItems(data?.reviews || data?.data?.reviews || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not load reviews'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const pendingCount = items.filter(
    (review) => (review.status || 'pending') === 'pending'
  ).length;

  const approvedCount = items.filter(
    (review) => review.status === 'approved'
  ).length;

  const featuredCount = items.filter(
    (review) => review.isFeatured
  ).length;

  const filteredItems = items.filter((review) => {
    if (filter === 'all') return true;
    if (filter === 'featured') return review.isFeatured;
    return (review.status || 'pending') === filter;
  });

  const update = async (id, changes) => {
    setUpdatingId(id);

    try {
      await reviewService.updateReviewStatus(
        id,
        changes.status,
        changes.isFeatured
      );

      toast.success('Review updated');
      await load();
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Review update failed'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this review permanently?')) return;

    setDeletingId(id);

    try {
      await reviewService.deleteReview(id);

      setItems((current) =>
        current.filter((item) => item._id !== id)
      );

      toast.success('Review deleted');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Delete failed'
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f6f3] p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a37547]">
            Customer feedback
          </p>

          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#29231f] sm:text-4xl">
            Reviews
          </h1>

          <p className="mt-2 text-sm text-[#858078]">
            Manage product ratings, customer feedback and featured reviews.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#e9e4dc] bg-white px-4 py-3 text-sm font-medium text-[#514940] shadow-sm transition hover:border-[#a37547] hover:text-[#a37547] disabled:opacity-50 sm:self-center"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Total reviews
            </p>
            <div className="rounded-lg bg-[#f5eee6] p-2.5">
              <MessageSquare className="h-5 w-5 text-[#a37547]" />
            </div>
          </div>
          <p className="mt-4 font-serif text-3xl font-semibold text-[#29231f]">
            {items.length}
          </p>
          <p className="mt-1 text-xs text-[#999188]">
            Customer submissions
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Pending reviews
            </p>
            <div className="rounded-lg bg-amber-50 p-2.5">
              <Clock3 className="h-5 w-5 text-amber-700" />
            </div>
          </div>
          <p className="mt-4 font-serif text-3xl font-semibold text-[#29231f]">
            {pendingCount}
          </p>
          <p className="mt-1 text-xs text-[#999188]">
            Awaiting moderation
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Approved reviews
            </p>
            <div className="rounded-lg bg-emerald-50 p-2.5">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            </div>
          </div>
          <p className="mt-4 font-serif text-3xl font-semibold text-[#29231f]">
            {approvedCount}
          </p>
          <p className="mt-1 text-xs text-[#999188]">
            Published feedback
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Featured reviews
            </p>
            <div className="rounded-lg bg-[#f5eee6] p-2.5">
              <Award className="h-5 w-5 text-[#a37547]" />
            </div>
          </div>
          <p className="mt-4 font-serif text-3xl font-semibold text-[#29231f]">
            {featuredCount}
          </p>
          <p className="mt-1 text-xs text-[#999188]">
            Highlighted feedback
          </p>
        </div>
      </div>

      {/* Review list */}
      <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_15px_rgba(41,35,31,0.03)]">

        <div className="flex flex-col gap-5 border-b border-[#eee9e2] p-5 sm:p-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
              Moderation center
            </p>
            <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
              Customer reviews
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { value: 'all', label: 'All reviews' },
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' },
              { value: 'featured', label: 'Featured' },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                className={`rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
                  filter === option.value
                    ? 'bg-[#29231f] text-white shadow-sm'
                    : 'border border-[#e9e4dc] bg-white text-[#777067] hover:border-[#a37547] hover:text-[#a37547]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[250px] items-center justify-center">
            <div className="flex items-center gap-3 text-sm text-[#858078]">
              <RefreshCw className="h-5 w-5 animate-spin text-[#a37547]" />
              Loading reviews...
            </div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f5eee6]">
              <MessageSquare className="h-7 w-7 text-[#a37547]" />
            </div>
            <h3 className="mt-4 font-serif text-lg font-semibold text-[#29231f]">
              No reviews found
            </h3>
            <p className="mt-1 text-sm text-[#858078]">
              There are no reviews matching this filter.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#eee9e2]">
            {filteredItems.map((review) => {
              const reviewStatus = review.status || 'pending';

              return (
                <article
                  key={review._id}
                  className="p-5 transition hover:bg-[#fcfbf9] sm:p-6"
                >
                  {/* Review heading */}
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex min-w-0 items-start gap-3">

                      {/* Customer profile picture */}
                      <CustomerAvatar user={review.user} />

                      <div className="min-w-0">
                        <h3 className="font-semibold text-[#29231f]">
                          {review.user?.name || 'Customer'}
                        </h3>

                        {review.user?.email && (
                          <p className="mt-1 truncate text-xs text-[#999188]">
                            {review.user.email}
                          </p>
                        )}

                        <p className="mt-2 flex items-center gap-1.5 text-xs text-[#858078]">
                          <Package size={13} className="text-[#a37547]" />
                          {review.product?.name || 'Product'}
                        </p>

                        <div className="mt-2">
                          <RatingStars rating={review.rating} />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {review.isFeatured && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8d8c2] bg-[#f8f1e8] px-3 py-1.5 text-xs font-semibold text-[#a37547]">
                          <Sparkles size={12} />
                          Featured
                        </span>
                      )}

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${
                          statusStyles[reviewStatus] ||
                          statusStyles.pending
                        }`}
                      >
                        {reviewStatus === 'approved' ? (
                          <CheckCircle2 size={12} />
                        ) : reviewStatus === 'rejected' ? (
                          <XCircle size={12} />
                        ) : (
                          <Clock3 size={12} />
                        )}
                        {reviewStatus}
                      </span>
                    </div>
                  </div>

                  {/* Review content */}
                  <div className="mt-5 sm:ml-15">
                    {review.title && (
                      <h4 className="font-serif text-lg font-semibold text-[#29231f]">
                        {review.title}
                      </h4>
                    )}

                    <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#655e55]">
                      {review.comment || 'No written review.'}
                    </p>

                    <div className="mt-3 flex items-center gap-2 text-xs text-[#999188]">
                      <CalendarDays size={13} />
                      {formatDate(review.createdAt)}
                    </div>

                    {/* Admin reply */}
                    {review.adminReply && (
                      <div className="mt-5 rounded-xl border border-[#eae5dc] bg-[#faf9f7] p-4">
                        <div className="flex items-center gap-2">
                          <ShieldCheck
                            size={15}
                            className="text-[#a37547]"
                          />
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#514940]">
                            Admin reply
                          </p>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-[#655e55]">
                          {review.adminReply}
                        </p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {review.status !== 'approved' && (
                        <button
                          type="button"
                          disabled={
                            updatingId === review._id ||
                            deletingId === review._id
                          }
                          onClick={() =>
                            update(review._id, { status: 'approved' })
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                        >
                          <CheckCircle2 size={14} />
                          Approve
                        </button>
                      )}

                      {review.status !== 'rejected' && (
                        <button
                          type="button"
                          disabled={
                            updatingId === review._id ||
                            deletingId === review._id
                          }
                          onClick={() =>
                            update(review._id, { status: 'rejected' })
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          <ShieldX size={14} />
                          Reject
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={
                          updatingId === review._id ||
                          deletingId === review._id
                        }
                        onClick={() =>
                          update(review._id, {
                            isFeatured: !review.isFeatured,
                          })
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-[#e8d8c2] bg-[#f8f1e8] px-3.5 py-2.5 text-xs font-semibold text-[#a37547] transition hover:bg-[#f1e5d5] disabled:opacity-50"
                      >
                        <Sparkles size={14} />
                        {review.isFeatured ? 'Unfeature' : 'Feature'}
                      </button>

                      <button
                        type="button"
                        disabled={
                          updatingId === review._id ||
                          deletingId === review._id
                        }
                        onClick={() => remove(review._id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#e9e4dc] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#777067] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        {deletingId === review._id ? (
                          <RefreshCw size={14} className="animate-spin" />
                        ) : (
                          <Trash2 size={14} />
                        )}
                        {deletingId === review._id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-[#eee9e2] bg-[#faf9f7] px-6 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-[#858078]">
            Showing{' '}
            <span className="font-semibold text-[#29231f]">
              {filteredItems.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-[#29231f]">
              {items.length}
            </span>{' '}
            reviews
          </p>

          <p className="text-xs text-[#999188]">
            MAISON · Review management
          </p>
        </div>
      </section>
    </div>
  );
}
