
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  ArrowUpRight,
  RefreshCw,
  Clock3,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { fetchAdminDashboard } from '../../store/slices/adminSlice';

const money = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

const statusStyle = (status) => {
  const value = String(status || 'pending').toLowerCase();

  if (['delivered', 'paid', 'completed', 'approved'].includes(value)) {
    return 'bg-emerald-50 text-emerald-700 ring-emerald-100';
  }

  if (['cancelled', 'rejected', 'failed'].includes(value)) {
    return 'bg-rose-50 text-rose-700 ring-rose-100';
  }

  if (['processing', 'shipped', 'confirmed'].includes(value)) {
    return 'bg-sky-50 text-sky-700 ring-sky-100';
  }

  return 'bg-amber-50 text-amber-700 ring-amber-100';
};

const statCards = [
  {
    label: 'Total Revenue',
    key: 'revenue',
    icon: IndianRupee,
    description: 'Revenue from paid orders',
    accent: 'bg-[#F7EEE5] text-[#A37547]',
  },
  {
    label: 'Total Orders',
    key: 'orders',
    icon: ShoppingBag,
    description: 'Orders placed in your store',
    accent: 'bg-[#F0F1FA] text-[#7776A9]',
  },
  {
    label: 'Total Products',
    key: 'products',
    icon: Package,
    description: 'Products in your catalogue',
    accent: 'bg-[#EAF3EF] text-[#59836D]',
  },
  {
    label: 'Total Customers',
    key: 'customers',
    icon: Users,
    description: 'Registered customers',
    accent: 'bg-[#F8EFF2] text-[#A56C7D]',
  },
];

