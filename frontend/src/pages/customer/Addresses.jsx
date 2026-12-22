
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Home,
  BriefcaseBusiness,
  MapPinned,
  ArrowRight,
  ShieldCheck,
  Map,
  PlusCircle,
  LoaderCircle,
  Sparkles,
  ChevronRight,
} from 'lucide-react';

import api from '../../store/api/apiSlice';

import {
  fetchAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from '../../store/slices/addressSlice';

const emptyForm = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  landmark: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  addressType: 'home',
  isDefault: false,
};

const fields = [
  { name: 'fullName', label: 'Full name', required: true, placeholder: 'Enter recipient name' },
  { name: 'phone', label: 'Mobile number', required: true, placeholder: '10-digit mobile number' },
  { name: 'addressLine1', label: 'House / Flat / Street', required: true, placeholder: 'House number, street name', wide: true },
  { name: 'addressLine2', label: 'Area / Locality', placeholder: 'Area or locality', wide: true },
  { name: 'landmark', label: 'Landmark', placeholder: 'Nearby landmark' },
  { name: 'city', label: 'City', required: true, placeholder: 'Enter city' },
  { name: 'state', label: 'State', required: true, placeholder: 'Enter state' },
  { name: 'postalCode', label: 'PIN code', required: true, placeholder: '6-digit PIN code' },
  { name: 'country', label: 'Country', required: true, placeholder: 'Enter country' },
];

