
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Package,
  ArrowUpRight,
  ShoppingBag,
  Truck,
  Clock3,
  CheckCircle2,
  XCircle,
  Receipt,
  ArrowRight,
  Sparkles,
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

const getBannerImage = (banner) => {
  const image = banner?.image;

  if (typeof image === 'string') return image;
  if (typeof image?.url === 'string') return image.url;
  if (typeof banner?.imageUrl === 'string') return banner.imageUrl;

  return '';
};

function getStatus(status) {
  const value = String(status || 'Pending').toLowerCase();

  if (['delivered', 'completed'].includes(value)) {
    return {
      label: status,
      icon: CheckCircle2,
      style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
  }

  if (['cancelled', 'canceled', 'failed'].includes(value)) {
    return {
      label: status,
      icon: XCircle,
      style: 'bg-red-50 text-red-700 border-red-200',
    };
  }

  if (['shipped', 'out_for_delivery'].includes(value)) {
    return {
      label: String(status).replaceAll('_', ' '),
      icon: Truck,
      style: 'bg-blue-50 text-blue-700 border-blue-200',
    };
  }

  if (['processing', 'confirmed', 'packed'].includes(value)) {
    return {
      label: status,
      icon: Package,
      style: 'bg-[#f3eee7] text-[#94683f] border-[#e5d5c2]',
    };
  }

  return {
    label: status,
    icon: Clock3,
    style: 'bg-amber-50 text-amber-700 border-amber-200',
  };
}

function MyOrders() {
  const dispatch = useDispatch();

  const {
    orders = [],
    loading,
    error,
  } = useSelector((state) => state.orders);

  const [banner, setBanner] = useState(null);

  const loadBanner = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'orders' },
      });

      const banners = getBannerList(response);

      const activeBanners = banners
        .filter(
          (item) =>
            item?.isActive !== false &&
            getBannerImage(item).trim()
        )
        .sort(
          (a, b) =>
            Number(a.sortOrder || 0) -
            Number(b.sortOrder || 0)
        );

      setBanner(activeBanners[0] || null);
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
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener(
        'visibilitychange',
        handleVisibility
      );
    };
  }, [dispatch, loadBanner]);

  const bannerImage = getBannerImage(banner);

  const bannerTitle = banner?.title || 'My Orders';
  const bannerSubtitle =
    banner?.subtitle ||
    'Every purchase tells a story. View your order history, follow deliveries and revisit your favourite selections.';

  return (
    <main className="min-h-screen overflow-hidden bg-[#faf9f6] text-[#25231f]">

      {/* DYNAMIC ORDERS BANNER */}
      <section className="px-5 pt-8 sm:px-8 lg:px-10">
        <div className="relative mx-auto flex min-h-[340px] max-w-[1420px] items-center overflow-hidden rounded-2xl border border-[#e8e2d9] bg-[#25231f] shadow-[0_15px_45px_rgba(37,35,31,0.08)] sm:min-h-[410px] lg:min-h-[470px]">

          {bannerImage && (
            <picture className="absolute inset-0">
              {banner?.mobileImage && (
                <source
                  media="(max-width: 640px)"
                  srcSet={
                    typeof banner.mobileImage === 'string'
                      ? banner.mobileImage
                      : banner.mobileImage?.url
                  }
                />
              )}

              <img
                src={bannerImage}
                alt={bannerTitle}
                className="h-full w-full object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </picture>
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-[#17130f]/90 via-[#17130f]/65 to-[#17130f]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#17130f]/45 via-transparent to-[#17130f]/10" />

          <div className="pointer-events-none absolute inset-4 rounded-xl border border-white/15 sm:inset-6" />

          <div className="relative z-10 w-full px-7 py-16 sm:px-12 lg:px-20">
            <div className="max-w-3xl text-white">
              <p className="mb-6 flex items-center gap-4 text-[10px] font-semibold tracking-[0.4em] text-[#d2b28e]">
                <span className="h-px w-10 bg-[#d2b28e]" />
                YOUR MAISON EXPERIENCE
              </p>

              <h1 className="font-serif text-5xl font-light leading-tight tracking-tight sm:text-6xl lg:text-7xl">
                {bannerTitle}
                <span className="text-[#c49a70]">.</span>
              </h1>

              <p className="mt-6 max-w-xl text-sm leading-8 text-white/75 sm:text-base">
                {bannerSubtitle}
              </p>

              <div className="mt-9 flex items-center gap-3 text-[10px] tracking-[0.25em] text-white/60">
                <ShoppingBag size={19} strokeWidth={1.5} />
                YOUR PURCHASE HISTORY
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ORDERS CONTENT */}
      <section className="mx-auto max-w-5xl px-5 py-14 md:py-20">

        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[0.3em] text-[#a37547]">
              ORDER MANAGEMENT
            </p>

            <h2 className="font-serif text-3xl font-light md:text-4xl">
              Your purchases
            </h2>
          </div>

          <Link
            to="/shop"
            className="group inline-flex items-center gap-2 border border-[#25231f] px-5 py-3 text-[10px] font-bold tracking-[0.18em] transition-all duration-300 hover:border-[#a37547] hover:bg-[#a37547] hover:text-white"
          >
            CONTINUE SHOPPING
            <ArrowUpRight size={16} strokeWidth={2.5} />
          </Link>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center border border-[#e8e2d9] bg-white">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#e8e2d9] border-t-[#a37547]" />

            <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-[#a37547]">
              LOADING YOUR ORDERS
            </p>

            <p className="mt-2 text-xs text-[#999188]">
              Please wait a moment...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="border border-red-200 bg-red-50 p-7 text-center">
            <XCircle
              size={30}
              className="mx-auto text-red-600"
              strokeWidth={2.5}
            />

            <p className="mt-4 text-sm font-semibold text-red-700">
              Unable to load your orders
            </p>

            <p className="mt-2 text-xs text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => dispatch(fetchMyOrders())}
              className="mt-5 bg-[#25231f] px-6 py-3 text-[10px] font-bold tracking-[0.2em] text-white transition hover:bg-[#a37547]"
            >
              TRY AGAIN
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && orders.length === 0 && (
          <div className="border border-[#e8e2d9] bg-white px-6 py-16 text-center shadow-[0_12px_40px_rgba(37,35,31,0.03)] md:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center bg-[#f3eee7] text-[#a37547]">
              <Package size={38} strokeWidth={2.5} />
            </div>

            <p className="mt-8 text-[10px] font-semibold tracking-[0.35em] text-[#a37547]">
              YOUR JOURNEY STARTS HERE
            </p>

            <h3 className="mt-4 font-serif text-3xl font-light md:text-4xl">
              Nothing here just yet.
            </h3>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#8b847a]">
              You haven't placed any orders yet. Explore our collection
              and find something you'll love.
            </p>

            <Link
              to="/shop"
              className="group mt-9 inline-flex items-center gap-4 bg-[#25231f] px-8 py-5 text-[10px] font-bold tracking-[0.22em] text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#a37547] hover:shadow-[0_12px_25px_rgba(163,117,71,0.23)]"
            >
              EXPLORE THE COLLECTION
              <ArrowRight size={17} strokeWidth={2.5} />
            </Link>

            <p className="mt-9 font-serif text-2xl italic text-[#a37547]">
              MAISON
            </p>
          </div>
        )}

        {/* ORDER LIST */}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-5">
            {orders.map((order) => {
              const status = getStatus(
                order.orderStatus || order.status || 'Pending'
              );

              const StatusIcon = status.icon;

              return (
                <Link
                  key={order._id}
                  to={`/order/${order._id}`}
                  className="group block border border-[#e8e2d9] bg-white p-5 shadow-[0_8px_30px_rgba(37,35,31,0.025)] transition-all duration-300 hover:-translate-y-1 hover:border-[#c7a17e] hover:shadow-[0_15px_40px_rgba(37,35,31,0.07)] md:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#f3eee7] text-[#a37547] transition-all duration-300 group-hover:bg-[#a37547] group-hover:text-white">
                        <Receipt size={23} strokeWidth={2.7} />
                      </div>

                      <div>
                        <p className="text-[9px] font-semibold tracking-[0.2em] text-[#aaa197]">
                          ORDER NUMBER
                        </p>

                        <p className="mt-1 break-all text-sm font-bold tracking-wide text-[#25231f]">
                          {order.orderNumber || order._id}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-2 border px-3 py-2 text-[9px] font-bold uppercase tracking-[0.12em] ${status.style}`}
                    >
                      <StatusIcon size={15} strokeWidth={2.7} />
                      {status.label}
                    </span>
                  </div>

                  <div className="my-6 h-px bg-[#eeeae3]" />

                  <div className="grid gap-5 sm:grid-cols-3">
                    <div>
                      <div className="flex items-center gap-2 text-[#a37547]">
                        <Clock3 size={17} strokeWidth={2.7} />
                        <p className="text-[9px] font-bold tracking-[0.18em]">
                          ORDER DATE
                        </p>
                      </div>

                      <p className="mt-3 text-sm font-medium text-[#49443e]">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-[#a37547]">
                        <ShoppingBag size={17} strokeWidth={2.7} />
                        <p className="text-[9px] font-bold tracking-[0.18em]">
                          ORDER TOTAL
                        </p>
                      </div>

                      <p className="mt-3 text-lg font-semibold text-[#25231f]">
                        {formatCurrency(order.totalAmount)}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-[#a37547]">
                        <Package size={17} strokeWidth={2.7} />
                        <p className="text-[9px] font-bold tracking-[0.18em]">
                          ORDER DETAILS
                        </p>
                      </div>

                      <p className="mt-3 text-sm font-medium text-[#49443e]">
                        View your purchase
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#eeeae3] pt-5">
                    <span className="text-[9px] font-semibold tracking-[0.2em] text-[#a39b91]">
                      MAISON PREMIUM COLLECTION
                    </span>

                    <span className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.16em] text-[#a37547] transition-all duration-300 group-hover:gap-4">
                      VIEW ORDER
                      <ArrowUpRight size={17} strokeWidth={2.7} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* FOOTER NOTE */}
        <div className="mt-12 flex items-center justify-center gap-3 text-center">
          <Sparkles
            size={17}
            strokeWidth={2.5}
            className="text-[#a37547]"
          />

          <p className="text-[9px] font-medium tracking-[0.2em] text-[#a39b91]">
            THANK YOU FOR CHOOSING MAISON
          </p>
        </div>
      </section>
    </main>
  );
}

export default MyOrders;
