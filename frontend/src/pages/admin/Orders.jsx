
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Clock3,
  Truck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ArrowUpRight,
  X,
  CalendarDays,
  Package,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import orderService from '../../services/orderService';

const statuses = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);

    try {
      const data = await orderService.getAllOrders({
        limit: 100,
        status: status || undefined,
      });

      setOrders(data?.orders || data?.data?.orders || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not load orders'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const customer =
        order.user?.name ||
        order.shippingAddress?.fullName ||
        'Customer';

      const orderNumber = order.orderNumber || order._id || '';

      return `${orderNumber} ${customer}`
        .toLowerCase()
        .includes(search.toLowerCase());
    });
  }, [orders, search]);

  const getOrderStatus = (order) =>
    (order.orderStatus || order.status || 'pending').toLowerCase();

  const countStatus = (value) =>
    orders.filter((order) => getOrderStatus(order) === value).length;

  const totalRevenue = orders
    .filter((order) => getOrderStatus(order) !== 'cancelled')
    .reduce(
      (total, order) =>
        total + Number(order.totalAmount ?? order.total ?? 0),
      0
    );

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString('en-IN')}`;

  const getStatusStyle = (value) => {
    const styles = {
      pending: 'bg-amber-50 text-amber-700',
      processing: 'bg-blue-50 text-blue-700',
      shipped: 'bg-violet-50 text-violet-700',
      delivered: 'bg-green-50 text-green-700',
      cancelled: 'bg-red-50 text-red-600',
    };

    return styles[value] || 'bg-neutral-100 text-neutral-600';
  };

  const getStatusDot = (value) => {
    const styles = {
      pending: 'bg-amber-500',
      processing: 'bg-blue-500',
      shipped: 'bg-violet-500',
      delivered: 'bg-green-500',
      cancelled: 'bg-red-500',
    };

    return styles[value] || 'bg-neutral-400';
  };

  const getCustomer = (order) =>
    order.user?.name ||
    order.shippingAddress?.fullName ||
    'Customer';

  const getInitials = (name) =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f6f3] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#a37547]">
            <span className="h-px w-7 bg-[#a37547]" />
            Sales management
          </div>

          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#29231f] sm:text-4xl">
            Orders
          </h1>

          <p className="mt-2 text-sm text-[#858078]">
            Review customer purchases and track order fulfilment.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#e6dfd5] bg-white px-4 py-3 text-sm font-medium text-[#655d54] shadow-sm transition hover:border-[#a37547] hover:text-[#a37547] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh orders
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_4px_20px_rgba(41,35,31,0.03)] transition-all hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#928b82]">
                Total orders
              </p>
              <h3 className="mt-3 text-3xl font-semibold text-[#29231f]">
                {orders.length}
              </h3>
            </div>
            <div className="rounded-xl bg-[#f5eee6] p-3 text-[#a37547]">
              <ShoppingBag size={23} />
            </div>
          </div>
          <p className="mt-4 text-xs text-[#aaa39a]">
            Orders in current result
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_4px_20px_rgba(41,35,31,0.03)] transition-all hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#928b82]">
                Pending
              </p>
              <h3 className="mt-3 text-3xl font-semibold text-[#29231f]">
                {countStatus('pending')}
              </h3>
            </div>
            <div className="rounded-xl bg-[#fbf2e5] p-3 text-[#bd853e]">
              <Clock3 size={23} />
            </div>
          </div>
          <p className="mt-4 text-xs text-[#aaa39a]">
            Awaiting processing
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_4px_20px_rgba(41,35,31,0.03)] transition-all hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#928b82]">
                Shipped
              </p>
              <h3 className="mt-3 text-3xl font-semibold text-[#29231f]">
                {countStatus('shipped')}
              </h3>
            </div>
            <div className="rounded-xl bg-[#f1edfa] p-3 text-[#8066b2]">
              <Truck size={23} />
            </div>
          </div>
          <p className="mt-4 text-xs text-[#aaa39a]">
            Currently in transit
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_4px_20px_rgba(41,35,31,0.03)] transition-all hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#928b82]">
                Order value
              </p>
              <h3 className="mt-3 text-2xl font-semibold text-[#29231f]">
                {formatPrice(totalRevenue)}
              </h3>
            </div>
            <div className="rounded-xl bg-[#edf3ed] p-3 text-[#668568]">
              <CheckCircle2 size={23} />
            </div>
          </div>
          <p className="mt-4 text-xs text-[#aaa39a]">
            Excluding cancelled orders
          </p>
        </div>
      </div>

      {/* Orders Table */}
      <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_4px_24px_rgba(41,35,31,0.04)]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#eeeae4] p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#29231f]">
              All orders
            </h2>
            <p className="mt-1 text-xs text-[#999187]">
              Manage and monitor customer orders
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex items-center gap-2 rounded-lg border border-[#e9e4dc] bg-[#faf9f7] px-3 focus-within:border-[#a37547] focus-within:ring-2 focus-within:ring-[#a37547]/10 sm:w-64">
              <Search size={16} className="shrink-0 text-[#a49c91]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order or customer..."
                className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-[#aaa39a]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="text-[#999187] hover:text-[#29231f]"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="rounded-lg border border-[#e9e4dc] bg-[#faf9f7] px-3 py-3 text-sm text-[#655d54] outline-none transition focus:border-[#a37547]"
            >
              <option value="">All statuses</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead>
              <tr className="bg-[#faf9f7] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#999187]">
                <th className="px-6 py-4">Order details</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Total amount</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#f0ede8]">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <RefreshCw
                      size={24}
                      className="mx-auto animate-spin text-[#a37547]"
                    />
                    <p className="mt-3 text-sm text-[#928b82]">
                      Loading customer orders...
                    </p>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f5eee6] text-[#a37547]">
                      <Package size={25} />
                    </div>
                    <h3 className="mt-4 font-medium text-[#29231f]">
                      No orders found
                    </h3>
                    <p className="mt-1 text-xs text-[#999187]">
                      Try changing your search or status filter.
                    </p>
                    {(search || status) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('');
                          setStatus('');
                        }}
                        className="mt-4 text-xs font-semibold text-[#a37547] hover:underline"
                      >
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const customer = getCustomer(order);
                  const orderStatus = getOrderStatus(order);

                  return (
                    <tr
                      key={order._id}
                      className="group transition-colors hover:bg-[#fcfbf9]"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-[#29231f]">
                            {order.orderNumber ||
                              `#${order._id?.slice(-8).toUpperCase()}`}
                          </p>
                          <p className="mt-1 text-[11px] text-[#aaa39a]">
                            Order reference
                          </p>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f5eee6] text-[11px] font-semibold text-[#a37547]">
                            {getInitials(customer)}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[160px] truncate font-medium text-[#29231f]">
                              {customer}
                            </p>
                            {order.user?.email && (
                              <p className="max-w-[160px] truncate text-[11px] text-[#aaa39a]">
                                {order.user.email}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-[#71695f]">
                          <CalendarDays
                            size={14}
                            className="text-[#b0a89e]"
                          />
                          <span className="text-xs">
                            {order.createdAt
                              ? new Date(order.createdAt).toLocaleDateString(
                                  'en-IN',
                                  {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  }
                                )
                              : '—'}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-semibold text-[#29231f]">
                          {formatPrice(
                            order.totalAmount ?? order.total
                          )}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold capitalize ${getStatusStyle(orderStatus)}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${getStatusDot(orderStatus)}`}
                          />
                          {orderStatus}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/admin/orders/${order._id}`}
                          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#e9e4dc] bg-white px-3 py-2 text-xs font-semibold text-[#71695f] transition-all hover:border-[#a37547] hover:bg-[#f5eee6] hover:text-[#a37547]"
                        >
                          View details
                          <ArrowUpRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col justify-between gap-2 border-t border-[#eeeae4] bg-[#fcfbf9] px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-[#999187]">
            Showing{' '}
            <span className="font-semibold text-[#29231f]">
              {filteredOrders.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-[#29231f]">
              {orders.length}
            </span>{' '}
            orders
          </p>

          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#b0a89e]">
            MAISON · Order management
          </p>
        </div>
      </section>
    </div>
  );
}
