import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import {
  Package,
  ShoppingBag,
  ArrowUpRight,
  ArrowRight,
  Truck,
  Clock3,
  CheckCircle2,
  XCircle,
  Receipt,
  RefreshCw,
  ShoppingCart,
} from 'lucide-react';

import api from '../../store/api/apiSlice';
import { fetchMyOrders } from '../../store/slices/orderSlice';
import formatCurrency from '../../utils/formatCurrency';
import formatDate from '../../utils/formatDate';

const getBannerList = (response) => {
  const data = response?.data;

  if (Array.isArray(data?.banners)) return data.banners;
  if (Array.isArray(data?.data?.banners)) return data.data.banners;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data)) return data;

  return [];
};

const getImage = (image) => {
  if (typeof image === 'string') return image.trim();
  if (typeof image?.url === 'string') return image.url.trim();

  return '';
};

const getStatus = (status) => {
  const value = String(status || 'pending')
    .toLowerCase()
    .trim();

  const label = value
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

  if (['delivered', 'completed'].includes(value)) {
    return {
      label,
      icon: CheckCircle2,
      style: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    };
  }

  if (['cancelled', 'canceled', 'failed'].includes(value)) {
    return {
      label,
      icon: XCircle,
      style: 'border-red-200 bg-red-50 text-red-700',
    };
  }

  if (['shipped', 'out_for_delivery'].includes(value)) {
    return {
      label,
      icon: Truck,
      style: 'border-blue-200 bg-blue-50 text-blue-700',
    };
  }

  if (['processing', 'confirmed', 'packed'].includes(value)) {
    return {
      label,
      icon: Package,
      style: 'border-[#e5d5c2] bg-[#f5eee5] text-[#855b38]',
    };
  }

  return {
    label,
    icon: Clock3,
    style: 'border-amber-200 bg-amber-50 text-amber-800',
  };
};

