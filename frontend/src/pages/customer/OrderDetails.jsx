
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  Package,
  PackageCheck,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Truck,
  XCircle,
  Star,
  Send,
  Image as ImageIcon,
  MapPin,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

import { fetchOrderById } from '../../store/slices/orderSlice';
import reviewService from '../../services/reviewService';
import formatCurrency from '../../utils/formatCurrency';
import formatDate from '../../utils/formatDate';
import api from '../../store/api/apiSlice';

const PLACEHOLDER_IMAGE = '/images/product-placeholder.jpg';

const TRACKING_STEPS = [
  { status: 'pending', label: 'Order placed', description: 'Your order has been received.', icon: ShoppingBag },
  { status: 'confirmed', label: 'Confirmed', description: 'Your order has been confirmed.', icon: CheckCircle2 },
  { status: 'processing', label: 'Processing', description: 'We are preparing your order.', icon: Package },
  { status: 'packed', label: 'Packed', description: 'Your order is packed and ready for dispatch.', icon: PackageCheck },
  { status: 'shipped', label: 'Dispatched', description: 'Your order has left our facility.', icon: Truck },
  { status: 'out_for_delivery', label: 'Out for delivery', description: 'Your order is on its way to you.', icon: MapPin },
  { status: 'delivered', label: 'Delivered', description: 'Your order has been delivered.', icon: CheckCircle2 },
];

function getBannerList(response) {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.banners)) return data.banners;
  if (Array.isArray(data?.data?.banners)) return data.data.banners;
  if (Array.isArray(data?.data)) return data.data;

  return [];
}

function getBannerImage(banner) {
  const value =
    banner?.image?.url ||
    banner?.image ||
    banner?.imageUrl ||
    '';

  return typeof value === 'string' ? value.trim() : '';
}

function normalizeStatus(status) {
  const value = String(status || 'pending').toLowerCase();

  if (value === 'completed') return 'delivered';
  if (value === 'canceled' || value === 'failed') return 'cancelled';

  return value;
}

function getOrderStatus(status) {
  const value = normalizeStatus(status);

  if (value === 'delivered') {
    return {
      label: 'Delivered',
      icon: CheckCircle2,
      style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      message: 'Your order has been successfully delivered.',
    };
  }

  if (['cancelled', 'returned'].includes(value)) {
    return {
      label: value === 'returned' ? 'Returned' : 'Cancelled',
      icon: XCircle,
      style: 'bg-red-50 text-red-700 border-red-200',
      message: value === 'returned'
        ? 'This order has been marked as returned.'
        : 'This order is no longer being processed.',
    };
  }

  if (value === 'out_for_delivery') {
    return {
      label: 'Out for delivery',
      icon: Truck,
      style: 'bg-blue-50 text-blue-700 border-blue-200',
      message: 'Your order is on its way to you.',
    };
  }

  if (value === 'shipped') {
    return {
      label: 'Dispatched',
      icon: Truck,
      style: 'bg-blue-50 text-blue-700 border-blue-200',
      message: 'Your order has been dispatched.',
    };
  }

  if (['processing', 'confirmed', 'packed'].includes(value)) {
    const labels = {
      processing: 'Processing',
      confirmed: 'Confirmed',
      packed: 'Packed',
    };

    return {
      label: labels[value],
      icon: Package,
      style: 'bg-[#f5eee6] text-[#94663f] border-[#e7d6c4]',
      message: 'Your order is being prepared with care.',
    };
  }

  return {
    label: 'Pending',
    icon: Clock3,
    style: 'bg-amber-50 text-amber-700 border-amber-200',
    message: 'Your order is awaiting confirmation.',
  };
}

function getProductId(item) {
  if (typeof item.product === 'string') return item.product;

  return (
    item.product?._id ||
    item.product?.id ||
    item.productId?._id ||
    item.productId ||
    null
  );
}

