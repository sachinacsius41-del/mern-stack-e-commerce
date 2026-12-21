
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
  { name: 'fullName', label: 'Full name', required: true },
  { name: 'phone', label: 'Mobile number', required: true },
  { name: 'addressLine1', label: 'House / Flat / Street', required: true },
  { name: 'addressLine2', label: 'Area / Locality' },
  { name: 'landmark', label: 'Landmark' },
  { name: 'city', label: 'City', required: true },
  { name: 'state', label: 'State', required: true },
  { name: 'postalCode', label: 'PIN code', required: true },
  { name: 'country', label: 'Country', required: true },
];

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

      const bannerList = getBannerList(response);

      const activeBanners = bannerList
        .filter(
          (item) =>
            item?.isActive !== false &&
            getBannerImage(item).trim(),
        )
        .sort(
          (a, b) =>
            Number(a.sortOrder || 0) - Number(b.sortOrder || 0),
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

    const handleFocus = () => {
      loadBanner();
    };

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
    setForm({ ...emptyForm });
    setEditingId(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
    setShowForm(false);
  };

  const submit = async (event) => {
    event.preventDefault();

    if (!/^\d{6}$/.test(form.postalCode.trim())) {
      toast.error('Enter a valid 6-digit Indian PIN code.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      toast.error('Enter a valid 10-digit mobile number.');
      return;
    }

    setSaving(true);

    try {
      const addressData = {
        ...form,
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        addressLine1: form.addressLine1.trim(),
        addressLine2: form.addressLine2.trim(),
        landmark: form.landmark.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode: form.postalCode.trim(),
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
      await dispatch(fetchAddresses());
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!window.confirm('Are you sure you want to delete this address?')) {
      return;
    }

    setActionId(id);

    try {
      await dispatch(deleteAddress(id)).unwrap();
      toast.success('Address deleted successfully.');
      await dispatch(fetchAddresses());
    } catch (error) {
      toast.error(error || 'Unable to delete address.');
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
      toast.error(error || 'Unable to update default address.');
    } finally {
      setActionId(null);
    }
  };

  const typeIcon = (type) => {
    if (type === 'home') return <Home size={17} />;
    if (type === 'work') return <BriefcaseBusiness size={17} />;
    return <MapPinned size={17} />;
  };

  const inputClass =
    'w-full border border-[#e9e4dc] bg-[#faf9f6] px-4 py-3.5 text-sm text-[#29231f] outline-none transition placeholder:text-[#aaa39a] focus:border-[#a37547] focus:bg-white';

  const buttonClass =
    'inline-flex items-center justify-center gap-2 bg-[#191816] px-6 py-3.5 text-[10px] font-semibold tracking-[0.16em] !text-white transition duration-300 hover:bg-[#a37547] hover:!text-white disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <main className="min-h-screen bg-[#f7f5f1] pb-20">

      {/* DYNAMIC ADDRESSES BANNER */}
      <div className="mx-auto w-full max-w-[1500px] px-4 pb-7 pt-7 sm:px-6 sm:pb-10 sm:pt-10 lg:px-10">
        <div className="mb-6 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#999087]">
          <span>MAISON</span>
          <span>/</span>
          <span className="text-[#8f623b]">My Addresses</span>
        </div>

        <section className="relative mx-auto min-h-[340px] w-full max-w-[1420px] overflow-hidden rounded-2xl border border-[#e8e0d5] bg-[#191816] shadow-[0_18px_50px_rgba(37,31,25,0.10)] sm:min-h-[410px] lg:min-h-[470px]">

          {banner && getBannerImage(banner) && (
            <picture className="absolute inset-0 block">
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

          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" />

          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/25 sm:inset-5" />

          <div className="relative z-10 flex min-h-[340px] flex-col justify-center px-8 py-16 text-white sm:min-h-[410px] sm:px-14 lg:min-h-[470px] lg:px-20">

            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#d0a77c]" />

              <span className="text-[9px] font-medium uppercase tracking-[0.45em] text-white/85 sm:text-[10px]">
                Your personal information
              </span>
            </div>

            <h1 className="max-w-3xl font-serif text-5xl font-light leading-[1.08] tracking-wide sm:text-6xl lg:text-8xl">
              {banner?.title?.trim() || 'My Addresses'}
            </h1>

            <div className="my-7 h-px w-16 bg-[#c49a70]" />

            <p className="max-w-xl text-sm leading-7 text-white/85 sm:text-base">
              {banner?.subtitle?.trim() ||
                'Manage your saved delivery addresses with ease. Keep your delivery details organised for a smoother shopping experience.'}
            </p>

            <div className="mt-9 flex items-center gap-3">
              <span className="h-px w-7 bg-white/60" />

              <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-white/85">
                YOUR DETAILS. YOUR MAISON.
              </span>
            </div>
          </div>
        </section>
      </div>

      <div className="mx-auto max-w-7xl px-5 pt-10 md:px-8 md:pt-14">

        {/* PAGE HEADING */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[0.35em] text-[#a37547]">
              PERSONAL INFORMATION
            </p>

            <h2 className="font-serif text-4xl font-normal text-[#191816] md:text-5xl">
              Saved Locations
            </h2>

            <p className="mt-3 text-sm text-[#817b73]">
              Manage your saved delivery addresses with ease.
            </p>

            <div className="mt-5 flex items-center gap-2 text-[10px] tracking-wider text-[#8a837a]">
              <ShieldCheck size={15} className="text-[#a37547]" />
              YOUR ADDRESS DETAILS ARE SECURE
            </div>
          </div>

          {!showForm && (
            <button
              type="button"
              onClick={openNewForm}
              className={buttonClass}
            >
              <Plus size={15} />
              ADD NEW ADDRESS
            </button>
          )}
        </div>

        {/* ADDRESS FORM */}
        {showForm && (
          <section className="mb-10 border border-[#e9e4dc] bg-white p-5 shadow-sm md:p-8">
            <div className="mb-8 flex items-center justify-between gap-4 border-b border-[#eee9e1] pb-6">
              <div>
                <p className="mb-2 text-[10px] font-semibold tracking-[0.25em] text-[#a37547]">
                  {editingId ? 'UPDATE DETAILS' : 'NEW DELIVERY LOCATION'}
                </p>

                <h2 className="font-serif text-2xl text-[#191816] md:text-3xl">
                  {editingId ? 'Edit Address' : 'Add a New Address'}
                </h2>

                <p className="mt-2 text-xs text-[#8a837a]">
                  Please provide accurate delivery information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
                className="flex h-9 w-9 items-center justify-center border border-[#e9e4dc] text-[#77716a] transition hover:border-[#a37547] hover:text-[#a37547]"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={submit}>
              <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                {fields.map((field) => (
                  <div
                    key={field.name}
                    className={
                      field.name === 'addressLine1' ||
                      field.name === 'addressLine2'
                        ? 'sm:col-span-2'
                        : ''
                    }
                  >
                    <label className="mb-2 block text-[10px] font-semibold tracking-[0.12em] text-[#655e56]">
                      {field.label.toUpperCase()}
                      {field.required && (
                        <span className="ml-1 text-[#a37547]">*</span>
                      )}
                    </label>

                    <input
                      name={field.name}
                      value={form[field.name]}
                      onChange={change}
                      required={Boolean(field.required)}
                      maxLength={field.name === 'postalCode' ? 6 : 120}
                      inputMode={
                        ['phone', 'postalCode'].includes(field.name)
                          ? 'numeric'
                          : 'text'
                      }
                      className={inputClass}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />
                  </div>
                ))}

                <div>
                  <label className="mb-2 block text-[10px] font-semibold tracking-[0.12em] text-[#655e56]">
                    ADDRESS TYPE
                  </label>

                  <select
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

                <label className="flex cursor-pointer items-center gap-3 self-center text-xs text-[#655e56]">
                  <input
                    type="checkbox"
                    name="isDefault"
                    checked={Boolean(form.isDefault)}
                    onChange={change}
                    className="h-4 w-4 accent-[#a37547]"
                  />
                  Set as default address
                </label>
              </div>

              <div className="mt-9 flex flex-wrap gap-3 border-t border-[#eee9e1] pt-6">
                <button
                  type="submit"
                  disabled={saving}
                  className={buttonClass}
                >
                  {saving ? 'SAVING...' : 'SAVE ADDRESS'}
                  {!saving && <ArrowRight size={14} />}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  className="border border-[#e9e4dc] px-7 py-3.5 text-[10px] font-semibold tracking-[0.16em] text-[#655e56] transition hover:border-[#a37547] hover:bg-[#f7f5f1]"
                >
                  CANCEL
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ADDRESS LIST HEADING */}
        <div className="mb-5 flex items-center justify-between border-b border-[#e4ded5] pb-4">
          <div>
            <h2 className="font-serif text-2xl text-[#191816]">
              Saved Addresses
            </h2>

            <p className="mt-1 text-xs text-[#8a837a]">
              {addresses.length}{' '}
              {addresses.length === 1 ? 'address' : 'addresses'} saved
            </p>
          </div>

          <MapPin size={20} className="text-[#a37547]" />
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="border border-[#e9e4dc] bg-white py-20 text-center">
            <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[#e9e4dc] border-t-[#a37547]" />

            <p className="mt-4 text-xs tracking-wider text-[#817b73]">
              LOADING YOUR ADDRESSES...
            </p>
          </div>
        ) : addresses.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2">
            {addresses.map((address) => (
              <article
                key={address._id}
                className={`group border bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg md:p-7 ${
                  address.isDefault
                    ? 'border-[#c9a984]'
                    : 'border-[#e9e4dc] hover:border-[#c9a984]'
                }`}
              >
                {/* CARD TOP */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center bg-[#f7f5f1] text-[#a37547]">
                      {typeIcon(address.addressType)}
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.16em] text-[#8a837a]">
                        ADDRESS TYPE
                      </p>

                      <p className="mt-1 text-xs font-semibold capitalize text-[#29231f]">
                        {address.addressType || 'home'}
                      </p>
                    </div>
                  </div>

                  {address.isDefault && (
                    <span className="flex items-center gap-1.5 bg-[#f4eee6] px-3 py-2 text-[9px] font-semibold tracking-wider text-[#a37547]">
                      <Check size={12} />
                      DEFAULT
                    </span>
                  )}
                </div>

                {/* CARD DETAILS */}
                <div className="mt-7">
                  <h3 className="font-serif text-xl text-[#191816]">
                    {address.fullName}
                  </h3>

                  <p className="mt-3 text-xs leading-6 text-[#817b73]">
                    {address.addressLine1}
                    {address.addressLine2 && `, ${address.addressLine2}`}
                    {address.landmark && `, Near ${address.landmark}`}
                    {`, ${address.city}, ${address.state} - ${address.postalCode}, ${address.country}`}
                  </p>

                  <p className="mt-3 text-xs font-semibold tracking-wide text-[#29231f]">
                    {address.phone}
                  </p>
                </div>

                {/* ACTIONS */}
                <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-[#eee9e1] pt-5">
                  <button
                    type="button"
                    onClick={() => edit(address)}
                    className="flex items-center gap-2 text-[10px] font-semibold tracking-wider text-[#655e56] transition hover:text-[#a37547]"
                  >
                    <Pencil size={13} />
                    EDIT
                  </button>

                  <button
                    type="button"
                    onClick={() => remove(address._id)}
                    disabled={actionId === address._id}
                    className="flex items-center gap-2 text-[10px] font-semibold tracking-wider text-[#655e56] transition hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 size={13} />
                    DELETE
                  </button>

                  {!address.isDefault && (
                    <button
                      type="button"
                      onClick={() => makeDefault(address._id)}
                      disabled={actionId === address._id}
                      className="ml-auto flex items-center gap-2 text-[10px] font-semibold tracking-wider text-[#a37547] transition hover:text-[#191816] disabled:opacity-50"
                    >
                      <MapPin size={13} />
                      MAKE DEFAULT
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-[#d8cfc3] bg-white px-5 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f7f5f1] text-[#a37547]">
              <MapPinned size={28} />
            </div>

            <h2 className="mt-6 font-serif text-2xl text-[#191816]">
              No Saved Addresses
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-[#817b73]">
              You haven't added a delivery address yet. Add your first address
              to enjoy a smoother checkout experience.
            </p>

            {!showForm && (
              <button
                type="button"
                onClick={openNewForm}
                className={`${buttonClass} mt-7`}
              >
                <Plus size={15} />
                ADD YOUR FIRST ADDRESS
              </button>
            )}
          </div>
        )}

        {/* BOTTOM NOTE */}
        {addresses.length > 0 && (
          <div className="mt-8 flex items-center gap-3 border border-[#e9e4dc] bg-white p-5">
            <ShieldCheck size={20} className="shrink-0 text-[#a37547]" />

            <p className="text-[11px] leading-5 text-[#817b73]">
              Your saved addresses are securely associated with your account.
              You can update or change your default delivery address anytime.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

export default Addresses;