function MyOrders() {
  const dispatch = useDispatch();

  const {
    orders = [],
    loading,
    error,
  } = useSelector((state) => state.orders);

  const [banner, setBanner] = useState(null);
  const [bannerFailed, setBannerFailed] = useState(false);

  const orderList = Array.isArray(orders) ? orders : [];

  const loadBanner = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'orders' },
      });

      const banners = getBannerList(response)
        .filter(
          (item) =>
            item?.isActive !== false &&
            (getImage(item.image) || getImage(item.imageUrl))
        )
        .sort(
          (a, b) =>
            Number(a.sortOrder || 0) -
            Number(b.sortOrder || 0)
        );

      setBanner(banners[0] || null);
      setBannerFailed(false);
    } catch (err) {
      console.error('Unable to load orders banner:', err);
      setBanner(null);
    }
  }, []);

  useEffect(() => {
    dispatch(fetchMyOrders());
    loadBanner();

    const handleFocus = () => loadBanner();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadBanner();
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
  }, [dispatch, loadBanner]);

  const bannerImage =
    getImage(banner?.image) || getImage(banner?.imageUrl);

  const mobileImage = getImage(banner?.mobileImage);

  return (
    <main className="min-h-screen bg-[#f7f5f1] text-[#191816]">
      <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-5 sm:px-8 lg:px-10 lg:pb-16">

        {/* Premium dynamic banner */}
        <section className="relative isolate overflow-hidden rounded-[24px] border border-[#e4dbcf] bg-[#29231f] shadow-[0_8px_28px_rgba(41,35,31,0.08)]">

          {bannerImage && !bannerFailed && (
            <picture className="absolute inset-0 -z-20">
              {mobileImage && (
                <source
                  media="(max-width: 767px)"
                  srcSet={mobileImage}
                />
              )}

              <img
                src={bannerImage}
                alt=""
                className="h-full w-full object-cover"
                onError={() => setBannerFailed(true)}
              />
            </picture>
          )}

          <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#191816] via-[#29231f]/85 to-[#40342e]/45" />

          <div className="pointer-events-none absolute inset-3 rounded-[17px] border border-[#d8b58d]/20" />

          <div className="relative flex min-h-[180px] items-center px-8 py-9 sm:min-h-[210px] sm:px-14">
            <div className="max-w-xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#d8b58d]" />

                <span className="text-[10px] font-semibold tracking-[0.25em] text-[#d8b58d]">
                  MAISON / CUSTOMER ACCOUNT
                </span>
              </div>

              <h1 className="mt-4 font-serif text-4xl font-normal leading-tight text-white sm:text-5xl">
                {banner?.title || 'My Orders'}
              </h1>

              <p className="mt-3 max-w-md text-sm leading-6 text-white/80">
                {banner?.subtitle ||
                  'View your purchase history and track your orders.'}
              </p>
            </div>
          </div>
        </section>

        {/* Orders content */}
        <section className="mx-auto mt-8 max-w-[1050px] sm:mt-10">

          {/* Section heading */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.24em] text-[#a37547]">
                PURCHASE HISTORY
              </p>

              <h2 className="mt-2 font-serif text-3xl font-normal text-[#191816] sm:text-4xl">
                Your Orders
              </h2>

              {!loading && !error && (
                <p className="mt-2 text-sm text-[#817b73]">
                  {orderList.length}{' '}
                  {orderList.length === 1 ? 'order' : 'orders'}
                </p>
              )}
            </div>

            <Link
              to="/shop"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#d9cbbb] bg-white px-5 py-3 text-sm font-semibold no-underline shadow-sm transition hover:border-[#a37547] hover:bg-[#f5eee5]"
              style={{ color: '#40342e' }}
            >
              <span style={{ color: '#40342e' }}>
                Continue Shopping
              </span>

              <ArrowUpRight
                size={17}
                style={{ color: '#a37547' }}
              />
            </Link>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex min-h-[240px] flex-col items-center justify-center rounded-[22px] border border-[#e9e4dc] bg-white p-8 shadow-sm">
              <RefreshCw
                size={26}
                className="animate-spin text-[#a37547]"
              />

              <p className="mt-4 text-sm font-medium text-[#40342e]">
                Loading your orders...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-[22px] border border-[#e9e4dc] bg-white p-8 text-center shadow-sm">
              <XCircle
                size={32}
                className="mx-auto text-red-600"
              />

              <h3 className="mt-4 font-serif text-2xl">
                Unable to load orders
              </h3>

              <p className="mt-2 text-sm text-[#817b73]">
                {typeof error === 'string'
                  ? error
                  : 'Please try again in a moment.'}
              </p>

              <button
                type="button"
                onClick={() => dispatch(fetchMyOrders())}
                className="mt-5 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition hover:opacity-90"
                style={{
                  backgroundColor: '#191816',
                  color: '#ffffff',
                }}
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && orderList.length === 0 && (
            <div className="relative overflow-hidden rounded-[24px] border border-[#e5ded4] bg-white shadow-[0_8px_30px_rgba(41,35,31,0.045)]">

              <div className="h-[3px] bg-gradient-to-r from-[#e9ddce] via-[#a37547] to-[#e9ddce]" />

              <div className="flex flex-col items-center px-6 py-10 text-center sm:py-12">

                <div className="flex h-[76px] w-[76px] items-center justify-center rounded-[22px] border border-[#e9ddce] bg-gradient-to-br from-[#faf5ed] to-[#eddfce] text-[#a37547] shadow-[0_5px_15px_rgba(163,117,71,0.1)]">
                  <ShoppingBag size={34} strokeWidth={1.5} />
                </div>

                <p className="mt-5 text-[10px] font-semibold tracking-[0.22em] text-[#a37547]">
                  YOUR MAISON JOURNEY
                </p>

                <h3 className="mt-2 font-serif text-3xl font-normal text-[#191816] sm:text-4xl">
                  No orders yet
                </h3>

                <p className="mt-3 max-w-[380px] text-sm leading-6 text-[#817b73]">
                  You haven't placed an order yet. Explore the
                  MAISON collection and discover your next favourite.
                </p>

                <Link
                  to="/shop"
                  className="group mt-6 inline-flex min-h-[48px] items-center justify-center gap-3 rounded-xl border border-[#191816] px-7 py-3.5 text-sm font-semibold no-underline shadow-[0_5px_14px_rgba(25,24,22,0.15)] transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                  style={{
                    backgroundColor: '#191816',
                    color: '#ffffff',
                    WebkitTextFillColor: '#ffffff',
                  }}
                >
                  <ShoppingCart
                    size={17}
                    style={{ color: '#ffffff' }}
                  />

                  <span
                    style={{
                      color: '#ffffff',
                      WebkitTextFillColor: '#ffffff',
                    }}
                  >
                    Explore Collection
                  </span>

                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                    style={{ color: '#ffffff' }}
                  />
                </Link>

              </div>
            </div>
          )}

          {/* Order cards */}
          {!loading && !error && orderList.length > 0 && (
            <div className="space-y-4">
              {orderList.map((order) => {
                const orderId = order._id || order.id;

                const status = getStatus(
                  order.orderStatus || order.status
                );

                const StatusIcon = status.icon;

                return (
                  <article
                    key={orderId}
                    className="overflow-hidden rounded-[22px] border border-[#e9e4dc] bg-white shadow-[0_5px_20px_rgba(41,35,31,0.04)] transition hover:border-[#c6a47f] hover:shadow-[0_10px_30px_rgba(41,35,31,0.07)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eee9e1] px-5 py-5 sm:px-7">

                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5eee5] text-[#a37547]">
                          <Receipt size={22} strokeWidth={1.7} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold tracking-[0.15em] text-[#91877c]">
                            ORDER NUMBER
                          </p>

                          <p className="mt-1 break-all text-sm font-semibold text-[#29231f]">
                            {order.orderNumber || orderId}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${status.style}`}
                      >
                        <StatusIcon size={15} />
                        {status.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-5 px-5 py-5 sm:px-7">
                      <div>
                        <div className="flex items-center gap-2 text-[#a37547]">
                          <Clock3 size={16} />

                          <p className="text-[10px] font-semibold tracking-[0.14em]">
                            ORDER DATE
                          </p>
                        </div>

                        <p className="mt-2 text-sm font-medium text-[#29231f]">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 text-[#a37547]">
                          <ShoppingBag size={16} />

                          <p className="text-[10px] font-semibold tracking-[0.14em]">
                            ORDER TOTAL
                          </p>
                        </div>

                        <p className="mt-2 text-lg font-semibold text-[#191816]">
                          {formatCurrency(order.totalAmount ?? 0)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eee9e1] bg-[#fcfaf7] px-5 py-4 sm:px-7">
                      <div className="flex items-center gap-2 text-xs text-[#817b73]">
                        <Package size={16} className="text-[#a37547]" />
                        Order details
                      </div>

                      <Link
                        to={`/order/${orderId}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#e1d4c4] bg-white px-4 py-2.5 text-sm font-semibold no-underline transition hover:bg-[#f5eee5]"
                        style={{ color: '#855b38' }}
                      >
                        <span style={{ color: '#855b38' }}>
                          View Order
                        </span>

                        <ArrowUpRight
                          size={16}
                          style={{ color: '#855b38' }}
                        />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Brand footer */}
          <div className="mt-8 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-[#d8c8b5]" />

            <p className="text-[10px] font-medium tracking-[0.2em] text-[#a37547]">
              MAISON PREMIUM COLLECTION
            </p>

            <span className="h-px w-8 bg-[#d8c8b5]" />
          </div>
        </section>
      </div>
    </main>
  );
}

export default MyOrders;