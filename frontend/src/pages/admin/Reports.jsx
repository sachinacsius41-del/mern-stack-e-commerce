
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  IndianRupee,
  ShoppingBag,
  Wallet,
  CreditCard,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
  TrendingUp,
  CheckCircle2,
  Clock3,
  XCircle,
  Activity,
  BarChart3,
  CircleDollarSign,
  PackageCheck,
  MoreHorizontal,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import orderService from '../../services/orderService';

const COLORS = ['#A37547', '#29231F', '#C9B49B', '#8D9B83', '#B7A9C8'];

const currency = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;

const getOrderAmount = (order) =>
  Number(order.total ?? order.totalAmount ?? 0);

const formatMonth = (date) =>
  date.toLocaleDateString('en-IN', {
    month: 'short',
    year: '2-digit',
  });

const formatDate = (value) => {
  if (!value) return '—';

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
};

const titleCase = (value) =>
  String(value || 'Pending')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

const statusStyles = (status) => {
  const value = String(status || '').toLowerCase();

  if (value === 'delivered') {
    return 'bg-emerald-50 text-emerald-700';
  }

  if (value === 'cancelled') {
    return 'bg-red-50 text-red-600';
  }

  if (value === 'shipped') {
    return 'bg-blue-50 text-blue-700';
  }

  if (value === 'processing') {
    return 'bg-amber-50 text-amber-700';
  }

  return 'bg-[#f5eee6] text-[#986b42]';
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-[#eee8df] bg-white px-4 py-3 shadow-[0_8px_30px_rgba(41,35,31,0.10)]">
      <p className="text-[11px] font-medium text-[#8d857b]">{label}</p>
      <p className="mt-1 text-base font-semibold text-[#29231f]">
        {currency(payload[0]?.value)}
      </p>
      <p className="mt-1 text-[10px] text-[#a37547]">
        Paid revenue
      </p>
    </div>
  );
};