function getProductImage(item) {
  const product = typeof item.product === 'object' ? item.product : {};

  const image =
    item.image?.url ||
    (typeof item.image === 'string' ? item.image : null) ||
    item.productImage ||
    item.images?.[0]?.url ||
    product.images?.[0]?.url ||
    product.image?.url ||
    (typeof product.image === 'string' ? product.image : null);

  return image || PLACEHOLDER_IMAGE;
}

function getStatusHistory(order) {
  return Array.isArray(order.statusHistory)
    ? [...order.statusHistory].sort(
        (a, b) => new Date(a.updatedAt) - new Date(b.updatedAt)
      )
    : [];
}

function getLatestHistoryForStatus(history, status) {
  return [...history].reverse().find(
    (entry) => normalizeStatus(entry.status) === status
  );
}

function formatTrackingDate(date) {
  if (!date) return '';

  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/* PRODUCT REVIEW SECTION */

function ProductReviewPanel({ productId, canReview }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadReviews = async () => {
      if (!productId) {
        setReviewsLoading(false);
        return;
      }

      try {
        const response = await reviewService.getProductReviews(productId);

        const reviewList = Array.isArray(response)
          ? response
          : response?.reviews || response?.data?.reviews || [];

        if (active) setReviews(reviewList);
      } catch (error) {
        console.error('Unable to load product reviews:', error);
      } finally {
        if (active) setReviewsLoading(false);
      }
    };

    loadReviews();

    return () => {
      active = false;
    };
  }, [productId]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!productId) {
      toast.error('Product information is unavailable.');
      return;
    }

    if (!rating) {
      toast.error('Please select a star rating.');
      return;
    }

    if (!comment.trim()) {
      toast.error('Please write your review.');
      return;
    }

    try {
      setLoading(true);

      await reviewService.createReview(productId, {
        rating,
        comment: comment.trim(),
      });

      toast.success(
        'Review submitted successfully. It will appear after approval.'
      );

      setRating(0);
      setHoverRating(0);
      setComment('');
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        error?.message ||
        'Unable to submit your review.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-5 border-t border-[#eeeae3] pt-5">
      <div className="flex items-center gap-2">
        <Star size={17} className="text-[#a37547]" />
        <h4 className="font-serif text-xl text-[#25231f]">
          Product reviews
        </h4>
      </div>

      {reviewsLoading ? (
        <p className="mt-4 text-xs text-[#8a847c]">Loading reviews...</p>
      ) : reviews.length > 0 ? (
        <div className="mt-4 space-y-3">
          {reviews.slice(0, 3).map((review, index) => (
            <div
              key={review._id || index}
              className="border border-[#eeeae3] bg-[#faf9f6] p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[#25231f]">
                  {review.user?.name || review.userName || 'Customer'}
                </p>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={12}
                      className={
                        star <= Number(review.rating)
                          ? 'fill-[#a37547] text-[#a37547]'
                          : 'text-[#d8d1c7]'
                      }
                    />
                  ))}
                </div>
              </div>

              {review.comment && (
                <p className="mt-2 text-xs leading-6 text-[#77716a]">
                  {review.comment}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-xs text-[#8a847c]">
          No reviews yet. Be the first to share your experience.
        </p>
      )}

      {canReview ? (
        <form
          onSubmit={handleSubmit}
          className="mt-5 border border-[#e9e4dc] bg-[#faf9f6] p-4 sm:p-5"
        >
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#a37547]">
            SHARE YOUR EXPERIENCE
          </p>

          <p className="mt-2 text-sm font-medium text-[#25231f]">
            How would you rate this product?
          </p>

          <div className="mt-3 flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
                className="transition hover:scale-110"
                aria-label={`Rate ${star} out of 5`}
              >
                <Star
                  size={25}
                  className={
                    star <= (hoverRating || rating)
                      ? 'fill-[#a37547] text-[#a37547]'
                      : 'text-[#d8d1c7]'
                  }
                />
              </button>
            ))}

            <span className="ml-2 text-xs text-[#8a847c]">
              {rating ? `${rating}/5` : 'Select rating'}
            </span>
          </div>

          <label className="mt-5 block text-xs font-semibold text-[#49443e]">
            Your review
          </label>

          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={4}
            maxLength={1000}
            placeholder="Tell us about your experience with this product..."
            className="mt-2 w-full resize-none border border-[#e9e4dc] bg-white px-4 py-3 text-sm text-[#25231f] outline-none transition placeholder:text-[#aaa39a] focus:border-[#a37547]"
          />

          <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-[10px] text-[#8a847c]">
              Your review will be visible after approval.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 bg-[#191816] px-5 py-3 text-[10px] font-semibold tracking-[0.15em] !text-white transition duration-300 hover:bg-[#a37547] hover:!text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={14} />
              {loading ? 'SUBMITTING...' : 'SUBMIT REVIEW'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-5 flex items-start gap-3 border border-[#e9e4dc] bg-[#faf9f6] p-4">
          <Clock3 size={18} className="mt-0.5 shrink-0 text-[#a37547]" />
          <div>
            <p className="text-xs font-semibold text-[#49443e]">
              Review available after delivery
            </p>
            <p className="mt-1 text-xs leading-6 text-[#8a847c]">
              Once this order is marked as delivered, you can share your
              experience and rate this product.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ORDER TRACKING SECTION */

function OrderTracking({ order }) {
  const currentStatus = normalizeStatus(order.status);
  const history = getStatusHistory(order);
  const tracking = order.tracking || {};

  const isClosed = ['cancelled', 'returned'].includes(currentStatus);
  const currentIndex = TRACKING_STEPS.findIndex(
    (step) => step.status === currentStatus
  );

  const effectiveIndex = currentIndex >= 0 ? currentIndex : 0;

  return (
    <section className="overflow-hidden border border-[#e9e4dc] bg-white">
      <div className="flex flex-col justify-between gap-4 border-b border-[#eeeae3] px-6 py-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.25em] text-[#a37547]">
            ORDER TRACKING
          </p>
          <h2 className="mt-2 font-serif text-2xl">Track your order</h2>
          <p className="mt-1 text-xs text-[#8a847c]">
            Follow every step of your MAISON delivery.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#8a847c]">
          <RefreshCw size={13} className="text-[#a37547]" />
          Updates automatically
        </div>
      </div>

      <div className="p-6">
        {isClosed ? (
          <div className="flex items-start gap-3 border border-red-100 bg-red-50 p-4">
            <XCircle size={21} className="mt-0.5 shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-semibold text-red-800">
                {currentStatus === 'returned'
                  ? 'Order returned'
                  : 'Order cancelled'}
              </p>
              <p className="mt-1 text-xs leading-6 text-red-700">
                {currentStatus === 'returned'
                  ? 'This order has been marked as returned.'
                  : 'Tracking progress has stopped because this order was cancelled.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="relative">
            {TRACKING_STEPS.map((step, index) => {
              const Icon = step.icon;
              const completed = index <= effectiveIndex;
              const active = index === effectiveIndex;
              const historyEntry = getLatestHistoryForStatus(
                history,
                step.status
              );

              return (
                <div
                  key={step.status}
                  className="relative flex gap-4 pb-7 last:pb-0"
                >
                  {index !== TRACKING_STEPS.length - 1 && (
                    <div
                      className={`absolute left-[17px] top-9 h-[calc(100%-12px)] w-px ${
                        index < effectiveIndex
                          ? 'bg-[#a37547]'
                          : 'bg-[#e9e4dc]'
                      }`}
                    />
                  )}

                  <div
                    className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                      completed
                        ? 'border-[#a37547] bg-[#a37547] text-white'
                        : 'border-[#e9e4dc] bg-white text-[#b8b1a8]'
                    } ${active ? 'ring-4 ring-[#a37547]/10' : ''}`}
                  >
                    {completed && index < effectiveIndex ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <Icon size={17} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className={`text-sm font-semibold ${
                          completed ? 'text-[#25231f]' : 'text-[#a8a197]'
                        }`}
                      >
                        {step.label}
                      </p>

                      {historyEntry?.updatedAt && (
                        <span className="text-[10px] text-[#8a847c]">
                          {formatTrackingDate(historyEntry.updatedAt)}
                        </span>
                      )}

                      {active && (
                        <span className="bg-[#f5eee6] px-2 py-1 text-[9px] font-semibold tracking-wider text-[#94663f]">
                          CURRENT STATUS
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs leading-5 text-[#8a847c]">
                      {historyEntry?.message || step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {(tracking.courierName ||
          tracking.trackingNumber ||
          tracking.trackingUrl ||
          tracking.estimatedDelivery) && (
          <div className="mt-7 border-t border-[#eeeae3] pt-6">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#a37547]">
              SHIPMENT INFORMATION
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {tracking.courierName && (
                <div className="bg-[#faf9f6] p-4">
                  <p className="text-[10px] tracking-wider text-[#8a847c]">
                    COURIER PARTNER
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#25231f]">
                    {tracking.courierName}
                  </p>
                </div>
              )}

              {tracking.trackingNumber && (
                <div className="bg-[#faf9f6] p-4">
                  <p className="text-[10px] tracking-wider text-[#8a847c]">
                    TRACKING NUMBER
                  </p>
                  <p className="mt-2 break-all text-sm font-semibold text-[#25231f]">
                    {tracking.trackingNumber}
                  </p>
                </div>
              )}

              {tracking.estimatedDelivery && (
                <div className="bg-[#faf9f6] p-4 sm:col-span-2">
                  <p className="text-[10px] tracking-wider text-[#8a847c]">
                    ESTIMATED DELIVERY
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#25231f]">
                    {formatDate(tracking.estimatedDelivery)}
                  </p>
                </div>
              )}
            </div>

            {tracking.trackingUrl && (
              <a
                href={tracking.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 bg-[#191816] px-5 py-3 text-[10px] font-semibold tracking-[0.15em] !text-white transition hover:bg-[#a37547] hover:!text-white"
              >
                TRACK SHIPMENT
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        )}

        {!isClosed && !tracking.trackingNumber && (
          <div className="mt-5 border-t border-[#eeeae3] pt-5">
            <p className="text-xs leading-6 text-[#8a847c]">
              Courier and shipment details will appear here once your order
              has been dispatched.
            </p>
          </div>
        )}

        {history.length > 0 && (
          <div className="mt-6 border-t border-[#eeeae3] pt-5">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#a37547]">
              TRACKING ACTIVITY
            </p>

            <div className="mt-4 space-y-3">
              {[...history].reverse().map((entry, index) => (
                <div
                  key={`${entry.status}-${entry.updatedAt}-${index}`}
                  className="flex items-start justify-between gap-4"
                >
                  <div className="flex min-w-0 items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a37547]" />
                    <div>
                      <p className="text-xs font-semibold capitalize text-[#49443e]">
                        {String(entry.status).replaceAll('_', ' ')}
                      </p>
                      {entry.message && (
                        <p className="mt-1 text-xs leading-5 text-[#8a847c]">
                          {entry.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <span className="shrink-0 text-[10px] text-[#a8a197]">
                    {formatTrackingDate(entry.updatedAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ORDER DETAILS PAGE */

function OrderDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const [lastUpdated, setLastUpdated] = useState(null);
  const [banner, setBanner] = useState(null);

  const {
    selectedOrder: order,
    detailsLoading,
    error,
  } = useSelector((state) => state.orders);

  // Load active Orders page banner.
  const loadOrderBanner = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'orders' },
      });

      const banners = getBannerList(response)
        .filter((item) => {
          return (
            item?.isActive !== false &&
            Boolean(getBannerImage(item))
          );
        })
        .sort(
          (a, b) =>
            Number(a.sortOrder || 0) - Number(b.sortOrder || 0)
        );

      setBanner(banners[0] || null);
    } catch (bannerError) {
      console.error('Unable to load Orders banner:', bannerError);
      setBanner(null);
    }
  }, []);

  useEffect(() => {
    loadOrderBanner();

    const handleFocus = () => loadOrderBanner();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadOrderBanner();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [loadOrderBanner]);

  useEffect(() => {
    if (!id) return;

    dispatch(fetchOrderById(id));

    const interval = setInterval(() => {
      dispatch(fetchOrderById(id));
      setLastUpdated(new Date());
    }, 15000);

    return () => clearInterval(interval);
  }, [dispatch, id]);

  if (detailsLoading && !order) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#faf9f6] px-5">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#e9e4dc] border-t-[#a37547]" />
          <p className="mt-5 text-xs tracking-[0.2em] text-[#77716a]">
            LOADING YOUR ORDER
          </p>
        </div>
      </main>
    );
  }

  if ((error && !order) || !order) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#faf9f6] px-5">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f0ece5] text-[#a37547]">
            <Package size={27} />
          </div>

          <h1 className="mt-6 font-serif text-3xl text-[#25231f]">
            Order not found
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#77716a]">
            We couldn't find the order you're looking for. Please check your
            order history and try again.
          </p>

          <Link
            to="/my-orders"
            className="mt-7 inline-flex items-center gap-3 bg-[#25231f] px-7 py-4 text-xs font-semibold tracking-[0.15em] !text-white transition hover:bg-[#a37547] hover:!text-white"
          >
            <ArrowLeft size={15} />
            BACK TO MY ORDERS
          </Link>
        </div>
      </main>
    );
  }

  const status = getOrderStatus(order.status);
  const StatusIcon = status.icon;
  const items = order.items || [];
  const isDelivered = normalizeStatus(order.status) === 'delivered';

  const subtotal = order.subtotal ?? order.totalAmount ?? 0;
  const shipping =
    order.shippingCharge ?? order.shippingFee ?? order.shippingCost ?? 0;
  const discount = order.discount ?? order.discountAmount ?? 0;
  const total =
    order.totalAmount ??
    Number(subtotal) + Number(shipping) - Number(discount);

  const bannerImage = getBannerImage(banner);

  return (
    <main className="min-h-screen bg-[#faf9f6] pb-20 text-[#25231f]">
      {/* DYNAMIC ORDERS PAGE BANNER */}
      <section className="px-5 pt-8 sm:pt-10">
        <div
          className="relative mx-auto flex min-h-[300px] max-w-5xl items-end overflow-hidden rounded-2xl border border-[#e9e4dc] bg-[#25231f] px-6 py-9 text-white shadow-[0_12px_35px_rgba(37,35,31,0.08)] sm:min-h-[340px] sm:px-10 sm:py-12 lg:min-h-[380px] lg:px-14"
          style={
            bannerImage
              ? {
                  backgroundImage: `linear-gradient(90deg, rgba(25,24,22,0.88) 0%, rgba(25,24,22,0.68) 48%, rgba(25,24,22,0.25) 100%), url("${bannerImage}")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : undefined
          }
        >
          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-8 -top-20 h-56 w-56 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/10" />

          <div className="relative z-10 w-full">
            <Link
              to="/my-orders"
              className="inline-flex items-center gap-2 text-xs tracking-[0.15em] text-white/65 transition hover:text-[#d7ad82]"
            >
              <ArrowLeft size={14} />
              BACK TO MY ORDERS
            </Link>

            <p className="mt-10 text-[10px] font-semibold tracking-[0.35em] text-[#c39a70]">
              MAISON / YOUR PURCHASE
            </p>

            <div className="mt-4 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <h1 className="font-serif text-4xl font-normal tracking-wide md:text-6xl">
                  {banner?.title || 'Order details'}
                </h1>

                {banner?.subtitle ? (
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75">
                    {banner.subtitle}
                  </p>
                ) : (
                  <p className="mt-4 text-sm text-white/65">
                    Order #{order.orderNumber || order._id}
                  </p>
                )}

                <p className="mt-2 text-sm text-white/55">
                  Placed on {formatDate(order.createdAt)}
                </p>
              </div>

              <div className="inline-flex w-fit shrink-0 items-center gap-2 border border-white/15 bg-white/5 px-4 py-3 backdrop-blur-sm">
                <StatusIcon size={17} className="text-[#d7ad82]" />
                <span className="text-xs font-medium tracking-wide">
                  {status.label}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5">
        {/* CURRENT STATUS */}
        <section className="mt-8 flex flex-col gap-3 border border-[#e9e4dc] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f5eee6] text-[#a37547]">
            <StatusIcon size={21} />
          </div>

          <div className="flex-1">
            <p className="text-sm font-semibold text-[#25231f]">
              {status.label}
            </p>
            <p className="mt-1 text-sm text-[#77716a]">
              {status.message}
            </p>
          </div>

          <div className="text-[10px] text-[#a8a197]">
            {lastUpdated
              ? `Refreshed ${lastUpdated.toLocaleTimeString('en-IN')}`
              : 'Live order updates'}
          </div>
        </section>

        {/* TRACKING TIMELINE */}
        <div className="mt-8">
          <OrderTracking order={order} />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
          {/* LEFT COLUMN */}
          <div className="space-y-8">
            {/* ORDER ITEMS */}
            <section className="border border-[#e9e4dc] bg-white">
              <div className="flex items-center justify-between border-b border-[#eeeae3] px-6 py-5">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.25em] text-[#a37547]">
                    YOUR SELECTION
                  </p>
                  <h2 className="mt-2 font-serif text-2xl">Order items</h2>
                </div>

                <ShoppingBag size={21} className="text-[#a37547]" />
              </div>

              <div className="divide-y divide-[#eeeae3] px-5 sm:px-6">
                {items.length > 0 ? (
                  items.map((item, index) => {
                    const quantity = Number(item.quantity) || 1;
                    const price = Number(item.price) || 0;
                    const productName =
                      item.name || item.product?.name || 'Product';
                    const productId = getProductId(item);
                    const image = getProductImage(item);

                    return (
                      <div
                        key={item._id || productId || index}
                        className="py-6"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                          <div className="flex min-w-0 items-start gap-4">
                            <div className="h-24 w-24 shrink-0 overflow-hidden border border-[#eeeae3] bg-[#f5f2ed]">
                              <img
                                src={image}
                                alt={productName}
                                onError={(event) => {
                                  event.currentTarget.onerror = null;
                                  event.currentTarget.src = PLACEHOLDER_IMAGE;
                                }}
                                className="h-full w-full object-cover"
                              />
                            </div>

                            <div className="min-w-0 pt-1">
                              <h3 className="text-sm font-semibold text-[#25231f]">
                                {productName}
                              </h3>

                              <p className="mt-2 text-xs text-[#8a847c]">
                                Quantity: {quantity}
                              </p>

                              <p className="mt-1 text-xs text-[#8a847c]">
                                Unit price: {formatCurrency(price)}
                              </p>
                            </div>
                          </div>

                          <p className="text-sm font-semibold sm:text-right">
                            {formatCurrency(price * quantity)}
                          </p>
                        </div>

                        {productId ? (
                          <ProductReviewPanel
                            productId={productId}
                            canReview={isDelivered}
                          />
                        ) : (
                          <div className="mt-5 flex items-center gap-2 border-t border-[#eeeae3] pt-4 text-xs text-[#8a847c]">
                            <ImageIcon size={15} />
                            Product review is unavailable for this item.
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p className="py-8 text-sm text-[#77716a]">
                    No item details are available for this order.
                  </p>
                )}
              </div>
            </section>

            {/* PAYMENT INFORMATION */}
            <section className="border border-[#e9e4dc] bg-white p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center bg-[#f5eee6] text-[#a37547]">
                  <CreditCard size={19} />
                </div>

                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-[#a37547]">
                    PAYMENT INFORMATION
                  </p>
                  <h2 className="mt-1 font-serif text-2xl">
                    Payment details
                  </h2>
                </div>
              </div>

              <div className="mt-6 divide-y divide-[#eeeae3] text-sm">
                <div className="flex justify-between gap-4 py-4">
                  <span className="text-[#77716a]">Payment method</span>
                  <span className="font-medium capitalize">
                    {String(order.paymentMethod || 'Not specified').replaceAll('_', ' ')}
                  </span>
                </div>

                <div className="flex justify-between gap-4 py-4">
                  <span className="text-[#77716a]">Payment status</span>
                  <span className="font-medium capitalize">
                    {String(order.paymentStatus || 'Pending').replaceAll('_', ' ')}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <aside className="space-y-6">
            {/* ORDER SUMMARY */}
            <section className="border border-[#e9e4dc] bg-white p-6">
              <div className="flex items-center gap-3">
                <Receipt size={20} className="text-[#a37547]" />
                <h2 className="font-serif text-2xl">Order summary</h2>
              </div>

              <div className="mt-7 space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[#77716a]">Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between gap-3">
                    <span className="text-[#77716a]">Discount</span>
                    <span className="text-emerald-700">
                      -{formatCurrency(discount)}
                    </span>
                  </div>
                )}

                {shipping > 0 && (
                  <div className="flex justify-between gap-3">
                    <span className="text-[#77716a]">Shipping</span>
                    <span>{formatCurrency(shipping)}</span>
                  </div>
                )}

                <div className="border-t border-[#eeeae3] pt-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold">Total amount</span>
                    <span className="font-serif text-2xl font-semibold text-[#a37547]">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex items-start gap-3 bg-[#f7f5f1] p-4">
                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-[#a37547]"
                />
                <p className="text-xs leading-6 text-[#77716a]">
                  Your order information is securely maintained with MAISON.
                </p>
              </div>
            </section>

            {/* HELP CARD */}
            <section className="bg-[#eeeae3] p-6">
              <p className="text-[10px] font-semibold tracking-[0.25em] text-[#a37547]">
                NEED ASSISTANCE?
              </p>

              <h3 className="mt-3 font-serif text-2xl">
                We're here to help.
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#77716a]">
                Have a question about your purchase? Our team is happy to
                assist you.
              </p>

              <Link
                to="/contact"
                className="mt-6 inline-flex items-center gap-2 border-b border-[#a37547] pb-1 text-xs font-semibold tracking-[0.12em] text-[#25231f] transition hover:text-[#a37547]"
              >
                CONTACT US
                <ArrowUpRight size={15} />
              </Link>
            </section>
          </aside>
        </div>

        {/* BOTTOM LINK */}
        <div className="mt-10 flex flex-col items-center justify-between gap-5 border-t border-[#e9e4dc] pt-8 sm:flex-row">
          <p className="text-xs tracking-wide text-[#8a847c]">
            Thank you for choosing MAISON.
          </p>

          <Link
            to="/my-orders"
            className="inline-flex items-center gap-2 bg-[#191816] px-6 py-3.5 text-[10px] font-semibold tracking-[0.15em] !text-white transition duration-300 hover:bg-[#a37547] hover:!text-white"
          >
            <ArrowLeft size={15} />
            BACK TO MY ORDERS
          </Link>
        </div>
      </div>
    </main>
  );
}

export default OrderDetails;
