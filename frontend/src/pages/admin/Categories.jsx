
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Image as ImageIcon,
  Package,
  RefreshCw,
  X,
  Upload,
  FolderOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../store/api/apiSlice';

const getCategoriesFromResponse = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.categories)) return data.categories;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.categories)) return data.data.categories;

  return [];
};

const getUploadedImage = (response) => {
  const data = response?.data ?? response;
  return data?.images?.[0] || data?.data?.images?.[0] || null;
};

const getImageUrl = (image) => {
  if (!image) return '';
  return typeof image === 'string' ? image : image.url || '';
};

const uploadCategoryImage = async (file) => {
  const formData = new FormData();
  formData.append('images', file);

  const response = await api.post('/uploads/images', formData);
  const uploaded = getUploadedImage(response);

  if (!uploaded?.url) {
    throw new Error('Image upload failed. Please try again.');
  }

  return uploaded;
};

const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;

  try {
    await api.delete('/uploads/images', {
      data: { publicId },
    });
  } catch (error) {
    console.error('Cloudinary image cleanup failed:', error);
  }
};

export default function Categories() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    imageUrl: '',
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const loadCategories = useCallback(async () => {
    setLoading(true);

    try {
      const response = await api.get('/categories');
      setCategories(getCategoriesFromResponse(response));
    } catch (error) {
      toast.error(
        error?.response?.data?.message || 'Unable to load categories.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(form.imageUrl.trim());
      return undefined;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile, form.imageUrl]);

  const resetForm = () => {
    setForm({
      name: '',
      description: '',
      imageUrl: '',
    });
    setImageFile(null);
    setImagePreview('');
    setShowForm(false);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5 MB.');
      return;
    }

    setImageFile(file);
    setForm((prev) => ({ ...prev, imageUrl: '' }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error('Please enter category name.');
      return;
    }

    if (!imageFile && form.imageUrl.trim()) {
      try {
        new URL(form.imageUrl.trim());
      } catch {
        toast.error('Please enter a valid image URL.');
        return;
      }
    }

    setSaving(true);
    let uploadedImage = null;

    try {
      if (imageFile) {
        uploadedImage = await uploadCategoryImage(imageFile);
      }

      await api.post('/categories', {
        name: form.name.trim(),
        description: form.description.trim(),
        image: uploadedImage?.url || form.imageUrl.trim(),
        imagePublicId: uploadedImage?.publicId || '',
      });

      toast.success('Category created successfully.');
      resetForm();
      await loadCategories();
    } catch (error) {
      if (uploadedImage?.publicId) {
        await deleteCloudinaryImage(uploadedImage.publicId);
      }

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          'Unable to create category.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    setDeletingId(category._id);

    try {
      await api.delete(`/categories/${category._id}`);
      toast.success('Category deleted successfully.');
      await loadCategories();
    } catch (error) {
      toast.error(
        error?.response?.data?.message || 'Unable to delete category.'
      );
    } finally {
      setDeletingId('');
    }
  };

  const filteredCategories = categories.filter((category) => {
    const value = search.trim().toLowerCase();

    return (
      category.name?.toLowerCase().includes(value) ||
      category.description?.toLowerCase().includes(value)
    );
  });

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f5f1] p-4 text-[#191816] sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#a37547]">
            Catalogue management
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold">
            Categories
          </h1>
          <p className="mt-1 text-sm text-[#77716a]">
            Manage categories, images and products.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadCategories}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-[#e9e4dc] bg-white px-4 py-3 text-sm font-medium transition hover:border-[#a37547] disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setShowForm((value) => !value)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#191816] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#a37547] hover:!text-white"
          >
            {showForm ? <X size={17} /> : <Plus size={17} />}
            {showForm ? 'Close' : 'Add Category'}
          </button>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#e9e4dc] bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="mb-5">
            <h2 className="font-serif text-xl font-semibold">
              Create Category
            </h2>
            <p className="mt-1 text-sm text-[#77716a]">
              Add category details and its storefront image.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Category Name *
              </label>
              <input
                value={form.name}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, name: event.target.value }))
                }
                placeholder="e.g. Men's Clothing"
                required
                className="w-full rounded-lg border border-[#e9e4dc] px-4 py-3 text-sm outline-none transition focus:border-[#a37547]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Description
              </label>
              <input
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
                placeholder="Short category description"
                className="w-full rounded-lg border border-[#e9e4dc] px-4 py-3 text-sm outline-none transition focus:border-[#a37547]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Upload Category Image
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-[#cfc5b8] bg-[#faf9f6] p-4 transition hover:border-[#a37547]">
                <Upload size={20} className="text-[#a37547]" />
                <span className="text-sm text-[#77716a]">
                  Choose image (max 5 MB)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>

              <div className="my-3 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#e9e4dc]" />
                <span className="text-xs text-[#999187]">OR</span>
                <div className="h-px flex-1 bg-[#e9e4dc]" />
              </div>

              <label className="mb-2 block text-sm font-medium">
                Paste Image URL
              </label>
              <input
                type="url"
                value={form.imageUrl}
                onChange={(event) => {
                  setForm((prev) => ({
                    ...prev,
                    imageUrl: event.target.value,
                  }));
                  setImageFile(null);
                }}
                placeholder="https://example.com/image.jpg"
                className="w-full rounded-lg border border-[#e9e4dc] px-4 py-3 text-sm outline-none focus:border-[#a37547]"
              />

              {imagePreview && (
                <div className="relative mt-3 h-36 w-full max-w-xs overflow-hidden rounded-lg border border-[#e9e4dc] bg-[#f7f5f1]">
                  <img
                    src={imagePreview}
                    alt="Category preview"
                    className="h-full w-full object-cover"
                    onError={() => toast.error('Unable to load image preview.')}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setForm((prev) => ({ ...prev, imageUrl: '' }));
                    }}
                    className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-600 shadow"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-[#e9e4dc] px-5 py-2.5 text-sm font-medium hover:bg-[#f7f5f1]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#191816] px-6 py-2.5 text-sm font-semibold !text-white transition hover:bg-[#a37547] hover:!text-white disabled:opacity-50"
            >
              {saving ? 'Creating...' : 'Create Category'}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e9e4dc] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#77716a]">Total Categories</p>
            <FolderOpen className="text-[#a37547]" size={20} />
          </div>
          <p className="mt-3 text-3xl font-semibold tabular-nums">
            {categories.length}
          </p>
        </div>

        <div className="rounded-xl border border-[#e9e4dc] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#77716a]">Active Products</p>
            <Package className="text-[#a37547]" size={20} />
          </div>
          <p className="mt-3 text-3xl font-semibold tabular-nums">
            {categories.reduce(
              (total, category) =>
                total + Number(category.productCount || 0),
              0
            )}
          </p>
        </div>

        <div className="rounded-xl border border-[#e9e4dc] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#77716a]">Showing Results</p>
            <ImageIcon className="text-[#a37547]" size={20} />
          </div>
          <p className="mt-3 text-3xl font-semibold tabular-nums">
            {filteredCategories.length}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e9e4dc] bg-white p-4 shadow-sm sm:p-5">
        <div className="relative max-w-md">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999187]"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search categories..."
            className="w-full rounded-lg border border-[#e9e4dc] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#a37547]"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#e9e4dc] bg-white p-12 text-center text-sm text-[#77716a]">
          Loading categories...
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="rounded-2xl border border-[#e9e4dc] bg-white p-12 text-center">
          <FolderOpen className="mx-auto text-[#a37547]" size={35} />
          <h3 className="mt-4 font-serif text-xl font-semibold">
            No categories found
          </h3>
          <p className="mt-1 text-sm text-[#77716a]">
            Add a category or change your search.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {filteredCategories.map((category) => {
            const imageUrl = getImageUrl(category.image);

            return (
              <div
                key={category._id}
                className="overflow-hidden rounded-2xl border border-[#e9e4dc] bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-48 bg-[#f1eee8]">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={category.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#a37547]">
                      <ImageIcon size={42} strokeWidth={1.2} />
                    </div>
                  )}

                  <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#51483f] shadow-sm">
                    {category.isActive === false ? 'Inactive' : 'Active'}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-serif text-xl font-semibold">
                        {category.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 min-h-10 text-sm text-[#77716a]">
                        {category.description || 'No description added.'}
                      </p>
                    </div>
                    <div className="shrink-0 rounded-lg bg-[#f7f5f1] p-2.5 text-[#a37547]">
                      <Package size={19} />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#eee9e1] pt-4">
                    <span className="text-sm font-medium text-[#51483f]">
                      <strong className="text-[#191816]">
                        {Number(category.productCount || 0)}
                      </strong>{' '}
                      products
                    </span>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        title="Edit category"
                        onClick={() =>
                          navigate(`/admin/categories/edit/${category._id}`)
                        }
                        className="rounded-lg border border-[#e9e4dc] p-2.5 text-[#51483f] transition hover:border-[#a37547] hover:bg-[#f7f5f1] hover:text-[#a37547]"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        title="Delete category"
                        disabled={deletingId === category._id}
                        onClick={() => handleDelete(category)}
                        className="rounded-lg border border-[#f0dddd] p-2.5 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