export default function Reports() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('12');

  const load = async () => {
    setLoading(true);

    try {
      const data = await orderService.getAllOrders({ limit: 100 });
      setOrders(data?.orders || data?.data?.orders || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not load reports'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const report = useMemo(() => {
    const paidOrders = orders.filter(
      (order) => order.paymentStatus === 'paid'
    );

    const totalRevenue = paidOrders.reduce(
      (sum, order) => sum + getOrderAmount(order),
      0
    );

    const pendingOrders = orders.filter((order) =>
      ['pending', 'processing'].includes(
        String(order.orderStatus || order.status || '').toLowerCase()
      )
    );

    const deliveredOrders = orders.filter(
      (order) =>
        String(order.orderStatus || order.status || '').toLowerCase() ===
        'delivered'
    );

    const cancelledOrders = orders.filter(
      (order) =>
        String(order.orderStatus || order.status || '').toLowerCase() ===
        'cancelled'
    );

    const unpaidOrders = orders.filter(
      (order) => order.paymentStatus !== 'paid'
    );

    const monthly = {};

    paidOrders.forEach((order) => {
      if (!order.createdAt) return;

      const date = new Date(order.createdAt);
      if (Number.isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, '0')}`;

      if (!monthly[key]) {
        monthly[key] = {
          month: formatMonth(date),
          revenue: 0,
          orders: 0,
        };
      }

      monthly[key].revenue += getOrderAmount(order);
      monthly[key].orders += 1;
    });

    const allSales = Object.entries(monthly)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, value]) => value);

    const sales = allSales.slice(-Number(period));

    const paymentMethods = {};

    orders.forEach((order) => {
      const method = titleCase(
        String(order.paymentMethod || order.paymentType || 'Other')
          .replace(/_/g, ' ')
      );

      paymentMethods[method] = (paymentMethods[method] || 0) + 1;
    });

    const paymentData = Object.entries(paymentMethods).map(
      ([name, value]) => ({ name, value })
    );

    const statusCounts = {};

    orders.forEach((order) => {
      const status = titleCase(
        order.orderStatus || order.status || 'pending'
      );

      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    const statusData = Object.entries(statusCounts).map(
      ([name, value]) => ({ name, value })
    );

    const averageOrderValue = paidOrders.length
      ? totalRevenue / paidOrders.length
      : 0;

    const paymentRate = orders.length
      ? (paidOrders.length / orders.length) * 100
      : 0;

    const deliveryRate = orders.length
      ? (deliveredOrders.length / orders.length) * 100
      : 0;

    const today = new Date();

    const currentMonthRevenue = paidOrders
      .filter((order) => {
        if (!order.createdAt) return false;
        const date = new Date(order.createdAt);

        return (
          date.getMonth() === today.getMonth() &&
          date.getFullYear() === today.getFullYear()
        );
      })
      .reduce((sum, order) => sum + getOrderAmount(order), 0);

    const previousMonthDate = new Date(
      today.getFullYear(),
      today.getMonth() - 1,
      1
    );

    const previousMonthRevenue = paidOrders
      .filter((order) => {
        if (!order.createdAt) return false;
        const date = new Date(order.createdAt);

        return (
          date.getMonth() === previousMonthDate.getMonth() &&
          date.getFullYear() === previousMonthDate.getFullYear()
        );
      })
      .reduce((sum, order) => sum + getOrderAmount(order), 0);

    const revenueGrowth =
      previousMonthRevenue > 0
        ? ((currentMonthRevenue - previousMonthRevenue) /
            previousMonthRevenue) *
          100
        : null;

    const recentOrders = [...orders]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      )
      .slice(0, 6);

    const selectedRevenue = sales.reduce(
      (sum, item) => sum + item.revenue,
      0
    );

    return {
      totalRevenue,
      totalOrders: orders.length,
      paidOrders: paidOrders.length,
      unpaidOrders: unpaidOrders.length,
      pendingOrders: pendingOrders.length,
      deliveredOrders: deliveredOrders.length,
      cancelledOrders: cancelledOrders.length,
      averageOrderValue,
      paymentRate,
      deliveryRate,
      currentMonthRevenue,
      previousMonthRevenue,
      revenueGrowth,
      sales,
      selectedRevenue,
      paymentData,
      statusData,
      recentOrders,
    };
  }, [orders, period]);

  const stats = [
    {
      label: 'Total Revenue',
      value: currency(report.totalRevenue),
      note: 'From paid orders',
      icon: IndianRupee,
      iconStyle: 'bg-[#f6eee5] text-[#a37547]',
    },
    {
      label: 'Total Orders',
      value: report.totalOrders.toLocaleString('en-IN'),
      note: `${report.paidOrders} successful payments`,
      icon: ShoppingBag,
      iconStyle: 'bg-[#f0eee9] text-[#51483f]',
    },
    {
      label: 'Average Order Value',
      value: currency(report.averageOrderValue),
      note: 'Per paid transaction',
      icon: Wallet,
      iconStyle: 'bg-[#edf2ec] text-[#71866c]',
    },
    {
      label: 'Payment Success',
      value: `${report.paymentRate.toFixed(1)}%`,
      note: `${report.unpaidOrders} unpaid orders`,
      icon: CreditCard,
      iconStyle: 'bg-[#f1edf5] text-[#83709a]',
    },
  ];

  return (
    <div className="min-h-screen space-y-5 bg-[#f7f6f3] p-4 sm:p-6 lg:p-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a37547]" />
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#a37547]">
              MAISON / BUSINESS INTELLIGENCE
            </p>
          </div>

          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#29231f] sm:text-[34px]">
            Overview
          </h1>

          <p className="mt-1 text-xs text-[#8c857c] sm:text-sm">
            Your business performance, revenue and sales insights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-[#e8e2d9] bg-white px-3 py-2.5">
            <CalendarDays size={15} className="text-[#a37547]" />
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              className="cursor-pointer bg-transparent text-xs font-semibold text-[#51483f] outline-none"
            >
              <option value="3">Last 3 months</option>
              <option value="6">Last 6 months</option>
              <option value="12">Last 12 months</option>
            </select>
          </div>

          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#29231f] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#a37547] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={14}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-[#eae5dc] bg-white">
          <div className="text-center">
            <RefreshCw
              size={25}
              className="mx-auto animate-spin text-[#a37547]"
            />
            <p className="mt-3 text-xs font-medium text-[#8c857c]">
              Preparing your analytics...
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* KPI cards */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="group rounded-xl border border-[#eae5dc] bg-white p-4 shadow-[0_2px_10px_rgba(41,35,31,0.025)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d9c6b1] hover:shadow-[0_8px_24px_rgba(41,35,31,0.06)] sm:p-5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-medium text-[#898278]">
                        {stat.label}
                      </p>
                      <h3 className="mt-3 text-[23px] font-semibold tracking-tight text-[#29231f]">
                        {stat.value}
                      </h3>
                    </div>

                    <div className={`rounded-xl p-2.5 ${stat.iconStyle}`}>
                      <Icon size={18} strokeWidth={1.8} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#f0ede8] pt-3">
                    <span className="text-[10px] text-[#969087]">
                      {stat.note}
                    </span>
                    <span className="text-[10px] font-semibold text-[#a37547]">
                      0{index + 1}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Revenue overview */}
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(260px,0.8fr)]">
            <section className="min-w-0 overflow-hidden rounded-2xl border border-[#eae5dc] bg-white shadow-[0_2px_12px_rgba(41,35,31,0.025)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ede8] px-5 py-4 sm:px-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a37547]">
                    Performance
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                    Revenue Analytics
                  </h2>
                  <p className="mt-1 text-[11px] text-[#969087]">
                    Monthly revenue from successfully paid orders
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-full bg-[#f7f5f1] px-3 py-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#a37547]" />
                  <span className="text-[10px] font-semibold text-[#665c51]">
                    Revenue
                  </span>
                </div>
              </div>

              <div className="px-4 pb-4 pt-5 sm:px-6">
                <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] text-[#969087]">
                      Revenue in selected period
                    </p>
                    <p className="mt-1 text-2xl font-semibold tracking-tight text-[#29231f]">
                      {currency(report.selectedRevenue)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] text-[#969087]">
                      Paid transactions
                    </p>
                    <p className="mt-1 text-lg font-semibold text-[#29231f]">
                      {report.sales.reduce(
                        (sum, item) => sum + item.orders,
                        0
                      )}
                    </p>
                  </div>
                </div>

                {report.sales.length ? (
                  <div className="h-[270px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={report.sales}
                        margin={{
                          top: 8,
                          right: 5,
                          left: -18,
                          bottom: 0,
                        }}
                        barCategoryGap="28%"
                      >
                        <defs>
                          <linearGradient
                            id="maisonRevenueGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#A37547"
                              stopOpacity={1}
                            />
                            <stop
                              offset="100%"
                              stopColor="#C9B49B"
                              stopOpacity={0.72}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          stroke="#eeeae4"
                          strokeDasharray="3 5"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tick={{
                            fill: '#969087',
                            fontSize: 10,
                          }}
                          dy={10}
                        />

                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{
                            fill: '#969087',
                            fontSize: 10,
                          }}
                          tickFormatter={(value) =>
                            value >= 100000
                              ? `₹${(value / 100000).toFixed(1)}L`
                              : value >= 1000
                                ? `₹${(value / 1000).toFixed(0)}k`
                                : `₹${value}`
                          }
                          width={55}
                        />

                        <Tooltip
                          content={<CustomTooltip />}
                          cursor={{ fill: '#f7f5f1', opacity: 0.8 }}
                        />

                        <Bar
                          dataKey="revenue"
                          fill="url(#maisonRevenueGradient)"
                          radius={[5, 5, 0, 0]}
                          maxBarSize={42}
                          animationDuration={900}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex h-[270px] flex-col items-center justify-center text-center">
                    <div className="rounded-2xl bg-[#f7f5f1] p-4">
                      <BarChart3 size={25} className="text-[#a37547]" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#51483f]">
                      No sales data available
                    </p>
                    <p className="mt-1 text-xs text-[#969087]">
                      Paid sales will appear here once transactions are recorded.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Revenue summary */}
            <section className="relative overflow-hidden rounded-2xl bg-[#29231f] p-5 text-white shadow-[0_8px_25px_rgba(41,35,31,0.09)] sm:p-6">
              <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border border-white/[0.07]" />
              <div className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full border border-white/[0.07]" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-white/10 p-2 text-[#d8b995]">
                      <CircleDollarSign size={17} />
                    </div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d8b995]">
                      Gross Volume
                    </p>
                  </div>

                  <MoreHorizontal size={19} className="text-white/50" />
                </div>

                <p className="mt-7 font-serif text-[38px] font-semibold tracking-tight">
                  {currency(report.currentMonthRevenue)}
                </p>

                <p className="mt-1 text-[11px] text-white/45">
                  Current month paid revenue
                </p>

                <div className="mt-5 flex items-center gap-2">
                  {report.revenueGrowth !== null ? (
                    <>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          report.revenueGrowth >= 0
                            ? 'bg-emerald-400/15 text-emerald-300'
                            : 'bg-red-400/15 text-red-300'
                        }`}
                      >
                        {report.revenueGrowth >= 0 ? (
                          <ArrowUpRight size={13} />
                        ) : (
                          <ArrowDownRight size={13} />
                        )}
                        {Math.abs(report.revenueGrowth).toFixed(1)}%
                      </span>
                      <span className="text-[10px] text-white/45">
                        compared to last month
                      </span>
                    </>
                  ) : (
                    <span className="text-[10px] text-white/45">
                      Previous month comparison unavailable
                    </span>
                  )}
                </div>

                <div className="my-6 h-px bg-white/10" />

                <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-white/45">
                  Payment overview
                </p>

                <div className="space-y-4">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] text-white/65">
                        Successful payments
                      </span>
                      <span className="text-xs font-semibold">
                        {report.paidOrders}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#b58b60] transition-all duration-700"
                        style={{
                          width: `${Math.min(report.paymentRate, 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] text-white/65">
                        Unpaid orders
                      </span>
                      <span className="text-xs font-semibold">
                        {report.unpaidOrders}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#8d9b83] transition-all duration-700"
                        style={{
                          width: `${
                            report.totalOrders
                              ? (report.unpaidOrders / report.totalOrders) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-white/10 bg-white/[0.05] p-3">
                    <p className="text-[10px] text-white/45">
                      Average order
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {currency(report.averageOrderValue)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.05] p-3">
                    <p className="text-[10px] text-white/45">
                      Delivery rate
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {report.deliveryRate.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Insights */}
          <div className="grid gap-4 xl:grid-cols-2">
            {/* Order status */}
            <section className="rounded-2xl border border-[#eae5dc] bg-white p-5 shadow-[0_2px_10px_rgba(41,35,31,0.025)] sm:p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a37547]">
                    Order Insights
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                    Order Status
                  </h2>
                  <p className="mt-1 text-[11px] text-[#969087]">
                    Overview of order fulfilment
                  </p>
                </div>

                <div className="rounded-xl bg-[#f6eee5] p-2.5 text-[#a37547]">
                  <PackageCheck size={18} />
                </div>
              </div>

              <div className="mt-6 space-y-5">
                {report.statusData.length ? (
                  report.statusData.map((item, index) => {
                    const percentage = report.totalOrders
                      ? (item.value / report.totalOrders) * 100
                      : 0;

                    return (
                      <div key={item.name}>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-medium text-[#62594f]">
                            {item.name}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[#29231f]">
                              {item.value}
                            </span>
                            <span className="w-11 text-right text-[10px] text-[#969087]">
                              {percentage.toFixed(1)}%
                            </span>
                          </div>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-[#f1eee9]">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: COLORS[index % COLORS.length],
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="py-12 text-center text-xs text-[#969087]">
                    No order status data available.
                  </p>
                )}
              </div>
            </section>

            {/* Payment methods */}
            <section className="rounded-2xl border border-[#eae5dc] bg-white p-5 shadow-[0_2px_10px_rgba(41,35,31,0.025)] sm:p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a37547]">
                    Payment Insights
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                    Payment Methods
                  </h2>
                  <p className="mt-1 text-[11px] text-[#969087]">
                    Customer payment preferences
                  </p>
                </div>

                <div className="rounded-xl bg-[#edf2ec] p-2.5 text-[#71866c]">
                  <CreditCard size={18} />
                </div>
              </div>

              {report.paymentData.length ? (
                <div className="mt-3 grid items-center gap-2 sm:grid-cols-[1fr_1fr]">
                  <div className="h-[205px] min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={report.paymentData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={82}
                          paddingAngle={4}
                          stroke="none"
                          animationDuration={800}
                        >
                          {report.paymentData.map((item, index) => (
                            <Cell
                              key={item.name}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            border: '1px solid #eae5dc',
                            borderRadius: '10px',
                            fontSize: '11px',
                            boxShadow:
                              '0 5px 20px rgba(41,35,31,0.08)',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-4">
                    {report.paymentData.map((item, index) => {
                      const percentage = orders.length
                        ? (item.value / orders.length) * 100
                        : 0;

                      return (
                        <div key={item.name}>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{
                                  backgroundColor:
                                    COLORS[index % COLORS.length],
                                }}
                              />
                              <span className="truncate text-[11px] text-[#69635b]">
                                {item.name}
                              </span>
                            </div>

                            <span className="text-[11px] font-semibold text-[#29231f]">
                              {item.value}
                            </span>
                          </div>

                          <p className="ml-[18px] mt-1 text-[10px] text-[#aaa39a]">
                            {percentage.toFixed(1)}% of orders
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="py-16 text-center text-xs text-[#969087]">
                  No payment data available.
                </p>
              )}
            </section>
          </div>

          {/* Quick metrics */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Delivered Orders',
                value: report.deliveredOrders,
                icon: CheckCircle2,
                iconStyle: 'bg-emerald-50 text-emerald-700',
              },
              {
                label: 'Pending Orders',
                value: report.pendingOrders,
                icon: Clock3,
                iconStyle: 'bg-amber-50 text-amber-700',
              },
              {
                label: 'Cancelled Orders',
                value: report.cancelledOrders,
                icon: XCircle,
                iconStyle: 'bg-red-50 text-red-600',
              },
              {
                label: 'Unpaid Orders',
                value: report.unpaidOrders,
                icon: Activity,
                iconStyle: 'bg-[#f1edf5] text-[#83709a]',
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-xl border border-[#eae5dc] bg-white px-4 py-3.5 transition-all duration-200 hover:border-[#d9c6b1]"
                >
                  <div className={`rounded-xl p-2.5 ${item.iconStyle}`}>
                    <Icon size={17} />
                  </div>

                  <div>
                    <p className="text-[10px] text-[#898278]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-xl font-semibold text-[#29231f]">
                      {item.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent orders */}
          <section className="overflow-hidden rounded-2xl border border-[#eae5dc] bg-white shadow-[0_2px_10px_rgba(41,35,31,0.025)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee9e1] px-5 py-4 sm:px-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a37547]">
                  Latest Activity
                </p>
                <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                  Recent Transactions
                </h2>
              </div>

              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e9e4dc] px-3 py-2 text-[10px] font-semibold text-[#6c6257] transition hover:border-[#a37547] hover:text-[#a37547]"
              >
                View all orders
                <ArrowRight size={13} />
              </Link>
            </div>

            {report.recentOrders.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead>
                    <tr className="bg-[#faf9f7] text-[9px] font-semibold uppercase tracking-[0.13em] text-[#969087]">
                      <th className="px-6 py-3.5">Order ID</th>
                      <th className="px-6 py-3.5">Date</th>
                      <th className="px-6 py-3.5">Amount</th>
                      <th className="px-6 py-3.5">Payment</th>
                      <th className="px-6 py-3.5">Order Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#f0ede8]">
                    {report.recentOrders.map((order) => {
                      const status =
                        order.orderStatus || order.status || 'pending';

                      const orderId = String(
                        order.orderNumber || order._id || ''
                      );

                      return (
                        <tr
                          key={order._id || orderId}
                          className="transition-colors hover:bg-[#fdfcfb]"
                        >
                          <td className="px-6 py-4">
                            <span className="text-xs font-semibold text-[#29231f]">
                              #{orderId.slice(-10)}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-[11px] text-[#858078]">
                            {formatDate(order.createdAt)}
                          </td>

                          <td className="px-6 py-4 text-xs font-semibold text-[#29231f]">
                            {currency(getOrderAmount(order))}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                                order.paymentStatus === 'paid'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {titleCase(order.paymentStatus || 'Unpaid')}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-2.5 py-1 text-[9px] font-semibold ${statusStyles(status)}`}
                            >
                              {titleCase(status)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-14 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7f5f1] text-[#a37547]">
                  <ShoppingBag size={20} />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#51483f]">
                  No recent transactions
                </p>
                <p className="mt-1 text-[10px] text-[#969087]">
                  Orders will appear here when customers place them.
                </p>
              </div>
            )}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <p className="text-[9px] font-medium tracking-wide text-[#aaa39a]">
              MAISON · BUSINESS ANALYTICS
            </p>
            <p className="text-[9px] text-[#aaa39a]">
              Based on the latest 100 orders returned by the server
            </p>
          </div>
        </>
      )}
    </div>
  );
}
