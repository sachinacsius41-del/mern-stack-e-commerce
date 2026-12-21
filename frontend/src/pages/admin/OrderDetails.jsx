
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Package,
  Truck,
  CheckCircle2,
  Clock3,
  XCircle,
  UserRound,
  MapPin,
  Mail,
  CalendarDays,
  RefreshCw,
  Save,
  ShoppingBag,
  CreditCard,
  Send,
  ExternalLink,
  Hash,
  Building2,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../store/api/apiSlice';

const statuses = [
  'pending',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'returned',
];

const statusLabels = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  packed: 'Packed',
  shipped: 'Dispatched',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

const statusMessages = {
  pending: 'Your order has been received and is awaiting confirmation.',
  confirmed: 'Your order has been confirmed.',
  processing: 'Your order is being prepared.',
  packed: 'Your order has been packed and is ready for dispatch.',
  shipped: 'Your order has been dispatched.',
  out_for_delivery: 'Your order is out for delivery.',
  delivered: 'Your order has been successfully delivered.',
  cancelled: 'Your order has been cancelled.',
  returned: 'Your order has been returned.',
};

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-sky-50 text-sky-700 border-sky-200',
  processing: 'bg-blue-50 text-blue-700 border-blue-200',
  packed: 'bg-orange-50 text-orange-700 border-orange-200',
  shipped: 'bg-violet-50 text-violet-700 border-violet-200',
  out_for_delivery: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  returned: 'bg-rose-50 text-rose-700 border-rose-200',
};

const statusIcons = {
  pending: Clock3,
  confirmed: ShieldCheck,
  processing: Package,
  packed: Package,
  shipped: Truck,
  out_for_delivery: Truck,
  delivered: CheckCircle2,
  cancelled: XCircle,
  returned: RefreshCw,
};

const inputClass =
  'w-full rounded-lg border border-[#e5dfd5] bg-[#fdfcfb] px-4 py-3 text-sm text-[#29231f] outline-none transition placeholder:text-[#aaa39a] focus:border-[#a37547] focus:ring-2 focus:ring-[#a37547]/10';

const labelClass =
  'mb-2 block text-xs font-semibold uppercase tracking-wider text-[#777067]';

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

