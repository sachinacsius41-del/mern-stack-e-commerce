
import { useState } from 'react';
import { Star } from 'lucide-react';
import toast from 'react-hot-toast';

function ProductReviews({
  reviews = [],
  onSubmitReview,
  loading = false,
}) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  const averageRating = reviews.length
    ? reviews.reduce(
        (total, review) => total + Number(review.rating || 0),
        0,
      ) / reviews.length
    : 0;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!comment.trim()) {
      toast.error('Please write your review.');
      return;
    }

    try {
      await onSubmitReview?.({
        rating,
        comment: comment.trim(),
      });

      setComment('');
      setRating(5);
    } catch {
      // The parent component displays the submission error.
    }
  };

  return (
    <section className="border-t border-neutral-200 pt-12">
      <div className="mb-10">
        <p className="mb-3 text-[10px] tracking-[0.3em] text-neutral-500">
          CUSTOMER FEEDBACK
        </p>

        <h2 className="text-2xl font-light tracking-wide">
          Reviews & Ratings
        </h2>
      </div>

      <div className="mb-10 flex flex-col gap-4 border-b border-neutral-200 pb-8 sm:flex-row sm:items-center">
        <div>
          <p className="text-4xl font-light">
            {averageRating.toFixed(1)}
            <span className="text-lg text-neutral-400">/5</span>
          </p>

          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={15}
                fill={star <= Math.round(averageRating) ? 'currentColor' : 'none'}
                className={
                  star <= Math.round(averageRating)
                    ? 'text-amber-500'
                    : 'text-neutral-300'
                }
              />
            ))}
          </div>
        </div>

        <div className="sm:ml-5">
          <p className="text-sm text-neutral-700">
            {reviews.length} customer {reviews.length === 1 ? 'review' : 'reviews'}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Average customer rating
          </p>
        </div>
      </div>

      {reviews.length > 0 ? (
        <div className="space-y-7">
          {reviews.map((review) => (
            <article
              key={review._id}
              className="border-b border-neutral-100 pb-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">
                    {review.user?.name || review.name || 'Customer'}
                  </p>

                  <p className="mt-1 text-xs text-neutral-400">
                    {review.createdAt
                      ? new Date(review.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : ''}
                  </p>
                </div>

                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={13}
                      fill={star <= Number(review.rating) ? 'currentColor' : 'none'}
                      className={
                        star <= Number(review.rating)
                          ? 'text-amber-500'
                          : 'text-neutral-300'
                      }
                    />
                  ))}
                </div>
              </div>

              <p className="mt-4 text-sm leading-7 text-neutral-600">
                {review.comment || review.title || ''}
              </p>

              {review.adminReply && (
                <div className="mt-4 border-l-2 border-neutral-300 bg-neutral-50 p-4">
                  <p className="text-xs font-semibold">Store response</p>
                  <p className="mt-2 text-sm text-neutral-600">
                    {typeof review.adminReply === 'string'
                      ? review.adminReply
                      : review.adminReply.message || ''}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="py-8 text-sm text-neutral-500">
          No reviews yet. Be the first to share your experience.
        </p>
      )}

      <div className="mt-12 max-w-xl">
        <h3 className="mb-6 text-lg font-light">Write a review</h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-3 block text-xs tracking-widest">
              YOUR RATING
            </label>

            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} out of 5`}
                >
                  <Star
                    size={23}
                    fill={star <= (hoverRating || rating) ? 'currentColor' : 'none'}
                    className={
                      star <= (hoverRating || rating)
                        ? 'text-amber-500'
                        : 'text-neutral-300'
                    }
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="review-comment"
              className="mb-2 block text-xs tracking-widest"
            >
              YOUR REVIEW
            </label>

            <textarea
              id="review-comment"
              rows={5}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Share your experience with this product..."
              maxLength={2000}
              className="w-full resize-y border border-neutral-300 p-4 text-sm outline-none focus:border-neutral-900"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-neutral-900 px-8 py-3 text-xs tracking-widest text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'SUBMITTING...' : 'SUBMIT REVIEW'}
          </button>

          <p className="text-xs text-neutral-400">
            Reviews may require approval before appearing publicly.
          </p>
        </form>
      </div>
    </section>
  );
}

export default ProductReviews;
