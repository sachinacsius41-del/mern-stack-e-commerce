
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Image,
  Plus,
  Trash2,
  RefreshCw,
  Eye,
  EyeOff,
  Layers3,
  ImagePlus,
  Pencil,
  X,
  Search,
  Check,
  AlertCircle,
  Layout,
  UploadCloud,
  Link2,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

import bannerService from '../../services/bannerService';
import api from '../../store/api/apiSlice';

const bannerPositions = [
  { value: 'all', label: 'All Pages' },
  { value: 'home', label: 'Home Page' },
  { value: 'shop', label: 'Shop Page' },
  { value: 'about', label: 'About Page' },
  { value: 'category', label: 'Category Page' },
  { value: 'product', label: 'Product Page' },
  { value: 'cart', label: 'Cart Page' },
  { value: 'checkout', label: 'Checkout Page' },
  { value: 'account', label: 'Account Page' },
  { value: 'contact', label: 'Contact Page' },
  { value: 'orders', label: 'Orders Page' },
  { value: 'wishlist', label: 'Wishlist Page' },
  { value: 'addresses', label: 'Addresses Page' },
  { value: 'profile', label: 'Profile Page' },
  { value: 'reviews', label: 'Reviews Page' },
  { value: 'order-success', label: 'Order Success Page' },
];

const positionLabels = Object.fromEntries(
  bannerPositions.map((position) => [
    position.value,
    position.label,
  ]),
);

const initialForm = {
  title: '',
  subtitle: '',
  imageUrl: '',
  position: 'home',
  isActive: true,
};

const getBannerImage = (item) => {
  if (typeof item?.image === 'string') return item.image;

  if (typeof item?.image === 'object' && item.image !== null) {
    return item.image.url || '';
  }

  return item?.imageUrl || '';
};

const getBannersFromResponse = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.banners)) return response.banners;
  if (Array.isArray(response?.data?.banners)) return response.data.banners;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.items)) return response.items;

  return [];
};