const formatDate = (value) => {
  if (!value) return 'Date unavailable';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getDateInputValue = (value) => {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const getOrderResponse = (data) =>
  data?.data?.order ||
  data?.data ||
  data?.order ||
  data;

export default function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('pending');
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingTracking, setSavingTracking] = useState(false);

  const [tracking, setTracking] = useState({
    courierName: '',
    trackingNumber: '',
    trackingUrl: '',
    estimatedDelivery: '',
  });

  const load = async (showLoader = true) => {
    if (showLoader) setLoading(true);

    try {
      const { data } = await api.get(`/orders/${id}`);
      const value = getOrderResponse(data);

      if (!value || !value._id) {
        throw new Error('Invalid order response');
      }

      setOrder(value);

      const currentStatus = value.status || 'pending';
      setStatus(currentStatus);

      setStatusMessage(
        value.statusHistory?.length
          ? ''
          : statusMessages[currentStatus] || ''
      );

      const currentTracking = value.tracking || {};

      setTracking({
        courierName: currentTracking.courierName || '',
        trackingNumber: currentTracking.trackingNumber || '',
        trackingUrl: currentTracking.trackingUrl || '',
        estimatedDelivery: getDateInputValue(
          currentTracking.estimatedDelivery
        ),
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || 'Could not load order'
      );
      setOrder(null);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    if (id) load();
  }, [id]);

  const updateTrackingField = (field, value) => {
    setTracking((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateStatus = async () => {
    if (!status) {
      toast.error('Please select an order status');
      return;
    }

    if (status === (order.status || 'pending')) {
      toast.error('Please select a different status');
      return;
    }

    setSaving(true);

    try {
      await api.patch(`/orders/${id}/status`, {
        status,
        message:
          statusMessage.trim() ||
          statusMessages[status] ||
          'Your order status has been updated.',
      });

      toast.success('Order status updated successfully');
      await load(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Status update failed'
      );
    } finally {
      setSaving(false);
    }
  };

  const saveTracking = async () => {
    if (
      tracking.trackingUrl &&
      !/^https?:\/\//i.test(tracking.trackingUrl.trim())
    ) {
      toast.error('Please enter a valid tracking URL starting with http:// or https://');
      return;
    }

    setSavingTracking(true);

    try {
      await api.patch(`/orders/${id}/tracking`, {
        courierName: tracking.courierName.trim(),
        trackingNumber: tracking.trackingNumber.trim(),
        trackingUrl: tracking.trackingUrl.trim(),
        estimatedDelivery: tracking.estimatedDelivery || null,
      });

      toast.success('Courier tracking details saved');
      await load(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not save tracking details'
      );
    } finally {
      setSavingTracking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f7f6f3]">
        <div className="flex items-center gap-3 text-sm text-[#858078]">
          <RefreshCw className="h-5 w-5 animate-spin text-[#a37547]" />
          Loading order details...
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#f7f6f3] px-5 text-center">
        <div className="mb-4 rounded-2xl bg-white p-5 shadow-sm">
          <Package className="h-9 w-9 text-[#a37547]" />
        </div>

        <h2 className="font-serif text-2xl text-[#29231f]">
          Order not found
        </h2>

        <p className="mt-2 text-sm text-[#858078]">
          This order may have been removed or is unavailable.
        </p>

        <Link
          to="/admin/orders"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#29231f] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#a37547]"
        >
          <ArrowLeft size={16} />
          Back to orders
        </Link>
      </div>
    );
  }

  const customerName =
    order.user?.name ||
    order.shippingAddress?.fullName ||
    'Customer';

  const currentStatus = order.status || 'pending';
  const StatusIcon = statusIcons[currentStatus] || Clock3;
  const address = order.shippingAddress || {};

  const addressLines = [
    address.address,
    address.addressLine1,
    address.addressLine2,
    address.landmark,
    address.city,
    address.state,
    address.postalCode || address.zipCode,
    address.country,
    address.phone,
  ].filter(Boolean);

  const items = order.items || [];
  const totalItems = items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const currentTracking = order.tracking || {};
  const hasTrackingDetails = Boolean(
    currentTracking.courierName ||
    currentTracking.trackingNumber ||
    currentTracking.trackingUrl ||
    currentTracking.estimatedDelivery
  );

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f6f3] p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/admin/orders"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#858078] transition hover:text-[#a37547]"
          >
            <ArrowLeft size={16} />
            All orders
          </Link>

          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a37547]">
            Order management
          </p>

          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#29231f] sm:text-4xl">
            Order details
          </h1>

          <p className="mt-2 break-all text-sm text-[#858078]">
            {order.orderNumber || order._id}
          </p>
        </div>

        <button
          type="button"
          onClick={() => load()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#e9e4dc] bg-white px-4 py-3 text-sm font-medium text-[#514940] shadow-sm transition hover:border-[#a37547] hover:text-[#a37547] disabled:opacity-50 sm:self-center"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Overview */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Order total
            </p>
            <ShoppingBag className="h-5 w-5 text-[#a37547]" />
          </div>
          <p className="mt-4 font-serif text-2xl font-semibold text-[#29231f]">
            {formatPrice(order.totalAmount)}
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Order items
            </p>
            <Package className="h-5 w-5 text-[#a37547]" />
          </div>
          <p className="mt-4 font-serif text-2xl font-semibold text-[#29231f]">
            {totalItems}
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Order status
            </p>
            <StatusIcon className="h-5 w-5 text-[#a37547]" />
          </div>

          <div className="mt-4">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${
                statusStyles[currentStatus] || statusStyles.pending
              }`}
            >
              {statusLabels[currentStatus] || currentStatus}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Order date
            </p>
            <CalendarDays className="h-5 w-5 text-[#a37547]" />
          </div>
          <p className="mt-4 text-sm font-semibold text-[#29231f]">
            {formatDate(order.createdAt)}
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="grid items-start gap-6 xl:grid-cols-[1.6fr_1fr]">

        <div className="space-y-6">

          {/* Status update */}
          <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
            <div className="border-b border-[#eee9e2] px-6 py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
                Order processing
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                Update order status
              </h2>
              <p className="mt-1 text-sm text-[#858078]">
                Update the order progress visible to your customer.
              </p>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label className={labelClass}>
                  Select status
                </label>

                <select
                  value={status}
                  onChange={(event) => {
                    const nextStatus = event.target.value;
                    setStatus(nextStatus);
                    setStatusMessage(statusMessages[nextStatus] || '');
                  }}
                  className={`${inputClass} capitalize`}
                >
                  {statuses.map((value) => (
                    <option key={value} value={value}>
                      {statusLabels[value]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Customer update message
                </label>

                <textarea
                  rows={3}
                  value={statusMessage}
                  onChange={(event) => setStatusMessage(event.target.value)}
                  placeholder="Write an update for the customer..."
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-2 text-xs text-[#999188]">
                  This message will appear in the customer's order tracking activity.
                </p>
              </div>

              <div className="flex flex-col justify-between gap-3 border-t border-[#eee9e2] pt-5 sm:flex-row sm:items-center">
                <div className="text-xs text-[#858078]">
                  Current status:{' '}
                  <span className="font-semibold text-[#29231f]">
                    {statusLabels[currentStatus] || currentStatus}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={saving || status === currentStatus}
                  onClick={updateStatus}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#191816] px-6 py-3 text-sm font-semibold !text-white shadow-sm transition duration-300 hover:bg-[#a37547] hover:!text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  {saving ? 'Saving...' : 'Update status'}
                </button>
              </div>
            </div>
          </section>

          {/* Courier tracking */}
          <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
            <div className="border-b border-[#eee9e2] px-6 py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
                Shipment management
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                Courier & tracking details
              </h2>
              <p className="mt-1 text-sm text-[#858078]">
                Add shipment details so the customer can track their order.
              </p>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Courier name
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a37547]" />
                    <input
                      type="text"
                      value={tracking.courierName}
                      onChange={(event) =>
                        updateTrackingField('courierName', event.target.value)
                      }
                      placeholder="e.g. Delhivery, Blue Dart"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Tracking / AWB number
                  </label>
                  <div className="relative">
                    <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a37547]" />
                    <input
                      type="text"
                      value={tracking.trackingNumber}
                      onChange={(event) =>
                        updateTrackingField('trackingNumber', event.target.value)
                      }
                      placeholder="Enter tracking number"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Tracking URL
                </label>
                <div className="relative">
                  <ExternalLink className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 text-[#a37547]" />
                  <input
                    type="url"
                    value={tracking.trackingUrl}
                    onChange={(event) =>
                      updateTrackingField('trackingUrl', event.target.value)
                    }
                    placeholder="https://courier-website.com/track/..."
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Estimated delivery date
                </label>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a37547]" />
                  <input
                    type="date"
                    value={tracking.estimatedDelivery}
                    onChange={(event) =>
                      updateTrackingField('estimatedDelivery', event.target.value)
                    }
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              {hasTrackingDetails && (
                <div className="rounded-lg border border-[#e9e4dc] bg-[#faf9f7] p-4">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a37547]">
                    Saved shipment information
                  </p>

                  <div className="grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-[#999188]">Courier</p>
                      <p className="mt-1 font-medium text-[#29231f]">
                        {currentTracking.courierName || 'Not added'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#999188]">Tracking number</p>
                      <p className="mt-1 break-all font-medium text-[#29231f]">
                        {currentTracking.trackingNumber || 'Not added'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#999188]">Estimated delivery</p>
                      <p className="mt-1 font-medium text-[#29231f]">
                        {currentTracking.estimatedDelivery
                          ? formatDate(currentTracking.estimatedDelivery)
                          : 'Not added'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#999188]">Tracking link</p>
                      {currentTracking.trackingUrl ? (
                        <a
                          href={currentTracking.trackingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex items-center gap-1 font-medium text-[#a37547] hover:underline"
                        >
                          Open tracking <ExternalLink size={13} />
                        </a>
                      ) : (
                        <p className="mt-1 text-[#29231f]">Not added</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col justify-between gap-3 border-t border-[#eee9e2] pt-5 sm:flex-row sm:items-center">
                <p className="max-w-md text-xs leading-5 text-[#858078]">
                  Save the courier details after the shipment has been booked.
                  Customers can use the tracking link from their order page.
                </p>

                <button
                  type="button"
                  disabled={savingTracking}
                  onClick={saveTracking}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#191816] px-6 py-3 text-sm font-semibold !text-white shadow-sm transition duration-300 hover:bg-[#a37547] hover:!text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingTracking ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  {savingTracking ? 'Saving...' : 'Save tracking details'}
                </button>
              </div>
            </div>
          </section>

          {/* Items */}
          <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
            <div className="flex items-center justify-between border-b border-[#eee9e2] px-6 py-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
                  Purchase summary
                </p>
                <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                  Order items
                </h2>
              </div>

              <span className="rounded-full bg-[#f5eee6] px-3 py-1 text-xs font-semibold text-[#a37547]">
                {items.length} products
              </span>
            </div>

            <div className="divide-y divide-[#eee9e2] px-6">
              {items.map((item, index) => {
                const itemName =
                  item.name || item.product?.name || 'Product';

                const quantity = Number(item.quantity || 0);

                const subtotal = Number(
                  item.subtotal ??
                  (Number(item.price || 0) * quantity)
                );

                const image =
                  item.image?.url ||
                  (typeof item.image === 'string' ? item.image : '') ||
                  item.productImage ||
                  item.product?.images?.[0]?.url ||
                  item.product?.images?.[0] ||
                  '';

                return (
                  <div
                    key={item._id || index}
                    className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#f7f5f1]">
                        {image ? (
                          <img
                            src={image}
                            alt={itemName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-6 w-6 text-[#a37547]" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-[#29231f]">
                          {itemName}
                        </h3>
                        <p className="mt-1 text-xs text-[#858078]">
                          Quantity: {quantity}
                        </p>
                        <p className="mt-1 text-xs text-[#858078]">
                          Unit price: {formatPrice(item.price)}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm font-semibold text-[#29231f] sm:text-right">
                      {formatPrice(subtotal)}
                    </p>
                  </div>
                );
              })}

              {items.length === 0 && (
                <div className="py-10 text-center text-sm text-[#858078]">
                  No items found in this order.
                </div>
              )}
            </div>

            <div className="border-t border-[#eee9e2] bg-[#faf9f7] px-6 py-5">
              <div className="flex justify-between text-sm text-[#777067]">
                <span>Subtotal</span>
                <span>
                  {formatPrice(order.subtotal ?? order.totalAmount)}
                </span>
              </div>

              {(order.shippingCharge ?? order.shippingCost ?? order.shippingFee) != null && (
                <div className="mt-3 flex justify-between text-sm text-[#777067]">
                  <span>Shipping</span>
                  <span>
                    {formatPrice(
                      order.shippingCharge ??
                      order.shippingCost ??
                      order.shippingFee
                    )}
                  </span>
                </div>
              )}

              {Number(order.discount || 0) > 0 && (
                <div className="mt-3 flex justify-between text-sm text-emerald-700">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}

              <div className="mt-4 flex justify-between border-t border-[#e9e4dc] pt-4">
                <span className="font-semibold text-[#29231f]">
                  Total amount
                </span>
                <span className="font-serif text-xl font-semibold text-[#a37547]">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>
            </div>
          </section>

          {/* Status history */}
          <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
            <div className="border-b border-[#eee9e2] px-6 py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
                Order activity
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                Status history
              </h2>
            </div>

            <div className="space-y-5 p-6">
              {order.statusHistory?.length ? (
                [...order.statusHistory]
                  .sort(
                    (a, b) =>
                      new Date(b.updatedAt) - new Date(a.updatedAt)
                  )
                  .map((entry, index) => {
                    const EntryIcon =
                      statusIcons[entry.status] || Clock3;

                    return (
                      <div key={entry._id || index} className="flex gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f5eee6]">
                          <EntryIcon className="h-4 w-4 text-[#a37547]" />
                        </div>

                        <div className="min-w-0 flex-1 border-b border-[#f0ece6] pb-4 last:border-0 last:pb-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#29231f]">
                              {statusLabels[entry.status] || entry.status}
                            </p>
                            <span className="text-xs text-[#999188]">
                              {formatDate(entry.updatedAt)}
                            </span>
                          </div>

                          {entry.message && (
                            <p className="mt-1 text-sm leading-6 text-[#777067]">
                              {entry.message}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })
              ) : (
                <p className="text-sm text-[#858078]">
                  No status history is available for this order yet.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Customer and delivery */}
        <div className="space-y-6">

          {/* Customer */}
          <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
            <div className="border-b border-[#eee9e2] px-6 py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
                Customer information
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                Customer details
              </h2>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f5eee6] font-serif text-lg font-semibold text-[#a37547]">
                  {customerName.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-[#29231f]">
                    {customerName}
                  </h3>
                  <p className="text-xs text-[#858078]">Customer</p>
                </div>
              </div>

              <div className="mt-6 space-y-4 border-t border-[#eee9e2] pt-5">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#a37547]" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#999188]">
                      Email address
                    </p>
                    <p className="mt-1 break-all text-sm text-[#514940]">
                      {order.user?.email || 'Not provided'}
                    </p>
                  </div>
                </div>

                {(order.user?.phone || address.phone) && (
                  <div className="flex items-start gap-3">
                    <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-[#a37547]" />
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#999188]">
                        Phone number
                      </p>
                      <p className="mt-1 text-sm text-[#514940]">
                        {order.user?.phone || address.phone}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Shipping address */}
          <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
            <div className="border-b border-[#eee9e2] px-6 py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
                Delivery information
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
                Shipping address
              </h2>
            </div>

            <div className="p-6">
              {Object.keys(address).length > 0 ? (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#a37547]" />

                  <div className="space-y-2 text-sm leading-6 text-[#514940]">
                    {address.fullName && (
                      <p className="font-semibold text-[#29231f]">
                        {address.fullName}
                      </p>
                    )}

                    {addressLines.map((line, index) => (
                      <p key={index}>{line}</p>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#858078]">
                  No shipping address recorded.
                </p>
              )}
            </div>
          </section>

          {/* Payment */}
          <section className="rounded-xl border border-[#eae5dc] bg-white p-6 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#f5eee6] p-2.5">
                <CreditCard className="h-5 w-5 text-[#a37547]" />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-[#29231f]">
                  Payment information
                </h2>
                <p className="mt-1 text-xs text-[#858078]">
                  Payment method and status
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3 border-t border-[#eee9e2] pt-4">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-[#858078]">Method</span>
                <span className="font-medium capitalize text-[#29231f]">
                  {order.paymentMethod || 'Not specified'}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-[#858078]">Payment status</span>
                <span className="font-medium capitalize text-[#29231f]">
                  {order.paymentStatus || 'Not specified'}
                </span>
              </div>
            </div>
          </section>

          {/* Tracking status */}
          <section className="rounded-xl border border-[#eae5dc] bg-white p-6 shadow-[0_3px_15px_rgba(41,35,31,0.03)]">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-[#f5eee6] p-2.5">
                <Truck className="h-5 w-5 text-[#a37547]" />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-[#29231f]">
                  Shipment status
                </h2>
                <p className="mt-1 text-xs text-[#858078]">
                  Current delivery progress
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-[#eee9e2] pt-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-[#858078]">Current status</span>
                <span
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    statusStyles[currentStatus] || statusStyles.pending
                  }`}
                >
                  {statusLabels[currentStatus] || currentStatus}
                </span>
              </div>

              <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#858078]">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#a37547]" />
                <p>
                  Customer tracking page refreshes periodically to show status
                  changes and shipment information.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