const getBannerList = (response) => {
  if (Array.isArray(response?.data?.banners)) return response.data.banners;
  if (Array.isArray(response?.banners)) return response.banners;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const getBannerImage = (banner) => {
  if (typeof banner?.image === 'string') return banner.image.trim();

  if (banner?.image && typeof banner.image === 'object') {
    return banner.image.url || banner.image.secure_url || '';
  }

  return banner?.imageUrl || '';
};

function Addresses() {
  const dispatch = useDispatch();

  const { addresses = [], loading } = useSelector(
    (state) => state.addresses
  );

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [banner, setBanner] = useState(null);

  const loadBanner = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'addresses' },
      });

      const activeBanners = getBannerList(response)
        .filter(
          (item) =>
            item?.isActive !== false &&
            getBannerImage(item)
        )
        .sort(
          (a, b) =>
            Number(a.sortOrder || 0) - Number(b.sortOrder || 0)
        );

      setBanner(activeBanners[0] || null);
    } catch (error) {
      console.error('Addresses banner could not be loaded:', error);
      setBanner(null);
    }
  }, []);

  useEffect(() => {
    dispatch(fetchAddresses());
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
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [dispatch, loadBanner]);

  const change = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const openNewForm = () => {
    setForm({
      ...emptyForm,
      isDefault: addresses.length === 0,
    });

    setEditingId(null);
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const closeForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const submit = async (event) => {
    event.preventDefault();

    const phone = form.phone.trim();
    const postalCode = form.postalCode.trim();

    if (!/^[6-9]\d{9}$/.test(phone)) {
      toast.error('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (!/^\d{6}$/.test(postalCode)) {
      toast.error('Enter a valid 6-digit Indian PIN code.');
      return;
    }

    if (!form.fullName.trim() || !form.addressLine1.trim()) {
      toast.error('Please complete all required fields.');
      return;
    }

    setSaving(true);

    try {
      const addressData = {
        ...form,
        fullName: form.fullName.trim(),
        phone,
        addressLine1: form.addressLine1.trim(),
        addressLine2: form.addressLine2.trim(),
        landmark: form.landmark.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode,
        country: form.country.trim(),
        addressType: form.addressType,
      };

      if (editingId) {
        await dispatch(
          updateAddress({
            id: editingId,
            addressData,
          })
        ).unwrap();

        toast.success('Address updated successfully.');
      } else {
        await dispatch(createAddress(addressData)).unwrap();
        toast.success('Address added successfully.');
      }

      closeForm();
      await dispatch(fetchAddresses()).unwrap();
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to save address.'
      );
    } finally {
      setSaving(false);
    }
  };

  const edit = (address) => {
    setForm({
      fullName: address.fullName || '',
      phone: address.phone || '',
      addressLine1: address.addressLine1 || '',
      addressLine2: address.addressLine2 || '',
      landmark: address.landmark || '',
      city: address.city || '',
      state: address.state || '',
      postalCode: address.postalCode || '',
      country: address.country || 'India',
      addressType: address.addressType || 'home',
      isDefault: Boolean(address.isDefault),
    });

    setEditingId(address._id);
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const remove = async (id) => {
    if (!window.confirm('Are you sure you want to delete this address?')) {
      return;
    }

    setActionId(id);

    try {
      await dispatch(deleteAddress(id)).unwrap();
      await dispatch(fetchAddresses()).unwrap();

      toast.success('Address deleted successfully.');
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to delete address.'
      );
    } finally {
      setActionId(null);
    }
  };

  const makeDefault = async (id) => {
    setActionId(id);

    try {
      await dispatch(setDefaultAddress(id)).unwrap();
      await dispatch(fetchAddresses()).unwrap();

      toast.success('Default address updated.');
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to update default address.'
      );
    } finally {
      setActionId(null);
    }
  };

  const typeIcon = (type) => {
    if (type === 'home') return <Home size={19} />;
    if (type === 'work') return <BriefcaseBusiness size={19} />;
    return <MapPinned size={19} />;
  };

  const inputClass =
    'w-full rounded-sm border border-[#e9e4dc] bg-[#faf9f6] px-4 py-3.5 text-sm text-[#29231f] outline-none transition duration-300 placeholder:text-[#aaa39a] focus:border-[#a37547] focus:bg-white focus:ring-2 focus:ring-[#a37547]/10';

  const primaryButton =
    'inline-flex items-center justify-center gap-2.5 rounded-sm bg-[#191816] px-6 py-3.5 text-[10px] font-semibold tracking-[0.17em] text-white transition-all duration-300 hover:bg-[#a37547] disabled:cursor-not-allowed disabled:opacity-50';

  const AddAddressButton = ({ label = 'ADD NEW ADDRESS' }) => (
    <button
      type="button"
      onClick={openNewForm}
      className={primaryButton}
    >
      <Plus size={15} />
      {label}
    </button>
  );

  return (
    <main className="min-h-screen bg-[#f7f5f1] pb-20">

      {/* PREMIUM PAGE HERO */}
      <div className="mx-auto max-w-[1500px] px-4 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-10 lg:px-10">

        <div className="mb-6 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.17em] text-[#999087]">
          <span>MAISON</span>
          <ChevronRight size={12} />
          <span className="text-[#a37547]">My Account</span>
          <ChevronRight size={12} />
          <span className="text-[#a37547]">Addresses</span>
        </div>

        <section className="relative isolate min-h-[340px] overflow-hidden rounded-xl border border-[#e8e0d5] bg-[#191816] shadow-[0_18px_55px_rgba(37,31,25,0.12)] sm:min-h-[410px] lg:min-h-[450px]">

          {banner && getBannerImage(banner) && (
            <picture className="absolute inset-0 -z-20 block">
              {banner.mobileImage && (
                <source
                  media="(max-width: 767px)"
                  srcSet={banner.mobileImage}
                />
              )}

              <img
                src={getBannerImage(banner)}
                alt={banner.title || 'MAISON Addresses'}
                className="h-full w-full object-cover object-center"
                fetchPriority="high"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </picture>
          )}

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#191816]/90 via-[#191816]/65 to-[#191816]/20" />

          <div className="pointer-events-none absolute inset-3 rounded-lg border border-white/20 sm:inset-5" />

          <div className="relative flex min-h-[340px] flex-col justify-center px-7 py-14 text-white sm:min-h-[410px] sm:px-14 lg:min-h-[450px] lg:px-20">

            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#c49a70]" />
              <span className="text-[9px] font-medium uppercase tracking-[0.4em] text-white/80 sm:text-[10px]">
                Your personal information
              </span>
            </div>

            <h1 className="max-w-3xl font-serif text-5xl font-light leading-[1.08] tracking-wide sm:text-6xl lg:text-7xl">
              {banner?.title?.trim() || 'My Addresses'}
            </h1>

            <div className="my-7 h-px w-16 bg-[#c49a70]" />

            <p className="max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              {banner?.subtitle?.trim() ||
                'Your destinations, thoughtfully organised. Manage your saved delivery locations for a seamless shopping experience.'}
            </p>

            <div className="mt-8 flex items-center gap-3">
              <Sparkles size={14} className="text-[#d0a77c]" />
              <span className="text-[9px] font-medium uppercase tracking-[0.28em] text-white/80">
                YOUR DETAILS. YOUR MAISON.
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* MAIN CONTENT */}
      <div className="mx-auto max-w-7xl px-4 pt-7 sm:px-6 md:px-8 md:pt-10">

        {/* PAGE HEADING */}
        <div className="mb-9 flex flex-col justify-between gap-6 border-b border-[#e4ded5] pb-8 sm:flex-row sm:items-end">

          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[0.32em] text-[#a37547]">
              PERSONAL INFORMATION
            </p>

            <h2 className="font-serif text-4xl font-normal text-[#191816] md:text-5xl">
              Saved Locations
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-[#817b73]">
              Keep your delivery details organised and ready for your next order.
            </p>

            <div className="mt-5 flex items-center gap-2 text-[9px] font-semibold tracking-[0.15em] text-[#8a837a]">
              <ShieldCheck size={15} className="text-[#a37547]" />
              YOUR ADDRESS DETAILS ARE SECURE
            </div>
          </div>

          {!showForm && (
            <div className="flex flex-wrap items-center gap-3">
              {addresses.length > 0 && (
                <span className="text-[10px] tracking-wider text-[#8a837a]">
                  {addresses.length} SAVED
                </span>
              )}

              <AddAddressButton />
            </div>
          )}
        </div>

        {/* ADDRESS FORM */}
        {showForm && (
          <section
            id="address-form"
            className="mb-10 overflow-hidden rounded-sm border border-[#e9e4dc] bg-white shadow-[0_12px_40px_rgba(37,31,25,0.06)]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#eee9e1] bg-[#fcfbf9] px-5 py-6 sm:px-8">

              <div>
                <div className="mb-2 flex items-center gap-2 text-[9px] font-semibold tracking-[0.25em] text-[#a37547]">
                  <MapPin size={13} />
                  {editingId ? 'UPDATE YOUR DETAILS' : 'NEW DELIVERY LOCATION'}
                </div>

                <h2 className="font-serif text-2xl text-[#191816] sm:text-3xl">
                  {editingId ? 'Edit Address' : 'Add a New Address'}
                </h2>

                <p className="mt-2 text-xs text-[#8a837a]">
                  Enter your complete delivery information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close address form"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e9e4dc] text-[#77716a] transition hover:border-[#a37547] hover:bg-[#f7f5f1] hover:text-[#a37547]"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={submit} className="p-5 sm:p-8">

              <div className="mb-6 flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[#655e56]">
                <span className="h-5 w-1 bg-[#a37547]" />
                ADDRESS INFORMATION
              </div>

              <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">

                {fields.map((field) => (
                  <div
                    key={field.name}
                    className={field.wide ? 'sm:col-span-2' : ''}
                  >
                    <label
                      htmlFor={field.name}
                      className="mb-2 block text-[9px] font-semibold tracking-[0.13em] text-[#655e56]"
                    >
                      {field.label.toUpperCase()}
                      {field.required && (
                        <span className="ml-1 text-[#a37547]">*</span>
                      )}
                    </label>

                    <input
                      id={field.name}
                      name={field.name}
                      type="text"
                      value={form[field.name]}
                      onChange={change}
                      required={Boolean(field.required)}
                      maxLength={
                        field.name === 'postalCode' ? 6 : 120
                      }
                      inputMode={
                        ['phone', 'postalCode'].includes(field.name)
                          ? 'numeric'
                          : 'text'
                      }
                      autoComplete={
                        field.name === 'fullName' ? 'name' :
                        field.name === 'phone' ? 'tel' :
                        field.name === 'postalCode' ? 'postal-code' :
                        'off'
                      }
                      className={inputClass}
                      placeholder={
                        field.placeholder ||
                        `Enter ${field.label.toLowerCase()}`
                      }
                    />
                  </div>
                ))}

                {/* ADDRESS TYPE */}
                <div>
                  <label
                    htmlFor="addressType"
                    className="mb-2 block text-[9px] font-semibold tracking-[0.13em] text-[#655e56]"
                  >
                    ADDRESS TYPE
                  </label>

                  <select
                    id="addressType"
                    name="addressType"
                    value={form.addressType}
                    onChange={change}
                    className={inputClass}
                  >
                    <option value="home">Home</option>
                    <option value="work">Work</option>
                    <option value="other">Other</option>
                  </select>
                </div>

              </div>

              {/* DEFAULT ADDRESS */}
              <div className="mt-7 flex flex-col justify-between gap-4 border border-[#eee9e1] bg-[#faf9f6] p-4 sm:flex-row sm:items-center sm:p-5">

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#f1e9df] text-[#a37547]">
                    <MapPinned size={18} />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#29231f]">
                      Default delivery address
                    </p>

                    <p className="mt-1 text-[11px] leading-5 text-[#817b73]">
                      Use this address as your preferred delivery location.
                    </p>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-3 text-xs text-[#655e56]">
                  <input
                    type="checkbox"
                    name="isDefault"
                    checked={Boolean(form.isDefault)}
                    onChange={change}
                    className="h-4 w-4 accent-[#a37547]"
                  />
                  Set as default
                </label>
              </div>

              {/* FORM ACTIONS */}
              <div className="mt-8 flex flex-wrap gap-3 border-t border-[#eee9e1] pt-6">

                <button
                  type="submit"
                  disabled={saving}
                  className={primaryButton}
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={15} className="animate-spin" />
                      SAVING...
                    </>
                  ) : (
                    <>
                      <Check size={15} />
                      {editingId ? 'UPDATE ADDRESS' : 'SAVE ADDRESS'}
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 border border-[#e9e4dc] px-6 py-3.5 text-[10px] font-semibold tracking-[0.16em] text-[#655e56] transition hover:border-[#a37547] hover:bg-[#f7f5f1] disabled:opacity-50"
                >
                  CANCEL
                </button>
              </div>
            </form>
          </section>
        )}

        {/* SAVED ADDRESS SECTION */}
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#e4ded5] pb-5 sm:flex-row sm:items-center">

          <div>
            <h2 className="font-serif text-2xl text-[#191816] sm:text-3xl">
              Your Addresses
            </h2>

            <p className="mt-2 text-xs text-[#8a837a]">
              {addresses.length === 0
                ? 'No delivery addresses saved yet.'
                : `${addresses.length} ${addresses.length === 1 ? 'address' : 'addresses'} available for your orders.`}
            </p>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-medium tracking-wider text-[#a37547]">
            <Map size={15} />
            DELIVERY LOCATIONS
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="rounded-sm border border-[#e9e4dc] bg-white py-20 text-center">
            <LoaderCircle
              size={30}
              className="mx-auto animate-spin text-[#a37547]"
            />

            <p className="mt-4 text-[10px] font-medium tracking-[0.18em] text-[#817b73]">
              LOADING YOUR ADDRESSES...
            </p>
          </div>
        ) : addresses.length > 0 ? (

          <>
            {/* ADDRESS CARDS */}
            <div className="grid gap-5 md:grid-cols-2">

              {addresses.map((address) => (
                <article
                  key={address._id}
                  className={`group relative overflow-hidden rounded-sm border bg-white p-5 shadow-[0_5px_22px_rgba(37,31,25,0.035)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(37,31,25,0.09)] sm:p-7 ${
                    address.isDefault
                      ? 'border-[#c9a984]'
                      : 'border-[#e9e4dc] hover:border-[#c9a984]'
                  }`}
                >

                  {address.isDefault && (
                    <div className="absolute right-0 top-0 h-20 w-20 overflow-hidden">
                      <div className="absolute right-[-31px] top-[13px] w-[110px] rotate-45 bg-[#a37547] py-1.5 text-center text-[8px] font-semibold tracking-wider text-white">
                        DEFAULT
                      </div>
                    </div>
                  )}

                  {/* CARD HEADER */}
                  <div className="flex items-center gap-3">

                    <div className="flex h-12 w-12 items-center justify-center bg-[#f7f5f1] text-[#a37547] transition duration-300 group-hover:bg-[#f1e9df]">
                      {typeIcon(address.addressType)}
                    </div>

                    <div>
                      <p className="text-[9px] font-semibold tracking-[0.18em] text-[#8a837a]">
                        SAVED LOCATION
                      </p>

                      <p className="mt-1 text-sm font-semibold capitalize text-[#29231f]">
                        {address.addressType || 'Home'} Address
                      </p>
                    </div>
                  </div>

                  {/* CARD DETAILS */}
                  <div className="mt-7 border-t border-[#eee9e1] pt-6">

                    <h3 className="font-serif text-2xl text-[#191816]">
                      {address.fullName}
                    </h3>

                    <div className="mt-4 flex items-start gap-3">
                      <MapPin
                        size={16}
                        className="mt-1 shrink-0 text-[#a37547]"
                      />

                      <p className="text-xs leading-6 text-[#817b73]">
                        {address.addressLine1}
                        {address.addressLine2 && `, ${address.addressLine2}`}
                        {address.landmark && `, Near ${address.landmark}`}
                        {`, ${address.city}, ${address.state} - ${address.postalCode}, ${address.country}`}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center bg-[#f7f5f1] text-[#a37547]">
                        <MapPin size={14} />
                      </div>

                      <p className="text-xs font-semibold tracking-wide text-[#29231f]">
                        {address.phone}
                      </p>
                    </div>
                  </div>

                  {/* CARD ACTIONS */}
                  <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-4 border-t border-[#eee9e1] pt-5">

                    <button
                      type="button"
                      onClick={() => edit(address)}
                      className="flex items-center gap-2 text-[9px] font-semibold tracking-[0.14em] text-[#655e56] transition hover:text-[#a37547]"
                    >
                      <Pencil size={13} />
                      EDIT
                    </button>

                    <button
                      type="button"
                      onClick={() => remove(address._id)}
                      disabled={actionId === address._id}
                      className="flex items-center gap-2 text-[9px] font-semibold tracking-[0.14em] text-[#655e56] transition hover:text-red-600 disabled:opacity-50"
                    >
                      {actionId === address._id ? (
                        <LoaderCircle size={13} className="animate-spin" />
                      ) : (
                        <Trash2 size={13} />
                      )}
                      DELETE
                    </button>

                    {!address.isDefault && (
                      <button
                        type="button"
                        onClick={() => makeDefault(address._id)}
                        disabled={actionId === address._id}
                        className="ml-auto flex items-center gap-2 text-[9px] font-semibold tracking-[0.12em] text-[#a37547] transition hover:text-[#191816] disabled:opacity-50"
                      >
                        <Check size={13} />
                        MAKE DEFAULT
                      </button>
                    )}

                    {address.isDefault && (
                      <span className="ml-auto flex items-center gap-1.5 text-[9px] font-semibold tracking-wider text-[#a37547]">
                        <ShieldCheck size={13} />
                        PREFERRED ADDRESS
                      </span>
                    )}
                  </div>
                </article>
              ))}

            </div>

            {/* ADD ANOTHER ADDRESS */}
            {!showForm && (
              <section className="mt-8 flex flex-col items-center justify-center rounded-sm border border-dashed border-[#d8cfc3] bg-white px-5 py-10 text-center transition hover:border-[#a37547]">

                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f7f5f1] text-[#a37547]">
                  <PlusCircle size={25} />
                </div>

                <h3 className="mt-5 font-serif text-2xl text-[#191816]">
                  Need Another Delivery Address?
                </h3>

                <p className="mt-2 max-w-md text-xs leading-6 text-[#817b73]">
                  Add another location for your home, office or anywhere you
                  would like your MAISON orders delivered.
                </p>

                <div className="mt-6">
                  <AddAddressButton label="ADD ANOTHER ADDRESS" />
                </div>
              </section>
            )}
          </>

        ) : (

          /* EMPTY STATE */
          <section className="rounded-sm border border-dashed border-[#d8cfc3] bg-white px-5 py-16 text-center sm:py-20">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f7f5f1] text-[#a37547]">
              <MapPinned size={28} />
            </div>

            <p className="mt-6 text-[9px] font-semibold tracking-[0.25em] text-[#a37547]">
              YOUR DELIVERY LOCATIONS
            </p>

            <h2 className="mt-3 font-serif text-3xl text-[#191816]">
              No Saved Addresses
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-xs leading-6 text-[#817b73]">
              You haven't added a delivery address yet. Save your first
              address for a smoother and faster checkout experience.
            </p>

            {!showForm && (
              <div className="mt-7">
                <AddAddressButton label="ADD YOUR FIRST ADDRESS" />
              </div>
            )}
          </section>
        )}

        {/* SECURITY NOTE */}
        {addresses.length > 0 && (
          <div className="mt-9 flex items-start gap-4 rounded-sm border border-[#e9e4dc] bg-white p-5 sm:items-center sm:p-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#f7f5f1] text-[#a37547]">
              <ShieldCheck size={21} />
            </div>

            <div>
              <p className="text-xs font-semibold tracking-wide text-[#29231f]">
                Your information is protected
              </p>

              <p className="mt-1 text-[11px] leading-5 text-[#817b73]">
                Your saved addresses are securely associated with your
                account. You can edit, delete or change your preferred
                delivery address anytime.
              </p>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}

export default Addresses;
