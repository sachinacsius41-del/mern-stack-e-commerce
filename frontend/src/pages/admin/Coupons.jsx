
import { useEffect, useState } from 'react';
import {
  TicketPercent,
  Plus,
  Trash2,
  RefreshCw,
  Tag,
  CalendarDays,
  IndianRupee,
  Percent,
  ShoppingBag,
  Copy,
  CheckCircle2,
  Clock3,
  Sparkles,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../store/api/apiSlice';

const initial = {
  code: '',
  discountType: 'percentage',
  discountValue: '',
  maxDiscount: '',
  minOrderAmount: '',
  usageLimit: '',
  expiresAt: '',
};

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'No expiry';

export default function Coupons() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [copiedCode, setCopiedCode] = useState('');

  const load = async () => {
    setLoading(true);

    try {
      const { data } = await api.get('/coupons');
      const result = data?.data;

      setItems(
        Array.isArray(result)
          ? result
          : result?.coupons || data?.coupons || []
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not load coupons'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const activeCoupons = items.filter((item) => {
    if (item.isActive === false) return false;

    return !item.expiresAt || new Date(item.expiresAt) >= new Date();
  });

  const percentageCoupons = items.filter(
    (item) => item.discountType === 'percentage'
  ).length;

  const fixedCoupons = items.filter(
    (item) => item.discountType === 'fixed'
  ).length;

  const submit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const discountValue = Number(form.discountValue);

    if (!form.code.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }

    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      toast.error('Enter a valid discount value');
      return;
    }

    if (form.discountType === 'percentage' && discountValue > 100) {
      toast.error('Percentage discount cannot exceed 100%');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        code: form.code.trim().toUpperCase(),
        discountValue,
        maxDiscount: form.maxDiscount
          ? Number(form.maxDiscount)
          : undefined,
        minOrderAmount: Number(form.minOrderAmount || 0),
        usageLimit: form.usageLimit
          ? Number(form.usageLimit)
          : undefined,
        expiresAt: form.expiresAt || undefined,
      };

      await api.post('/coupons', payload);

      toast.success('Coupon created successfully');
      setForm(initial);
      await load();
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not create coupon'
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this coupon permanently?')) return;

    setDeletingId(id);

    try {
      await api.delete(`/coupons/${id}`);

      setItems((current) =>
        current.filter((item) => item._id !== id)
      );

      toast.success('Coupon deleted');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Delete failed'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success('Coupon code copied');

      setTimeout(() => {
        setCopiedCode('');
      }, 1800);
    } catch {
      toast.error('Could not copy coupon code');
    }
  };

  const inputClass =
    'mt-2 w-full rounded-lg border border-[#e9e4dc] bg-[#fdfcfb] px-4 py-3 text-sm text-[#29231f] outline-none transition placeholder:text-[#aaa39a] focus:border-[#a37547] focus:ring-2 focus:ring-[#a37547]/10';

  const labelClass =
    'block text-xs font-semibold uppercase tracking-wider text-[#777067]';

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f6f3] p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a37547]">
            Promotions & offers
          </p>

          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#29231f] sm:text-4xl">
            Coupons
          </h1>

          <p className="mt-2 text-sm text-[#858078]">
            Create discount codes and manage your store promotions.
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
              Total coupons
            </p>
            <div className="rounded-lg bg-[#f5eee6] p-2.5">
              <TicketPercent className="h-5 w-5 text-[#a37547]" />
            </div>
          </div>
          <p className="mt-4 font-serif text-3xl font-semibold text-[#29231f]">
            {items.length}
          </p>
          <p className="mt-1 text-xs text-[#999188]">
            Created discount codes
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Available coupons
            </p>
            <div className="rounded-lg bg-emerald-50 p-2.5">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            </div>
          </div>
          <p className="mt-4 font-serif text-3xl font-semibold text-[#29231f]">
            {activeCoupons.length}
          </p>
          <p className="mt-1 text-xs text-[#999188]">
            Not disabled or expired
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Percentage offers
            </p>
            <div className="rounded-lg bg-[#f5eee6] p-2.5">
              <Percent className="h-5 w-5 text-[#a37547]" />
            </div>
          </div>
          <p className="mt-4 font-serif text-3xl font-semibold text-[#29231f]">
            {percentageCoupons}
          </p>
          <p className="mt-1 text-xs text-[#999188]">
            Percentage-based discounts
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Fixed offers
            </p>
            <div className="rounded-lg bg-[#f5eee6] p-2.5">
              <IndianRupee className="h-5 w-5 text-[#a37547]" />
            </div>
          </div>
          <p className="mt-4 font-serif text-3xl font-semibold text-[#29231f]">
            {fixedCoupons}
          </p>
          <p className="mt-1 text-xs text-[#999188]">
            Fixed amount discounts
          </p>
        </div>
      </div>

      {/* Create coupon */}
      <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
        <div className="flex items-center gap-3 border-b border-[#eee9e2] px-6 py-5">
          <div className="rounded-lg bg-[#f5eee6] p-2.5">
            <Plus className="h-5 w-5 text-[#a37547]" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
              New promotion
            </p>
            <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
              Create coupon
            </h2>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-6 p-5 sm:p-6">

          {/* Basic settings */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[#514940]">
              Coupon information
            </h3>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <label className={labelClass}>
                Coupon code
                <input
                  required
                  maxLength={30}
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value.toUpperCase() })
                  }
                  placeholder="e.g. MAISON20"
                  className={`${inputClass} font-semibold uppercase tracking-wider`}
                />
              </label>

              <label className={labelClass}>
                Discount type
                <select
                  value={form.discountType}
                  onChange={(e) =>
                    setForm({ ...form, discountType: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="percentage">Percentage discount</option>
                  <option value="fixed">Fixed amount</option>
                </select>
              </label>

              <label className={labelClass}>
                Discount value
                <div className="relative">
                  <input
                    required
                    type="number"
                    min="0.01"
                    max={form.discountType === 'percentage' ? 100 : undefined}
                    step="0.01"
                    value={form.discountValue}
                    onChange={(e) =>
                      setForm({ ...form, discountValue: e.target.value })
                    }
                    placeholder="Enter discount"
                    className={`${inputClass} pr-12`}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#a37547]">
                    {form.discountType === 'percentage' ? '%' : '₹'}
                  </span>
                </div>
              </label>
            </div>
          </div>

          <div className="border-t border-[#eee9e2]" />

          {/* Discount rules */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[#514940]">
              Discount conditions
            </h3>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <label className={labelClass}>
                Maximum discount (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.maxDiscount}
                  onChange={(e) =>
                    setForm({ ...form, maxDiscount: e.target.value })
                  }
                  placeholder="No maximum"
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Minimum order amount (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.minOrderAmount}
                  onChange={(e) =>
                    setForm({ ...form, minOrderAmount: e.target.value })
                  }
                  placeholder="0"
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Usage limit
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.usageLimit}
                  onChange={(e) =>
                    setForm({ ...form, usageLimit: e.target.value })
                  }
                  placeholder="Unlimited"
                  className={inputClass}
                />
              </label>
            </div>
          </div>

          <div className="border-t border-[#eee9e2]" />

          {/* Expiry */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <label className={labelClass}>
              Expiry date
              <div className="relative">
                <CalendarDays className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a37547]" />
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={form.expiresAt}
                  onChange={(e) =>
                    setForm({ ...form, expiresAt: e.target.value })
                  }
                  className={`${inputClass} pl-11`}
                />
              </div>
            </label>

            <div className="flex items-end lg:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#29231f] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#a37547] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {saving ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Plus size={16} />
                )}
                {saving ? 'Creating coupon...' : 'Create coupon'}
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Existing coupons */}
      <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
        <div className="flex flex-col justify-between gap-3 border-b border-[#eee9e2] px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
              Promotion library
            </p>
            <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
              Existing coupons
            </h2>
          </div>

          <span className="w-fit rounded-full bg-[#f5eee6] px-3 py-1.5 text-xs font-semibold text-[#a37547]">
            {items.length} coupons
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-[200px] items-center justify-center">
            <div className="flex items-center gap-3 text-sm text-[#858078]">
              <RefreshCw className="h-5 w-5 animate-spin text-[#a37547]" />
              Loading coupons...
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f5eee6]">
              <TicketPercent className="h-7 w-7 text-[#a37547]" />
            </div>
            <h3 className="mt-4 font-serif text-lg font-semibold text-[#29231f]">
              No coupons yet
            </h3>
            <p className="mt-1 text-sm text-[#858078]">
              Create your first coupon to start offering discounts.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#eee9e2]">
            {items.map((item) => {
              const expired =
                item.expiresAt &&
                new Date(item.expiresAt) < new Date();

              const inactive =
                item.isActive === false || expired;

              return (
                <div
                  key={item._id}
                  className="flex flex-col justify-between gap-5 p-5 transition hover:bg-[#fcfbf9] sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5eee6]">
                      <Tag className="h-5 w-5 text-[#a37547]" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold tracking-wider text-[#29231f]">
                          {item.code}
                        </h3>

                        <button
                          type="button"
                          onClick={() => copyCode(item.code)}
                          className="rounded-md p-1.5 text-[#999188] transition hover:bg-[#f5eee6] hover:text-[#a37547]"
                          title="Copy coupon code"
                        >
                          {copiedCode === item.code ? (
                            <CheckCircle2 size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>

                        <span
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                            inactive
                              ? 'border-red-200 bg-red-50 text-red-600'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {inactive ? 'Unavailable' : 'Available'}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-[#858078]">
                        {item.discountType === 'percentage'
                          ? `${item.discountValue}% discount`
                          : `${formatPrice(item.discountValue)} discount`}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#999188]">
                        <span className="flex items-center gap-1">
                          <ShoppingBag size={12} />
                          Min. order {formatPrice(item.minOrderAmount)}
                        </span>

                        {item.maxDiscount != null && (
                          <span className="flex items-center gap-1">
                            <IndianRupee size={12} />
                            Max. discount {formatPrice(item.maxDiscount)}
                          </span>
                        )}

                        <span className="flex items-center gap-1">
                          <CalendarDays size={12} />
                          Expires {formatDate(item.expiresAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    {item.usageLimit != null && (
                      <div className="text-right">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#999188]">
                          Usage limit
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#514940]">
                          {item.usedCount ?? 0} / {item.usageLimit}
                        </p>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={deletingId === item._id}
                      onClick={() => remove(item._id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      {deletingId === item._id ? (
                        <RefreshCw size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      {deletingId === item._id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="border-t border-[#eee9e2] bg-[#faf9f7] px-6 py-4">
          <p className="text-xs text-[#858078]">
            MAISON · Promotions & coupon management
          </p>
        </div>
      </section>
    </div>
  );
}