export default function Dashboard() {
  const dispatch = useDispatch();

  const {
    stats = {},
    recentOrders = [],
    loading,
    error,
  } = useSelector((state) => state.admin || {});

  useEffect(() => {
    dispatch(fetchAdminDashboard());
  }, [dispatch]);

  const values = {
    revenue: money(stats.totalRevenue ?? stats.revenue),
    orders: stats.totalOrders ?? stats.orders ?? 0,
    products: stats.totalProducts ?? stats.products ?? 0,
    customers: stats.totalCustomers ?? stats.customers ?? 0,
  };

  const pendingReviews = stats.pendingReviews ?? 0;

  return (
    <main className="maison-dashboard space-y-8 pb-8">
      {/* Welcome header */}
      <section className="dashboard-enter flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#A37547]">
            <Sparkles size={13} />
            Maison Administration
          </div>

          <h1 className="font-[Playfair_Display,serif] text-3xl font-semibold tracking-tight text-[#27231F] sm:text-4xl">
            Store Overview
          </h1>

          <p className="mt-2 max-w-lg text-sm leading-6 text-[#938A80]">
            A clear view of your store performance, orders and customers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => dispatch(fetchAdminDashboard())}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#EAE3DA] bg-white px-4 py-3 text-xs font-semibold text-[#61574D] shadow-[0_3px_12px_rgba(50,35,20,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C9A783] hover:shadow-[0_8px_22px_rgba(50,35,20,0.09)] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh Dashboard
        </button>
      </section>

      {/* Error message */}
      {error && (
        <div className="rounded-xl border border-rose-100 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Stats */}
      <section className="dashboard-enter dashboard-delay-1">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#6F655A]">
              Business Performance
            </h2>
            <p className="mt-1 text-xs text-[#A49A90]">
              Your store at a glance
            </p>
          </div>
          <span className="rounded-full border border-[#E9E2D8] bg-white px-3 py-1.5 text-[10px] font-medium text-[#8D8276]">
            Overview
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map(({ label, key, icon: Icon, description, accent }, index) => (
            <article
              key={key}
              className="dashboard-stat group relative overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white p-5 shadow-[0_3px_14px_rgba(48,36,24,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D8C4AC] hover:shadow-[0_15px_35px_rgba(48,36,24,0.09)]"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="absolute right-0 top-0 h-28 w-28 translate-x-10 -translate-y-10 rounded-full bg-[#FAF7F2] transition-transform duration-500 group-hover:scale-150" />

              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9B9186]">
                    {label}
                  </p>

                  <p className="mt-4 text-[28px] font-semibold tracking-tight text-[#29241F]">
                    {loading ? '—' : values[key]}
                  </p>
                </div>

                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${accent} transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-110`}>
                  <Icon size={21} strokeWidth={1.7} />
                </div>
              </div>

              <div className="relative mt-5 flex items-center gap-2 border-t border-[#F1EEE9] pt-3.5">
                <TrendingUp size={13} className="text-[#A37547]" />
                <span className="text-[11px] text-[#9A9085]">
                  {description}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Quick overview */}
      <section className="dashboard-enter dashboard-delay-2 grid gap-5 md:grid-cols-2">
        <div className="group flex items-center gap-4 rounded-2xl border border-[#EAE5DE] bg-white p-5 shadow-[0_3px_14px_rgba(48,36,24,0.035)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(48,36,24,0.07)]">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F7EEE5] text-[#A37547] transition-transform duration-300 group-hover:scale-110">
            <Clock3 size={21} />
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#9B9186]">
              Pending Reviews
            </p>
            <p className="mt-1 text-2xl font-semibold text-[#29241F]">
              {loading ? '—' : pendingReviews}
            </p>
          </div>

          <Link
            to="/admin/reviews"
            className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#A37547] transition-all hover:gap-2"
          >
            Manage <ChevronRight size={15} />
          </Link>
        </div>

        <div className="group flex items-center gap-4 rounded-2xl border border-[#EAE5DE] bg-white p-5 shadow-[0_3px_14px_rgba(48,36,24,0.035)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(48,36,24,0.07)]">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF3EF] text-[#59836D] transition-transform duration-300 group-hover:scale-110">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#9B9186]">
              Store Status
            </p>
            <p className="mt-1 text-sm font-semibold text-[#59836D]">
              Operational
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <span className="text-[10px] font-semibold text-emerald-700">
              Active
            </span>
          </div>
        </div>
      </section>

      {/* Recent orders */}
      <section className="dashboard-enter dashboard-delay-3 overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white shadow-[0_4px_18px_rgba(48,36,24,0.04)]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#F0ECE6] px-5 py-5 sm:flex-row sm:items-center sm:px-7">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-5 w-1 rounded-full bg-[#A37547]" />
              <h2 className="font-[Playfair_Display,serif] text-xl font-semibold text-[#29241F]">
                Recent Orders
              </h2>
            </div>
            <p className="mt-2 pl-3 text-xs text-[#A0968B]">
              The latest activity from your customers
            </p>
          </div>

          <Link
            to="/admin/orders"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7DED3] bg-[#FBF9F6] px-4 py-2.5 text-xs font-semibold text-[#956B46] transition-all duration-300 hover:border-[#B9936D] hover:bg-[#F5EEE5]"
          >
            View All Orders
            <ArrowUpRight size={14} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="bg-[#FBFAF8]">
                {['Order ID', 'Customer', 'Amount', 'Order Status', 'Payment'].map((heading) => (
                  <th
                    key={heading}
                    className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.13em] text-[#9B9186]"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {recentOrders.map((order) => {
                const status = order.orderStatus || order.status || 'Pending';
                const paymentStatus = order.paymentStatus || 'Pending';

                return (
                  <tr
                    key={order._id}
                    className="border-t border-[#F1EEE9] transition-colors duration-200 hover:bg-[#FCFAF7]"
                  >
                    <td className="px-6 py-5">
                      <Link
                        to={`/admin/orders/${order._id}`}
                        className="text-xs font-bold text-[#A37547] hover:text-[#80562F] hover:underline"
                      >
                        {order.orderNumber || order._id}
                      </Link>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4EDE5] text-xs font-bold uppercase text-[#A37547]">
                          {(order.user?.name ||
                            order.shippingAddress?.fullName ||
                            order.customerName ||
                            'C').charAt(0)}
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-[#403A34]">
                            {order.user?.name ||
                              order.shippingAddress?.fullName ||
                              order.customerName ||
                              'Customer'}
                          </p>
                          <p className="mt-1 text-[10px] text-[#A49A90]">
                            {order.user?.email || 'Customer account'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5 text-xs font-bold text-[#403A34]">
                      {money(order.total ?? order.totalAmount)}
                    </td>

                    <td className="px-6 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-semibold capitalize ring-1 ring-inset ${statusStyle(status)}`}>
                        {status}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <span className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-semibold capitalize ring-1 ring-inset ${statusStyle(paymentStatus)}`}>
                        {paymentStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {!loading && recentOrders.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F7F3EE] text-[#A37547]">
                      <ShoppingBag size={23} />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-[#514A42]">
                      No orders yet
                    </p>
                    <p className="mt-1 text-xs text-[#A0968B]">
                      Your latest customer orders will appear here.
                    </p>
                  </td>
                </tr>
              )}

              {loading && recentOrders.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <RefreshCw size={19} className="mx-auto animate-spin text-[#A37547]" />
                    <p className="mt-3 text-xs text-[#948C82]">
                      Loading your orders...
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#F0ECE6] bg-[#FCFBF9] px-6 py-3.5">
          <span className="text-[10px] text-[#A0968B]">
            Latest {recentOrders.length} orders
          </span>
          <Link
            to="/admin/orders"
            className="text-[10px] font-semibold text-[#A37547] hover:underline"
          >
            Explore orders
          </Link>
        </div>
      </section>
    </main>
  );
}