export default function Banners() {
  const fileInputRef = useRef(null);

  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const load = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);

    try {
      const response = await bannerService.getBanners();
      setItems(getBannersFromResponse(response));
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not load banners',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);

    setForm({
      title: item.title || '',
      subtitle: item.subtitle || '',
      imageUrl: getBannerImage(item),
      position: item.position || 'home',
      isActive: item.isActive ?? true,
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving || uploading) return;

    setModalOpen(false);
    setEditingId(null);
    setForm({ ...initialForm });
  };

  // Upload selected image to Cloudinary through the existing backend.
  const handleGalleryUpload = async (event) => {
    const file = event.target.files?.[0];

    // Allow selecting the same image again later.
    event.target.value = '';

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('images', file);

    setUploading(true);

    try {
      const response = await api.post(
        '/uploads/images',
        formData,
      );

      const imageUrl = response.data?.images?.[0]?.url;

      if (!imageUrl) {
        throw new Error('Uploaded image URL was not returned.');
      }

      updateField('imageUrl', imageUrl);
      toast.success('Image uploaded successfully.');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          'Image upload failed.',
      );
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();

    const title = form.title.trim();
    const imageUrl = form.imageUrl.trim();

    if (!title || !imageUrl) {
      toast.error('Please enter a title and select an image.');
      return;
    }

    if (!bannerPositions.some((item) => item.value === form.position)) {
      toast.error('Please select a valid banner position.');
      return;
    }

    const payload = {
      title,
      subtitle: form.subtitle.trim(),
      image: imageUrl,
      position: form.position,
      isActive: form.isActive,
    };

    setSaving(true);

    try {
      if (editingId) {
        await bannerService.updateBanner(editingId, payload);
        toast.success('Banner updated successfully.');
      } else {
        await bannerService.createBanner(payload);
        toast.success('Banner created successfully.');
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...initialForm });

      await load(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          (editingId
            ? 'Could not update banner.'
            : 'Could not create banner.'),
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this banner? This action cannot be undone.',
    );

    if (!confirmed) return;

    setDeletingId(id);

    try {
      await bannerService.deleteBanner(id);

      setItems((current) =>
        current.filter((item) => item._id !== id),
      );

      toast.success('Banner deleted successfully.');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Delete failed.',
      );
    } finally {
      setDeletingId(null);
    }
  };

  const activeCount = items.filter((item) => item.isActive).length;
  const inactiveCount = items.length - activeCount;

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const searchText = `
        ${item.title || ''}
        ${item.subtitle || ''}
        ${positionLabels[item.position] || ''}
      `.toLowerCase();

      const matchesSearch = searchText.includes(
        search.toLowerCase().trim(),
      );

      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && item.isActive) ||
        (filter === 'inactive' && !item.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  const inputClass =
    'mt-1 w-full rounded-lg border border-[#e9e4dc] bg-[#fdfcfb] px-3 py-2 text-sm text-[#29231f] outline-none transition placeholder:text-[#aaa39a] focus:border-[#a37547] focus:ring-2 focus:ring-[#a37547]/10';

  return (
    <div className="min-h-screen space-y-5 bg-[#f7f6f3] p-4 sm:p-6 lg:p-8">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a37547]">
            Storefront Management
          </p>

          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#29231f] sm:text-4xl">
            Promotional Banners
          </h1>

          <p className="mt-2 text-sm text-[#858078]">
            Manage page-wise promotional banners and visibility.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => load()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#e5ded3] bg-white px-4 py-3 text-sm font-medium text-[#51483f] shadow-sm transition hover:border-[#a37547] hover:text-[#a37547] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29231f] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#a37547]"
          >
            <Plus size={17} />
            Add Banner
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: 'Total Banners',
            value: items.length,
            icon: Layers3,
            detail: 'All page banners',
          },
          {
            label: 'Active Banners',
            value: activeCount,
            icon: Eye,
            detail: 'Visible on storefront',
          },
          {
            label: 'Inactive Banners',
            value: inactiveCount,
            icon: EyeOff,
            detail: 'Hidden from storefront',
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_14px_rgba(41,35,31,0.035)] transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#858078]">
                    {stat.label}
                  </p>

                  <h3 className="mt-2 text-3xl font-semibold text-[#29231f]">
                    {stat.value}
                  </h3>
                </div>

                <div className="rounded-xl bg-[#f5eee6] p-3 text-[#a37547]">
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-3 text-xs text-[#a09a91]">
                {stat.detail}
              </p>
            </div>
          );
        })}
      </div>

      {/* Banner Collection */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a37547]">
              Your Collection
            </p>

            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#29231f]">
              All Banners
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#aaa39a]"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search banners or pages..."
                className="w-full rounded-lg border border-[#e9e4dc] bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-[#a37547] sm:w-60"
              />
            </div>

            <div className="flex rounded-lg border border-[#e9e4dc] bg-white p-1">
              {[
                { label: 'All', value: 'all' },
                { label: 'Active', value: 'active' },
                { label: 'Inactive', value: 'inactive' },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  className={`rounded-md px-3 py-2 text-xs font-semibold transition ${
                    filter === option.value
                      ? 'bg-[#29231f] text-white'
                      : 'text-[#777067] hover:bg-[#f7f6f3]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-xl border border-[#eae5dc] bg-white py-16">
            <RefreshCw
              size={20}
              className="animate-spin text-[#a37547]"
            />
            <span className="ml-3 text-sm text-[#858078]">
              Loading banners...
            </span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#dcd4c8] bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f5eee6] text-[#a37547]">
              <Image size={25} />
            </div>

            <h3 className="mt-4 font-serif text-xl font-semibold text-[#29231f]">
              {items.length === 0
                ? 'No banners yet'
                : 'No matching banners'}
            </h3>

            <p className="mt-2 text-sm text-[#858078]">
              {items.length === 0
                ? 'Create your first page banner.'
                : 'Try changing your search or filter.'}
            </p>

            {items.length === 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#29231f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#a37547]"
              >
                <Plus size={16} />
                Create Banner
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="text-xs text-[#858078]">
              Showing {filteredItems.length} of {items.length} banners
            </p>

            {/* Four columns on large desktop */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {filteredItems.map((item) => {
                const imageUrl = getBannerImage(item);

                return (
                  <article
                    key={item._id}
                    className="group overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_14px_rgba(41,35,31,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative h-44 overflow-hidden bg-[#f2eee8]">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={item.title || 'Promotional banner'}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          onError={(event) => {
                            event.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#a37547]">
                          <Image size={36} />
                        </div>
                      )}

                      <span
                        className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider shadow-sm ${
                          item.isActive
                            ? 'bg-white text-emerald-700'
                            : 'bg-white text-[#858078]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            item.isActive
                              ? 'bg-emerald-500'
                              : 'bg-[#aaa39a]'
                          }`}
                        />
                        {item.isActive ? 'Active' : 'Inactive'}
                      </span>

                      <span className="absolute right-3 top-3 rounded-full bg-[#29231f]/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                        {positionLabels[item.position] || 'Home Page'}
                      </span>
                    </div>

                    <div className="space-y-3 p-4">
                      <div>
                        <h3 className="font-serif text-lg font-semibold text-[#29231f]">
                          {item.title}
                        </h3>

                        {item.subtitle && (
                          <p className="mt-1 line-clamp-2 text-xs text-[#858078]">
                            {item.subtitle}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-[#eee9e1] pt-2">
                        <span className="text-[9px] font-semibold uppercase tracking-wider text-[#aaa39a]">
                          {positionLabels[item.position] || 'Store Promotion'}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold text-[#a37547] transition hover:bg-[#f5eee6]"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => remove(item._id)}
                            disabled={deletingId === item._id}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === item._id ? (
                              <RefreshCw size={13} className="animate-spin" />
                            ) : (
                              <Trash2 size={13} />
                            )}
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Fixed Modal rendered directly inside document.body */}
      {modalOpen &&
        createPortal(
          <div className="pointer-events-none fixed inset-0 z-[9999] flex items-center justify-center bg-[#191816]/55 p-3 backdrop-blur-sm sm:p-5">
            <div className="pointer-events-auto flex w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#eae5dc] bg-white shadow-2xl">
              {/* Modal Header */}
              <div className="flex shrink-0 items-center justify-between border-b border-[#eee9e1] px-4 py-3 sm:px-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-[#f5eee6] p-2 text-[#a37547]">
                    {editingId ? (
                      <Pencil size={18} />
                    ) : (
                      <ImagePlus size={19} />
                    )}
                  </div>

                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#29231f]">
                      {editingId ? 'Edit Banner' : 'Create New Banner'}
                    </h2>

                    <p className="mt-0.5 text-[11px] text-[#969087]">
                      {editingId
                        ? 'Update your promotional banner details.'
                        : 'Add a banner to a storefront page.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving || uploading}
                  className="rounded-lg p-2 text-[#858078] transition hover:bg-[#f7f6f3] hover:text-[#29231f] disabled:opacity-50"
                  aria-label="Close modal"
                >
                  <X size={19} />
                </button>
              </div>

              {/* No internal scrolling */}
              <form
                onSubmit={submit}
                className="p-4 sm:p-5"
              >
                <div className="grid gap-3 sm:grid-cols-2">

                  {/* Title */}
                  <label className="text-xs font-semibold text-[#51483f]">
                    Banner Title <span className="text-red-500">*</span>

                    <input
                      required
                      maxLength={100}
                      value={form.title}
                      onChange={(event) =>
                        updateField('title', event.target.value)
                      }
                      placeholder="Enter banner title"
                      className={inputClass}
                    />
                  </label>

                  {/* Subtitle */}
                  <label className="text-xs font-semibold text-[#51483f]">
                    Subtitle

                    <input
                      maxLength={200}
                      value={form.subtitle}
                      onChange={(event) =>
                        updateField('subtitle', event.target.value)
                      }
                      placeholder="Enter short description"
                      className={inputClass}
                    />
                  </label>

                  {/* Position */}
                  <label className="text-xs font-semibold text-[#51483f] sm:col-span-2">
                    <span className="flex items-center gap-2">
                      <Layout size={14} className="text-[#a37547]" />
                      Banner Position
                      <span className="text-red-500">*</span>
                    </span>

                    <select
                      required
                      value={form.position}
                      onChange={(event) =>
                        updateField('position', event.target.value)
                      }
                      className={inputClass}
                    >
                      {bannerPositions.map((position) => (
                        <option
                          key={position.value}
                          value={position.value}
                        >
                          {position.label}
                        </option>
                      ))}
                    </select>

                    {form.position === 'all' && (
                      <span className="mt-1 block text-[10px] font-medium text-[#a37547]">
                        This banner will be displayed across all storefront pages.
                      </span>
                    )}
                  </label>

                  {/* Gallery Upload */}
                  <div className="sm:col-span-2">
                    <p className="mb-2 text-xs font-semibold text-[#51483f]">
                      Banner Image
                      <span className="ml-1 text-red-500">*</span>
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={uploading || saving}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#e5ded3] bg-[#fdfcfb] px-3 py-3 text-xs font-semibold text-[#51483f] transition hover:border-[#a37547] hover:bg-[#f5eee6] hover:text-[#a37547] disabled:opacity-50"
                      >
                        {uploading ? (
                          <RefreshCw size={15} className="animate-spin" />
                        ) : (
                          <UploadCloud size={16} />
                        )}

                        {uploading ? 'Uploading...' : 'Choose from Gallery'}
                      </button>

                      <button
                        type="button"
                        disabled={uploading || saving}
                        onClick={() => {
                          updateField('imageUrl', '');
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#e5ded3] bg-[#fdfcfb] px-3 py-3 text-xs font-semibold text-[#51483f] transition hover:border-[#a37547] hover:bg-[#f5eee6] hover:text-[#a37547] disabled:opacity-50"
                      >
                        <Link2 size={15} />
                        Use Image URL
                      </button>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleGalleryUpload}
                    />

                    <p className="mt-1.5 text-[10px] text-[#969087]">
                      Select an image from your computer. Maximum size: 5 MB.
                    </p>
                  </div>

                  {/* URL input */}
                  <label className="text-xs font-semibold text-[#51483f] sm:col-span-2">
                    Image URL

                    <input
                      required
                      type="url"
                      value={form.imageUrl}
                      onChange={(event) =>
                        updateField('imageUrl', event.target.value)
                      }
                      placeholder="https://example.com/banner.jpg"
                      className={inputClass}
                    />
                  </label>

                  {/* Image Preview */}
                  {form.imageUrl && (
                    <div className="sm:col-span-2">
                      <div className="mb-1.5 flex items-center justify-between">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#858078]">
                          Image Preview
                        </p>

                        <button
                          type="button"
                          onClick={() => updateField('imageUrl', '')}
                          className="text-[10px] font-semibold text-red-500 hover:text-red-700"
                        >
                          Remove Image
                        </button>
                      </div>

                      <div className="relative h-24 overflow-hidden rounded-lg border border-[#e9e4dc] bg-[#f7f6f3]">
                        <img
                          src={form.imageUrl}
                          alt="Banner preview"
                          className="h-full w-full object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Visibility */}
                  <div className="flex items-center justify-between rounded-lg border border-[#e9e4dc] bg-[#fdfcfb] px-3.5 py-2.5 sm:col-span-2">
                    <div>
                      <p className="text-xs font-semibold text-[#51483f]">
                        Banner Visibility
                      </p>

                      <p className="mt-0.5 text-[10px] text-[#969087]">
                        {form.isActive
                          ? 'Banner is visible on storefront'
                          : 'Banner is hidden from storefront'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateField('isActive', !form.isActive)
                      }
                      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                        form.isActive
                          ? 'bg-[#a37547]'
                          : 'bg-[#d6d1c9]'
                      }`}
                      aria-label="Toggle banner visibility"
                      aria-pressed={form.isActive}
                    >
                      <span
                        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
                          form.isActive ? 'left-6' : 'left-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-3 flex flex-col-reverse gap-2 border-t border-[#eee9e1] pt-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[10px] text-[#969087]">
                    <AlertCircle
                      size={12}
                      className="mr-1 inline text-[#a37547]"
                    />
                    Fields marked * are required.
                  </p>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={saving || uploading}
                      className="rounded-lg border border-[#e5ded3] bg-white px-4 py-2.5 text-xs font-semibold text-[#51483f] transition hover:bg-[#f7f6f3] disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving || uploading}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#29231f] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#a37547] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving || uploading ? (
                        <RefreshCw size={14} className="animate-spin" />
                      ) : editingId ? (
                        <Check size={14} />
                      ) : (
                        <Plus size={15} />
                      )}

                      {uploading
                        ? 'Uploading...'
                        : saving
                          ? 'Saving...'
                          : editingId
                            ? 'Save Changes'
                            : 'Create Banner'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
