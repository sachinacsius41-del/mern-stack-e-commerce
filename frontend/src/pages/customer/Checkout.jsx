
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  MapPin,
  ShieldCheck,
  Tag,
  Truck,
  Wallet,
} from 'lucide-react';

import { fetchCart } from '../../store/slices/cartSlice';
import { fetchAddresses } from '../../store/slices/addressSlice';
import { createOrder } from '../../store/slices/orderSlice';
import { validateCoupon, clearCoupon } from '../../store/slices/couponSlice';
import api from '../../store/api/apiSlice';
import formatCurrency from '../../utils/formatCurrency';

const getBannerList = (response) => {
  if (Array.isArray(response?.data?.banners)) {
    return response.data.banners;
  }

  if (Array.isArray(response?.banners)) {
    return response.banners;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  return [];
};

const getBannerImage = (banner) => {
  if (typeof banner?.image === 'string') {
    return banner.image;
  }

  if (banner?.image && typeof banner.image === 'object') {
    return banner.image.url || '';
  }

  return banner?.imageUrl || '';
};

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items = [], subtotal = 0 } = useSelector((state) => state.cart);
  const { addresses = [] } = useSelector((state) => state.addresses);

  const {
    appliedCoupon,
    discount,
    loading: couponLoading,
  } = useSelector((state) => state.coupons);

  const [addressId, setAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponCode, setCouponCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [banners, setBanners] = useState([]);

  const loadBanners = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'checkout' },
      });

      const bannerList = getBannerList(response);

      setBanners(
        bannerList
          .filter(
            (banner) =>
              banner?.isActive !== false &&
              getBannerImage(banner).trim()
          )
          .sort(
            (a, b) =>
              Number(a.sortOrder || 0) - Number(b.sortOrder || 0)
          )
      );
    } catch (error) {
      console.error('Checkout banners could not be loaded:', error);
      setBanners([]);
    }
  }, []);

  useEffect(() => {
    dispatch(fetchCart());
    dispatch(fetchAddresses());
    loadBanners();

    const handleFocus = () => loadBanners();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadBanners();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [dispatch, loadBanners]);

  useEffect(() => {
    if (addresses.length && !addressId) {
      const defaultAddress = addresses.find((address) => address.isDefault);
      setAddressId(defaultAddress?._id || addresses[0]._id);
    }
  }, [addresses, addressId]);

  const applyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error('Please enter a coupon code.');
      return;
    }

    try {
      await dispatch(
        validateCoupon({
          code: couponCode.trim(),
          subtotal,
        })
      ).unwrap();

      toast.success('Coupon applied successfully.');
    } catch (error) {
      toast.error(error || 'Coupon could not be applied.');
    }
  };

  const removeCoupon = () => {
    dispatch(clearCoupon());
    setCouponCode('');
    toast.success('Coupon removed.');
  };

  const placeOrder = async (event) => {
    event.preventDefault();

    if (!items.length) {
      toast.error('Your cart is empty.');
      return;
    }

    if (!addressId) {
      toast.error('Please select a delivery address.');
      return;
    }

    setSubmitting(true);

    try {
      const result = await dispatch(
        createOrder({
          addressId,
          paymentMethod,
          couponCode: appliedCoupon?.code || undefined,
        })
      ).unwrap();

      dispatch(clearCoupon());

      const order = result.order || result.data?.order;

      if (!order?._id) {
        toast.error('Order placed, but order details could not be loaded.');
        return;
      }

      toast.success('Order placed successfully.');
      navigate(`/order-success/${order._id}`);
    } catch (error) {
      toast.error(error || 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  const safeSubtotal = Number(subtotal) || 0;
  const safeDiscount = Number(discount) || 0;
  const total = Math.max(0, safeSubtotal - safeDiscount);

  const selectedAddress = addresses.find(
    (address) => address._id === addressId
  );

  const heroBanner = banners[0];

  return (
    <main className="maison-page min-h-screen bg-[#f7f5f1] pb-20">

      {/* DYNAMIC CHECKOUT BANNER */}
      <section className="mx-auto w-full max-w-[1500px] px-4 pb-8 pt-7 sm:px-6 sm:pb-10 sm:pt-10 lg:px-10">
        <div className="relative mx-auto min-h-[340px] w-full max-w-[1420px] overflow-hidden rounded-2xl border border-[#e8e0d5] bg-[#191816] shadow-[0_18px_50px_rgba(37,31,25,0.10)] sm:min-h-[410px] lg:min-h-[470px]">

          {heroBanner && (
            <picture className="absolute inset-0">
              {heroBanner.mobileImage && (
                <source
                  media="(max-width: 767px)"
                  srcSet={heroBanner.mobileImage}
                />
              )}

              <img
                src={getBannerImage(heroBanner)}
                alt={heroBanner.title || 'MAISON Checkout'}
                className="h-full w-full object-cover object-center"
                fetchPriority="high"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </picture>
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/10" />
          <div className="absolute inset-0 bg-black/10" />

          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/25 sm:inset-5" />

          <div className="relative z-10 flex min-h-[340px] flex-col justify-center px-8 py-16 text-white sm:min-h-[410px] sm:px-14 lg:min-h-[470px] lg:px-20">

            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#d0a77c]" />

              <span className="text-[9px] font-medium uppercase tracking-[0.45em] text-white/85 sm:text-[10px]">
                MAISON / YOUR PURCHASE
              </span>
            </div>

            <h1 className="max-w-3xl font-serif text-5xl font-light leading-[1.08] tracking-wide sm:text-6xl lg:text-8xl">
              {heroBanner?.title?.trim() || 'Checkout'}
            </h1>

            <div className="my-7 h-px w-16 bg-[#c49a70]" />

            <p className="max-w-xl text-sm leading-7 text-white/85 sm:text-base">
              {heroBanner?.subtitle?.trim() ||
                'Complete your purchase with confidence. Your selected pieces are almost on their way.'}
            </p>

            <div className="mt-9 flex items-center gap-3">
              <span className="h-px w-7 bg-white/60" />

              <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-white/85">
                Thoughtful essentials. Timeless design.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CHECKOUT HEADER */}
      <section className="border-b border-[#e9e4dc] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-5 md:px-8">
          <div className="flex items-center justify-between">
            <Link
              to="/cart"
              className="flex items-center gap-2 text-xs tracking-wider text-[#77716a] transition hover:text-[#a37547]"
            >
              <ArrowLeft size={15} />
              BACK TO BAG
            </Link>

            <Link
              to="/"
              className="font-serif text-2xl tracking-[0.18em] text-[#191816]"
            >
              MAISON
            </Link>

            <div className="flex items-center gap-2 text-xs text-[#77716a]">
              <ShieldCheck size={16} className="text-[#a37547]" />
              SECURE CHECKOUT
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 pt-10 md:px-8 md:pt-14">

        {/* PAGE HEADING */}
        <div className="mb-10">
          <p className="mb-3 text-[10px] font-semibold tracking-[0.35em] text-[#a37547]">
            MAISON / YOUR PURCHASE
          </p>

          <h2 className="font-serif text-4xl font-normal text-[#191816] md:text-5xl">
            Checkout
          </h2>

          <p className="mt-3 text-sm text-[#817b73]">
            Complete your details to place your order.
          </p>

          <div className="mt-7 flex max-w-md items-center gap-3 text-[10px] tracking-[0.15em]">
            <span className="flex items-center gap-2 text-[#a37547]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#a37547] text-white">
                <Check size={13} />
              </span>
              BAG
            </span>

            <span className="h-px flex-1 bg-[#a37547]" />

            <span className="flex items-center gap-2 font-semibold text-[#191816]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#a37547] text-[#a37547]">
                2
              </span>
              CHECKOUT
            </span>

            <span className="h-px flex-1 bg-[#e4ded5]" />

            <span className="text-[#aaa39a]">CONFIRMATION</span>
          </div>
        </div>

        <form
          onSubmit={placeOrder}
          className="grid items-start gap-8 lg:grid-cols-[1fr_390px] lg:gap-12"
        >

          {/* LEFT COLUMN */}
          <div className="space-y-8">

            {/* DELIVERY ADDRESS */}
            <section className="border border-[#e9e4dc] bg-white p-5 md:p-8">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center bg-[#f7f5f1] text-[#a37547]">
                    <MapPin size={19} />
                  </div>

                  <div>
                    <h2 className="font-serif text-2xl text-[#191816]">
                      Delivery Address
                    </h2>
                    <p className="mt-1 text-xs text-[#8a837a]">
                      Select where you would like your order delivered.
                    </p>
                  </div>
                </div>

                <Link
                  to="/addresses"
                  className="hidden text-[10px] font-semibold tracking-[0.15em] text-[#a37547] hover:text-[#191816] sm:block"
                >
                  MANAGE ADDRESSES
                </Link>
              </div>

              {addresses.length ? (
                <div className="mt-7 grid gap-3">
                  {addresses.map((address) => {
                    const selected = addressId === address._id;

                    return (
                      <label
                        key={address._id}
                        className={`relative flex cursor-pointer gap-4 border p-5 transition ${
                          selected
                            ? 'border-[#a37547] bg-[#fcfaf7]'
                            : 'border-[#e9e4dc] hover:border-[#c5a27e]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          value={address._id}
                          checked={selected}
                          onChange={() => setAddressId(address._id)}
                          className="mt-1 h-4 w-4 accent-[#a37547]"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#29231f]">
                              {address.fullName}
                            </span>

                            {address.isDefault && (
                              <span className="bg-[#f1ece5] px-2 py-1 text-[9px] tracking-wider text-[#a37547]">
                                DEFAULT
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-xs leading-6 text-[#77716a]">
                            {address.addressLine1}
                            {address.addressLine2
                              ? `, ${address.addressLine2}`
                              : ''}
                            <br />
                            {address.city}, {address.state} - {address.pincode}
                            <br />
                            {address.phone}
                          </p>
                        </div>

                        {selected && (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#a37547] text-white">
                            <Check size={13} />
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-7 border border-dashed border-[#d8cfc3] bg-[#fcfaf7] px-5 py-10 text-center">
                  <MapPin
                    size={27}
                    className="mx-auto text-[#a37547]"
                  />

                  <p className="mt-3 text-sm font-medium text-[#29231f]">
                    No delivery address found
                  </p>

                  <p className="mt-1 text-xs text-[#8a837a]">
                    Add an address to continue with checkout.
                  </p>

                  <Link
                    to="/addresses"
                    className="mt-5 inline-flex items-center gap-2 bg-[#191816] px-6 py-3 text-[10px] font-semibold tracking-widest !text-white transition duration-300 hover:bg-[#a37547] hover:!text-white"
                  >
                    ADD ADDRESS <ArrowRight size={14} />
                  </Link>
                </div>
              )}

              <Link
                to="/addresses"
                className="mt-5 inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.15em] text-[#a37547] sm:hidden"
              >
                MANAGE ADDRESSES <ArrowRight size={13} />
              </Link>
            </section>

            {/* PAYMENT METHOD */}
            <section className="border border-[#e9e4dc] bg-white p-5 md:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center bg-[#f7f5f1] text-[#a37547]">
                  <Wallet size={19} />
                </div>

                <div>
                  <h2 className="font-serif text-2xl text-[#191816]">
                    Payment Method
                  </h2>
                  <p className="mt-1 text-xs text-[#8a837a]">
                    Choose your preferred payment option.
                  </p>
                </div>
              </div>

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-4 border p-5 transition ${
                    paymentMethod === 'cod'
                      ? 'border-[#a37547] bg-[#fcfaf7]'
                      : 'border-[#e9e4dc] hover:border-[#c5a27e]'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 h-4 w-4 accent-[#a37547]"
                  />

                  <div className="flex-1">
                    <Wallet size={22} className="text-[#a37547]" />

                    <p className="mt-3 text-sm font-semibold text-[#29231f]">
                      Cash on Delivery
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#817b73]">
                      Pay when your order arrives.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-4 border p-5 transition ${
                    paymentMethod === 'razorpay'
                      ? 'border-[#a37547] bg-[#fcfaf7]'
                      : 'border-[#e9e4dc] hover:border-[#c5a27e]'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                    className="mt-1 h-4 w-4 accent-[#a37547]"
                  />

                  <div className="flex-1">
                    <CreditCard size={22} className="text-[#a37547]" />

                    <p className="mt-3 text-sm font-semibold text-[#29231f]">
                      Online Payment
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#817b73]">
                      Pay securely using Razorpay.
                    </p>
                  </div>
                </label>
              </div>

              {paymentMethod === 'razorpay' && (
                <p className="mt-4 border-l-2 border-[#a37547] bg-[#fcfaf7] px-4 py-3 text-xs leading-5 text-[#817b73]">
                  You will be redirected to the secure payment process after
                  your order is initiated.
                </p>
              )}
            </section>

            {/* DELIVERY INFORMATION */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 border border-[#e9e4dc] bg-white p-5">
                <Truck size={21} className="shrink-0 text-[#a37547]" />

                <div>
                  <p className="text-xs font-semibold text-[#29231f]">
                    Reliable Delivery
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-[#817b73]">
                    Your order will be carefully prepared and dispatched.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border border-[#e9e4dc] bg-white p-5">
                <ShieldCheck size={21} className="shrink-0 text-[#a37547]" />

                <div>
                  <p className="text-xs font-semibold text-[#29231f]">
                    Secure Checkout
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-[#817b73]">
                    Your checkout information is handled securely.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN - ORDER SUMMARY */}
          <aside className="h-fit border border-[#e9e4dc] bg-white p-5 md:p-7 lg:sticky lg:top-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#191816]">
                Order Summary
              </h2>

              <span className="bg-[#f7f5f1] px-3 py-1 text-[10px] text-[#817b73]">
                {items.length} ITEMS
              </span>
            </div>

            {/* ITEMS */}
            <div className="mt-6 max-h-64 space-y-4 overflow-y-auto">
              {items.map((item) => {
                const product = item.product || item;
                const productId = product._id || product.id;

                const image =
                  product.images?.[0]?.url ||
                  product.images?.[0] ||
                  product.image ||
                  '/images/product-placeholder.jpg';

                return (
                  <div
                    key={item._id || productId}
                    className="flex gap-4"
                  >
                    <div className="h-20 w-16 shrink-0 overflow-hidden bg-[#f7f5f1]">
                      <img
                        src={image}
                        alt={product.name || 'Product'}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-medium leading-5 text-[#29231f]">
                        {product.name || product.title || 'Product'}
                      </p>

                      <p className="mt-1 text-[10px] text-[#8a837a]">
                        Qty: {item.quantity || 1}
                      </p>

                      <p className="mt-2 text-xs font-semibold text-[#a37547]">
                        {formatCurrency(
                          Number(
                            item.price ??
                            product.salePrice ??
                            product.price ??
                            0
                          ) * Number(item.quantity || 1)
                        )}
                      </p>
                    </div>
                  </div>
                );
              })}

              {!items.length && (
                <div className="py-6 text-center text-xs text-[#817b73]">
                  Your shopping bag is empty.
                  <Link to="/shop" className="ml-1 text-[#a37547] underline">
                    Shop now
                  </Link>
                </div>
              )}
            </div>

            <div className="my-6 border-t border-[#e9e4dc]" />

            {/* COUPON */}
            <div>
              <div className="mb-3 flex items-center gap-2">
                <Tag size={15} className="text-[#a37547]" />

                <p className="text-xs font-semibold text-[#29231f]">
                  Apply Discount Code
                </p>
              </div>

              {appliedCoupon ? (
                <div className="flex items-center justify-between gap-3 border border-[#d8cabb] bg-[#fcfaf7] p-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#a37547]">
                      {appliedCoupon.code}
                    </p>

                    <p className="mt-1 text-[10px] text-[#817b73]">
                      Coupon successfully applied
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-[10px] font-semibold tracking-wider text-[#77716a] hover:text-red-600"
                  >
                    REMOVE
                  </button>
                </div>
              ) : (
                <div className="flex border border-[#e9e4dc]">
                  <input
                    value={couponCode}
                    onChange={(event) => setCouponCode(event.target.value)}
                    placeholder="Enter coupon code"
                    className="min-w-0 flex-1 bg-white px-3 py-3 text-xs outline-none placeholder:text-[#aaa39a] focus:ring-1 focus:ring-inset focus:ring-[#a37547]"
                  />

                  <button
                    type="button"
                    disabled={couponLoading || !couponCode.trim()}
                    onClick={applyCoupon}
                    className="bg-[#f7f5f1] px-4 text-[10px] font-semibold tracking-wider text-[#a37547] transition hover:bg-[#eee8df] disabled:opacity-50"
                  >
                    {couponLoading ? 'WAIT...' : 'APPLY'}
                  </button>
                </div>
              )}
            </div>

            {/* PRICE BREAKDOWN */}
            <div className="mt-7 space-y-4 text-xs">
              <div className="flex justify-between text-[#77716a]">
                <span>Subtotal</span>
                <span className="text-[#29231f]">
                  {formatCurrency(safeSubtotal)}
                </span>
              </div>

              <div className="flex justify-between text-[#77716a]">
                <span>Discount</span>
                <span className="text-green-700">
                  -{formatCurrency(safeDiscount)}
                </span>
              </div>

              <div className="flex justify-between text-[#77716a]">
                <span>Shipping</span>
                <span className="text-right text-[#29231f]">
                  Calculated by store
                </span>
              </div>
            </div>

            <div className="my-5 border-t border-[#e9e4dc]" />

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#29231f]">
                  Estimated Total
                </p>

                <p className="mt-1 text-[10px] text-[#8a837a]">
                  Inclusive of applicable discounts
                </p>
              </div>

              <p className="font-serif text-2xl text-[#a37547]">
                {formatCurrency(total)}
              </p>
            </div>

            <button
              type="submit"
              disabled={
                submitting ||
                !items.length ||
                !addressId ||
                !selectedAddress
              }
              className="mt-7 flex w-full items-center justify-center gap-3 bg-[#191816] px-5 py-4 text-[10px] font-semibold tracking-[0.2em] text-white transition hover:bg-[#a37547] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? 'PROCESSING YOUR ORDER...' : 'PLACE ORDER'}
              {!submitting && <ArrowRight size={15} />}
            </button>

            <p className="mt-4 text-center text-[10px] leading-5 text-[#8a837a]">
              By placing your order, you agree to our terms and conditions.
            </p>

            <div className="mt-5 flex items-center justify-center gap-2 border-t border-[#e9e4dc] pt-5 text-[10px] tracking-wider text-[#8a837a]">
              <ShieldCheck size={14} className="text-[#a37547]" />
              SAFE & SECURE SHOPPING
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}

export default Checkout;
