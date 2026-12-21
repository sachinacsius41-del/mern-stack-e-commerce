
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-hot-toast';
import orderService from '../../services/orderService';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  IndianRupee,
  ShoppingBag,
  TrendingUp,
  CreditCard,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
  Wallet,
  Package,
  CheckCircle2,
  Clock3,
  XCircle,
  Activity,
  BarChart3,
  CircleDollarSign,
  Percent,
  Target,
} from 'lucide-react';

const COLORS = ['#a37547', '#29231f', '#c9b49b', '#d9d4cb', '#8d9b83'];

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
      const method = String(
        order.paymentMethod || order.paymentType || 'Other'
      )
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());

      paymentMethods[method] = (paymentMethods[method] || 0) + 1;
    });

    const paymentData = Object.entries(paymentMethods).map(
      ([name, value]) => ({
        name,
        value,
      })
    );

    const statusCounts = {};

    orders.forEach((order) => {
      const status = String(
        order.orderStatus || order.status || 'pending'
      )
        .replace(/_/g, ' ')
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());

      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    const statusData = Object.entries(statusCounts).map(
      ([name, value]) => ({
        name,
        value,
      })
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
      .slice(0, 5);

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
      paymentData,
      statusData,
      recentOrders,
    };
  }, [orders, period]);

  const stats = [
    {
      label: 'Total Revenue',
      value: currency(report.totalRevenue),
      icon: IndianRupee,
      detail: 'Revenue from paid orders',
      accent: 'bg-[#f5eee6] text-[#a37547]',
    },
    {
      label: 'Total Orders',
      value: report.totalOrders.toLocaleString('en-IN'),
      icon: ShoppingBag,
      detail: 'All recorded orders',
      accent: 'bg-[#f0eee9] text-[#51483f]',
    },
    {
      label: 'Average Order Value',
      value: currency(report.averageOrderValue),
      icon: Wallet,
      detail: 'Average paid order',
      accent: 'bg-[#edf2ec] text-[#71866c]',
    },
    {
      label: 'Payment Success',
      value: `${report.paymentRate.toFixed(1)}%`,
      icon: CreditCard,
      detail: `${report.paidOrders} paid orders`,
      accent: 'bg-[#f1edf5] text-[#83709a]',
    },
  ];

  const paymentColors = COLORS;

  const statusColor = (status) => {
    const value = String(status || '').toLowerCase();

    if (value === 'delivered') return 'bg-emerald-50 text-emerald-700';
    if (value === 'cancelled') return 'bg-red-50 text-red-600';
    if (value === 'shipped') return 'bg-blue-50 text-blue-700';
    if (value === 'processing') return 'bg-amber-50 text-amber-700';

    return 'bg-[#f5eee6] text-[#a37547]';
  };

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f6f3] p-4 sm:p-6 lg:p-8">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a37547]" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a37547]">
              Business Intelligence
            </p>
          </div>

          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#29231f] sm:text-4xl">
            Analytics & Reports
          </h1>

          <p className="mt-2 text-sm text-[#858078]">
            Monitor revenue, sales performance and business growth.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#e5ded3] bg-white px-4 py-3 text-sm font-medium text-[#51483f] shadow-sm transition hover:border-[#a37547] hover:text-[#a37547] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh Reports
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[400px] items-center justify-center rounded-xl border border-[#eae5dc] bg-white">
          <div className="text-center">
            <RefreshCw
              size={26}
              className="mx-auto animate-spin text-[#a37547]"
            />
            <p className="mt-3 text-sm text-[#858078]">
              Preparing your analytics...
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* KPI cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="group rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_14px_rgba(41,35,31,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#858078]">
                        {stat.label}
                      </p>
                      <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#29231f]">
                        {stat.value}
                      </h3>
                    </div>

                    <div className={`rounded-xl p-3 ${stat.accent}`}>
                      <Icon size={20} />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#f0ede8] pt-3">
                    <span className="text-[11px] text-[#969087]">
                      {stat.detail}
                    </span>
                    <ArrowUpRight
                      size={15}
                      className="text-[#b4a99a] transition group-hover:text-[#a37547]"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Revenue highlight */}
          <section className="relative overflow-hidden rounded-2xl bg-[#29231f] p-6 text-white shadow-[0_8px_30px_rgba(41,35,31,0.12)] sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full border border-white/10" />

            <div className="relative grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-white/10 p-2 text-[#d5b28d]">
                    <TrendingUp size={18} />
                  </div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d5b28d]">
                    Current Month Performance
                  </p>
                </div>

                <h2 className="mt-5 font-serif text-4xl font-semibold sm:text-5xl">
                  {currency(report.currentMonthRevenue)}
                </h2>

                <p className="mt-2 text-sm text-white/55">
                  Paid revenue generated this month
                </p>

                {report.revenueGrowth !== null && (
                  <div
                    className={`mt-5 inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${
                      report.revenueGrowth >= 0
                        ? 'bg-emerald-400/10 text-emerald-300'
                        : 'bg-red-400/10 text-red-300'
                    }`}
                  >
                    {report.revenueGrowth >= 0 ? (
                      <ArrowUpRight size={15} />
                    ) : (
                      <ArrowDownRight size={15} />
                    )}
                    {Math.abs(report.revenueGrowth).toFixed(1)}% vs last month
                  </div>
                )}

                {report.revenueGrowth === null && (
                  <p className="mt-5 text-xs text-white/45">
                    Previous month revenue unavailable for comparison.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.06] p-4">
                  <p className="text-xs text-white/50">Paid Orders</p>
                  <p className="mt-2 text-2xl font-semibold">
                    {report.paidOrders}
                  </p>
                  <p className="mt-1 text-[10px] text-[#d5b28d]">
                    Successful payments
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.06] p-4">
                  <p className="text-xs text-white/50">Pending Orders</p>
                  <p className="mt-2 text-2xl font-semibold">
                    {report.pendingOrders}
                  </p>
                  <p className="mt-1 text-[10px] text-[#d5b28d]">
                    Need attention
                  </p>
                </div>

                <div className="col-span-2 rounded-xl border border-white/10 bg-white/[0.06] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-white/50">
                      Delivery Completion
                    </p>
                    <span className="text-sm font-semibold text-[#e1c5a5]">
                      {report.deliveryRate.toFixed(1)}%
                    </span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#c29a70] transition-all"
                      style={{
                        width: `${Math.min(report.deliveryRate, 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Revenue chart */}
          <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_14px_rgba(41,35,31,0.035)]">
            <div className="flex flex-col justify-between gap-4 border-b border-[#eee9e1] p-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
                  Revenue Analytics
                </p>
                <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                  Monthly Sales Performance
                </h2>
                <p className="mt-1 text-xs text-[#969087]">
                  Revenue from successfully paid orders
                </p>
              </div>

              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                className="rounded-lg border border-[#e9e4dc] bg-[#fdfcfb] px-4 py-2.5 text-xs font-medium text-[#51483f] outline-none focus:border-[#a37547]"
              >
                <option value="3">Last 3 months</option>
                <option value="6">Last 6 months</option>
                <option value="12">Last 12 months</option>
              </select>
            </div>

            <div className="p-5 sm:p-6">
              {report.sales.length ? (
                <>
                  <div className="mb-5 flex flex-wrap items-center gap-5">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#969087]">
                        Revenue in selected period
                      </p>
                      <p className="mt-1 text-xl font-semibold text-[#29231f]">
                        {currency(
                          report.sales.reduce(
                            (sum, item) => sum + item.revenue,
                            0
                          )
                        )}
                      </p>
                    </div>

                    <div className="h-9 w-px bg-[#eee9e1]" />

                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#969087]">
                        Paid transactions
                      </p>
                      <p className="mt-1 text-xl font-semibold text-[#29231f]">
                        {report.sales.reduce(
                          (sum, item) => sum + item.orders,
                          0
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="h-[320px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={report.sales}
                        margin={{
                          top: 10,
                          right: 10,
                          left: 0,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid
                          strokeDasharray="4 4"
                          vertical={false}
                          stroke="#eee9e1"
                        />
                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#969087', fontSize: 11 }}
                          dy={10}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#969087', fontSize: 11 }}
                          tickFormatter={(value) =>
                            value >= 100000
                              ? `₹${(value / 100000).toFixed(1)}L`
                              : value >= 1000
                                ? `₹${(value / 1000).toFixed(0)}k`
                                : `₹${value}`
                          }
                          width={65}
                        />
                        <Tooltip
                          cursor={{ fill: '#f7f6f3' }}
                          contentStyle={{
                            border: '1px solid #eae5dc',
                            borderRadius: '10px',
                            boxShadow: '0 5px 20px rgba(41,35,31,0.08)',
                            fontSize: '12px',
                          }}
                          formatter={(value, name) => [
                            name === 'revenue'
                              ? currency(value)
                              : value,
                            name === 'revenue' ? 'Revenue' : 'Orders',
                          ]}
                        />
                        <Bar
                          dataKey="revenue"
                          name="Revenue"
                          fill="#a37547"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={48}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : (
                <div className="flex h-[300px] flex-col items-center justify-center text-center">
                  <BarChart3 size={32} className="text-[#c6b7a5]" />
                  <p className="mt-3 text-sm font-medium text-[#51483f]">
                    No sales data available
                  </p>
                  <p className="mt-1 text-xs text-[#969087]">
                    Paid sales will appear here once transactions are recorded.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Secondary analytics */}
          <div className="grid gap-5 xl:grid-cols-2">
            {/* Order status */}
            <section className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_14px_rgba(41,35,31,0.035)] sm:p-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
                  Order Insights
                </p>
                <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                  Order Status Breakdown
                </h2>
                <p className="mt-1 text-xs text-[#969087]">
                  Distribution of all recorded orders
                </p>
              </div>

              <div className="mt-5 space-y-4">
                {report.statusData.length ? (
                  report.statusData.map((item, index) => {
                    const percentage = report.totalOrders
                      ? (item.value / report.totalOrders) * 100
                      : 0;

                    return (
                      <div key={item.name}>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-medium text-[#51483f]">
                            {item.name}
                          </span>
                          <span className="text-xs font-semibold text-[#29231f]">
                            {item.value}
                            <span className="ml-2 font-normal text-[#969087]">
                              ({percentage.toFixed(1)}%)
                            </span>
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-[#f0ede8]">
                          <div
                            className="h-full rounded-full transition-all"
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
                  <p className="py-12 text-center text-sm text-[#969087]">
                    No order status data available.
                  </p>
                )}
              </div>
            </section>

            {/* Payment methods */}
            <section className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_14px_rgba(41,35,31,0.035)] sm:p-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
                  Payment Insights
                </p>
                <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                  Payment Methods
                </h2>
                <p className="mt-1 text-xs text-[#969087]">
                  Orders grouped by payment method
                </p>
              </div>

              {report.paymentData.length ? (
                <div className="mt-3 grid items-center gap-3 sm:grid-cols-[1fr_1fr]">
                  <div className="h-[210px] min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={report.paymentData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={82}
                          paddingAngle={4}
                          stroke="none"
                        >
                          {report.paymentData.map((item, index) => (
                            <Cell
                              key={item.name}
                              fill={paymentColors[index % paymentColors.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            border: '1px solid #eae5dc',
                            borderRadius: '10px',
                            fontSize: '12px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-3">
                    {report.paymentData.map((item, index) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between gap-2"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor:
                                paymentColors[index % paymentColors.length],
                            }}
                          />
                          <span className="truncate text-xs text-[#69635b]">
                            {item.name}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-[#29231f]">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="py-16 text-center text-sm text-[#969087]">
                  No payment data available.
                </p>
              )}
            </section>
          </div>

          {/* Additional metrics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Delivered Orders',
                value: report.deliveredOrders,
                icon: CheckCircle2,
                color: 'text-emerald-700 bg-emerald-50',
              },
              {
                label: 'Pending Orders',
                value: report.pendingOrders,
                icon: Clock3,
                color: 'text-amber-700 bg-amber-50',
              },
              {
                label: 'Cancelled Orders',
                value: report.cancelledOrders,
                icon: XCircle,
                color: 'text-red-600 bg-red-50',
              },
              {
                label: 'Unpaid Orders',
                value: report.unpaidOrders,
                icon: CreditCard,
                color: 'text-[#83709a] bg-[#f1edf5]',
              },
            ].map((metric) => {
              const Icon = metric.icon;

              return (
                <div
                  key={metric.label}
                  className="flex items-center gap-4 rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_14px_rgba(41,35,31,0.035)]"
                >
                  <div className={`rounded-xl p-3 ${metric.color}`}>
                    <Icon size={20} />
                  </div>

                  <div>
                    <p className="text-xs text-[#858078]">
                      {metric.label}
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-[#29231f]">
                      {metric.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent orders */}
          <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_14px_rgba(41,35,31,0.035)]">
            <div className="flex items-center justify-between border-b border-[#eee9e1] p-5 sm:px-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
                  Latest Activity
                </p>
                <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                  Recent Orders
                </h2>
              </div>

              <Activity size={20} className="text-[#a37547]" />
            </div>

            {report.recentOrders.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead>
                    <tr className="bg-[#faf9f7] text-[10px] uppercase tracking-wider text-[#969087]">
                      <th className="px-6 py-4 font-semibold">Order</th>
                      <th className="px-6 py-4 font-semibold">Date</th>
                      <th className="px-6 py-4 font-semibold">Amount</th>
                      <th className="px-6 py-4 font-semibold">Payment</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#f0ede8]">
                    {report.recentOrders.map((order) => {
                      const status =
                        order.orderStatus || order.status || 'pending';

                      return (
                        <tr
                          key={order._id}
                          className="transition hover:bg-[#fdfcfb]"
                        >
                          <td className="px-6 py-4">
                            <p className="text-xs font-semibold text-[#29231f]">
                              #{String(order.orderNumber || order._id || '').slice(-10)}
                            </p>
                          </td>

                          <td className="px-6 py-4 text-xs text-[#858078]">
                            {order.createdAt
                              ? new Date(order.createdAt).toLocaleDateString(
                                  'en-IN'
                                )
                              : '—'}
                          </td>

                          <td className="px-6 py-4 text-xs font-semibold text-[#29231f]">
                            {currency(getOrderAmount(order))}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                                order.paymentStatus === 'paid'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {order.paymentStatus || 'Unpaid'}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${statusColor(status)}`}
                            >
                              {String(status).replace(/[-_]/g, ' ')}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-12 text-center text-sm text-[#969087]">
                No recent orders available.
              </p>
            )}
          </section>

          <p className="text-center text-[10px] text-[#aaa39a]">
            MAISON ANALYTICS · Based on the latest 100 orders returned by the server
          </p>
        </>
      )}
    </div>
  );
}
