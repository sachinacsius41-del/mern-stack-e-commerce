
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import api from '../../store/api/apiSlice';

import {
  Store,
  Mail,
  Phone,
  Globe,
  Truck,
  IndianRupee,
  Percent,
  Megaphone,
  Save,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Info,
  CheckCircle2,
  Sparkles,
  Wallet,
  PackageCheck,
} from 'lucide-react';

const initial = {
  storeName: 'MAISON',
  storeEmail: '',
  storePhone: '',
  currency: 'INR',
  shippingFee: 0,
  freeShippingThreshold: 0,
  taxRate: 0,
  announcement: '',
};

const inputClass =
  'mt-2 w-full rounded-lg border border-[#e9e4dc] bg-[#fdfcfb] px-4 py-3 text-sm text-[#29231f] outline-none transition placeholder:text-[#aaa39a] focus:border-[#a37547] focus:ring-2 focus:ring-[#a37547]/10';

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

export default function Settings() {
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);

    try {
      const { data } = await api.get('/settings');

      const settings =
        data?.settings ||
        data?.data?.settings ||
        data?.data ||
        {};

      setForm({
        ...initial,
        ...settings,

        // Map backend field to admin input.
        announcement: settings.announcementText || '',

        // Map backend shipping field names.
        shippingFee: settings.shippingFee ?? settings.shippingCharge ?? 0,
        freeShippingThreshold:
          settings.freeShippingThreshold ?? 0,

        storeEmail: settings.storeEmail || settings.supportEmail || '',
        storePhone: settings.storePhone || settings.supportPhone || '',
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not load settings'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const change = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();

    if (!form.storeName.trim()) {
      toast.error('Store name is required');
      return;
    }

    if (
      Number(form.shippingFee) < 0 ||
      Number(form.freeShippingThreshold) < 0
    ) {
      toast.error('Shipping amounts cannot be negative');
      return;
    }

    if (
      Number(form.taxRate) < 0 ||
      Number(form.taxRate) > 100
    ) {
      toast.error('Tax rate must be between 0 and 100');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        storeName: form.storeName.trim(),
        storeEmail: form.storeEmail.trim(),
        storePhone: form.storePhone.trim(),
        currency: form.currency || 'INR',

        // Backend StoreSettings model field names.
        shippingCharge: Number(form.shippingFee),
        freeShippingThreshold: Number(form.freeShippingThreshold),
        taxRate: Number(form.taxRate),
        announcementText: form.announcement.trim(),
      };

      const { data } = await api.patch('/settings', payload);

      const savedSettings =
        data?.settings ||
        data?.data?.settings ||
        {};

      setForm((current) => ({
        ...current,
        ...savedSettings,
        announcement: savedSettings.announcementText ?? payload.announcementText,
        shippingFee:
          savedSettings.shippingCharge ?? payload.shippingCharge,
        freeShippingThreshold:
          savedSettings.freeShippingThreshold ??
          payload.freeShippingThreshold,
        taxRate: savedSettings.taxRate ?? payload.taxRate,
        storeEmail:
          savedSettings.storeEmail ?? payload.storeEmail,
        storePhone:
          savedSettings.storePhone ?? payload.storePhone,
      }));

      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not save settings'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[450px] items-center justify-center bg-[#f7f6f3]">
        <div className="text-center">
          <RefreshCw
            size={26}
            className="mx-auto animate-spin text-[#a37547]"
          />
          <p className="mt-3 text-sm text-[#858078]">
            Loading store settings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f6f3] p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a37547]" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a37547]">
              Store Configuration
            </p>
          </div>

          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#29231f] sm:text-4xl">
            Store Settings
          </h1>

          <p className="mt-2 text-sm text-[#858078]">
            Manage your store identity, shipping, tax and storefront preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          disabled={loading || saving}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#e5ded3] bg-white px-4 py-3 text-sm font-medium text-[#51483f] shadow-sm transition hover:border-[#a37547] hover:text-[#a37547] disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Reload Settings
        </button>
      </div>

      {/* Status */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#e8dfd3] bg-[#f5eee6] p-4 sm:flex-row sm:items-center sm:px-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-white p-2.5 text-[#a37547]">
            <ShieldCheck size={20} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#51483f]">
              Store configuration
            </p>
            <p className="mt-0.5 text-xs text-[#8b7b69]">
              Changes are saved to your store settings.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a6948]">
          <CheckCircle2 size={15} />
          Configuration available
        </span>
      </div>

      <form onSubmit={submit} className="space-y-6">

        {/* Store Identity */}
        <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_14px_rgba(41,35,31,0.035)]">
          <div className="flex items-center gap-3 border-b border-[#eee9e1] px-5 py-5 sm:px-6">
            <div className="rounded-lg bg-[#f5eee6] p-2.5 text-[#a37547]">
              <Store size={20} />
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-[#29231f]">
                Store Identity
              </h2>
              <p className="mt-1 text-xs text-[#969087]">
                Basic information about your business.
              </p>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <label className="text-xs font-semibold text-[#51483f]">
              Store Name
              <input
                name="storeName"
                required
                maxLength={100}
                value={form.storeName || ''}
                onChange={change}
                placeholder="Your store name"
                className={inputClass}
              />
            </label>

            <label className="text-xs font-semibold text-[#51483f]">
              Store Email
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#aaa39a]"
                />
                <input
                  name="storeEmail"
                  type="email"
                  value={form.storeEmail || ''}
                  onChange={change}
                  placeholder="support@maison.com"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </label>

            <label className="text-xs font-semibold text-[#51483f]">
              Store Phone
              <div className="relative">
                <Phone
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#aaa39a]"
                />
                <input
                  name="storePhone"
                  type="tel"
                  value={form.storePhone || ''}
                  onChange={change}
                  placeholder="+91 98765 43210"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </label>

            <label className="text-xs font-semibold text-[#51483f]">
              Store Currency
              <div className="relative">
                <Globe
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#aaa39a]"
                />
                <select
                  name="currency"
                  value={form.currency || 'INR'}
                  onChange={change}
                  className={`${inputClass} appearance-none pl-10`}
                >
                  <option value="INR">INR — Indian Rupee (₹)</option>
                </select>
              </div>
            </label>
          </div>
        </section>

        {/* Shipping */}
        <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_14px_rgba(41,35,31,0.035)]">
          <div className="flex items-center gap-3 border-b border-[#eee9e1] px-5 py-5 sm:px-6">
            <div className="rounded-lg bg-[#f5eee6] p-2.5 text-[#a37547]">
              <Truck size={20} />
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-[#29231f]">
                Shipping Configuration
              </h2>
              <p className="mt-1 text-xs text-[#969087]">
                Configure delivery charges and free shipping eligibility.
              </p>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <label className="text-xs font-semibold text-[#51483f]">
              Shipping Fee (₹)
              <div className="relative">
                <IndianRupee
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#aaa39a]"
                />
                <input
                  name="shippingFee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.shippingFee ?? 0}
                  onChange={change}
                  className={`${inputClass} pl-10`}
                />
              </div>
              <span className="mt-2 block text-[10px] font-normal text-[#969087]">
                Standard shipping charge per order.
              </span>
            </label>

            <label className="text-xs font-semibold text-[#51483f]">
              Free Shipping Threshold (₹)
              <div className="relative">
                <PackageCheck
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#aaa39a]"
                />
                <input
                  name="freeShippingThreshold"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.freeShippingThreshold ?? 0}
                  onChange={change}
                  className={`${inputClass} pl-10`}
                />
              </div>
              <span className="mt-2 block text-[10px] font-normal text-[#969087]">
                Minimum cart value for free shipping.
              </span>
            </label>
          </div>

          <div className="mx-5 mb-5 flex items-start gap-3 rounded-lg bg-[#f7f6f3] p-4 sm:mx-6 sm:mb-6">
            <Info size={17} className="mt-0.5 shrink-0 text-[#a37547]" />
            <p className="text-xs leading-5 text-[#777067]">
              Set the free shipping threshold to zero if you do not want to
              apply a minimum order amount for free shipping. Make sure your
              checkout calculation uses these settings.
            </p>
          </div>
        </section>

        {/* Tax */}
        <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_14px_rgba(41,35,31,0.035)]">
          <div className="flex items-center gap-3 border-b border-[#eee9e1] px-5 py-5 sm:px-6">
            <div className="rounded-lg bg-[#f5eee6] p-2.5 text-[#a37547]">
              <Percent size={20} />
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-[#29231f]">
                Tax Configuration
              </h2>
              <p className="mt-1 text-xs text-[#969087]">
                Set your store's tax rate.
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <label className="block max-w-md text-xs font-semibold text-[#51483f]">
              Tax Rate (%)
              <div className="relative">
                <Percent
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#aaa39a]"
                />
                <input
                  name="taxRate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.taxRate ?? 0}
                  onChange={change}
                  className={`${inputClass} pl-10`}
                />
              </div>
              <span className="mt-2 block text-[10px] font-normal text-[#969087]">
                Enter a percentage between 0 and 100.
              </span>
            </label>

            <div className="mt-5 rounded-lg border border-[#e9e4dc] bg-[#fdfcfb] p-4">
              <div className="flex items-center gap-2">
                <Wallet size={16} className="text-[#a37547]" />
                <p className="text-xs font-semibold text-[#51483f]">
                  Tax rate preview
                </p>
              </div>
              <p className="mt-2 text-2xl font-semibold text-[#29231f]">
                {Number(form.taxRate || 0)}%
              </p>
              <p className="mt-1 text-xs text-[#969087]">
                Example tax on ₹1,000:{' '}
                {formatCurrency(
                  (1000 * Number(form.taxRate || 0)) / 100
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Announcement */}
        <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_14px_rgba(41,35,31,0.035)]">
          <div className="flex items-center gap-3 border-b border-[#eee9e1] px-5 py-5 sm:px-6">
            <div className="rounded-lg bg-[#f5eee6] p-2.5 text-[#a37547]">
              <Megaphone size={20} />
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-[#29231f]">
                Store Announcement
              </h2>
              <p className="mt-1 text-xs text-[#969087]">
                Manage the message displayed in your announcement bar.
              </p>
            </div>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <label className="block text-xs font-semibold text-[#51483f]">
              Announcement Bar Text
              <textarea
                name="announcement"
                rows={3}
                maxLength={300}
                value={form.announcement || ''}
                onChange={change}
                placeholder="Example: Complimentary shipping on orders above ₹2,999."
                className={`${inputClass} resize-y leading-6`}
              />
              <span className="mt-1 block text-right text-[10px] font-normal text-[#aaa39a]">
                {(form.announcement || '').length}/300 characters
              </span>
            </label>

            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#969087]">
                Announcement Preview
              </p>

              <div className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#29231f] px-4 py-3 text-center text-xs font-medium tracking-wide text-white">
                <Sparkles size={14} className="shrink-0 text-[#d5b28d]" />
                <span>
                  {form.announcement.trim() ||
                    'Your store announcement will appear here.'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Save */}
        <div className="sticky bottom-4 z-10 flex flex-col justify-between gap-3 rounded-xl border border-[#eae5dc] bg-white/95 p-4 shadow-[0_5px_25px_rgba(41,35,31,0.10)] backdrop-blur sm:flex-row sm:items-center sm:px-5">
          <div className="flex items-center gap-2">
            <Settings2 size={17} className="text-[#a37547]" />
            <p className="text-xs text-[#777067]">
              Remember to save your changes.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29231f] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#a37547] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {saving ? 'Saving Settings...' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
