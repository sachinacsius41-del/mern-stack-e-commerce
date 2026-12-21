
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Image as ImageIcon,
  Upload,
  X,
  Save,
  RefreshCw,
  Package,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../store/api/apiSlice';

const getCategoryFromResponse = (response) => {
  const data = response?.data ?? response;

  return (
    data?.category ||
    data?.data?.category ||
    data?.data ||
    data
  );
};

const getUploadedImage = (response) => {
  const data = response?.data ?? response;

  return (
    data?.images?.[0] ||
    data?.data?.images?.[0] ||
    null
  );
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

export default function EditCategory() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [category, setCategory] = useState(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    isActive: true,
    sortOrder: 0,
    imageUrl: '',
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [removeImage, setRemoveImage] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadCategory = async () => {
      setLoading(true);

      try {
        const response = await api.get(`/categories/${id}`);
        const item = getCategoryFromResponse(response);

        if (!item?._id) {
          throw new Error('Category not found.');
        }

        if (!mounted) return;

        const currentImageUrl = getImageUrl(item.image);

        setCategory(item);
        setForm({
          name: item.name || '',
          description: item.description || '',
          isActive: item.isActive !== false,
          sortOrder: item.sortOrder ?? 0,
          imageUrl: currentImageUrl,
        });

        setImagePreview(currentImageUrl);
        setRemoveImage(false);
      } catch (error) {
        if (!mounted) return;

        toast.error(
          error?.response?.data?.message ||
            error?.message ||
            'Unable to load category.'
        );
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadCategory();

    return () => {
      mounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(form.imageUrl.trim());
      return undefined;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile, form.imageUrl]);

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
    setRemoveImage(false);
    setForm((prev) => ({ ...prev, imageUrl: '' }));
  };

  const handleUrlChange = (value) => {
    setImageFile(null);
    setRemoveImage(false);
    setForm((prev) => ({ ...prev, imageUrl: value }));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setRemoveImage(true);
    setForm((prev) => ({ ...prev, imageUrl: '' }));
    setImagePreview('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error('Category name is required.');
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

    const oldImagePublicId = category?.imagePublicId || '';
    const oldImageUrl = getImageUrl(category?.image);

    try {
      if (imageFile) {
        uploadedImage = await uploadCategoryImage(imageFile);
      }

      const newImageUrl = uploadedImage?.url
        ? uploadedImage.url
        : removeImage
          ? ''
          : form.imageUrl.trim();

      const imageWasChanged = newImageUrl !== oldImageUrl;

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        isActive: form.isActive,
        sortOrder: Number(form.sortOrder) || 0,
        image: newImageUrl,
        imagePublicId: uploadedImage?.publicId
          ? uploadedImage.publicId
          : '',
      };

      await api.patch(`/categories/${id}`, payload);

      if (oldImagePublicId && imageWasChanged) {
        await deleteCloudinaryImage(oldImagePublicId);
      }

      toast.success('Category updated successfully.');
      navigate('/admin/categories');
    } catch (error) {
      if (uploadedImage?.publicId) {
        await deleteCloudinaryImage(uploadedImage.publicId);
      }

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          'Unable to update category.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f7f5f1]">
        <div className="flex items-center gap-3 text-sm text-[#77716a]">
          <RefreshCw size={18} className="animate-spin text-[#a37547]" />
          Loading category...
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="rounded-2xl border border-[#e9e4dc] bg-white p-10 text-center">
        <h2 className="font-serif text-2xl font-semibold">
          Category not found
        </h2>
        <p className="mt-2 text-sm text-[#77716a]">
          This category may have been deleted or is unavailable.
        </p>
        <Link
          to="/admin/categories"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#191816] px-5 py-3 text-sm font-semibold !text-white hover:bg-[#a37547] hover:!text-white"
        >
          <ArrowLeft size={16} />
          Back to Categories
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f5f1] p-4 text-[#191816] sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/admin/categories"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#77716a] transition hover:text-[#a37547]"
          >
            <ArrowLeft size={16} />
            Back to Categories
          </Link>

          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#a37547]">
            Catalogue management
          </p>

          <h1 className="mt-2 font-serif text-3xl font-semibold">
            Edit Category
          </h1>

          <p className="mt-1 text-sm text-[#77716a]">
            Update category details and storefront image.
          </p>
        </div>

        <div className="rounded-xl border border-[#e9e4dc] bg-white px-5 py-3 shadow-sm">
          <div className="flex items-center gap-2 text-xs text-[#77716a]">
            <Package size={15} className="text-[#a37547]" />
            Products in category
          </div>
          <p className="mt-1 text-xl font-semibold">
            {Number(category.productCount || 0)}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#e9e4dc] bg-white shadow-sm"
      >
        <div className="border-b border-[#eee9e1] p-5 sm:p-7">
          <h2 className="font-serif text-xl font-semibold">
            Category Information
          </h2>
          <p className="mt-1 text-sm text-[#77716a]">
            The image saved here will be displayed on your customer website.
          </p>
        </div>

        <div className="grid gap-7 p-5 sm:p-7 lg:grid-cols-[1fr_0.85fr]">
          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Category Name *
              </label>
              <input
                value={form.name}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    name: event.target.value,
                  }))
                }
                required
                placeholder="Enter category name"
                className="w-full rounded-lg border border-[#e9e4dc] px-4 py-3 text-sm outline-none transition focus:border-[#a37547]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Description
              </label>
              <textarea
                rows={5}
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
                placeholder="Write a short category description..."
                className="w-full resize-y rounded-lg border border-[#e9e4dc] px-4 py-3 text-sm outline-none transition focus:border-[#a37547]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Sort Order
              </label>
              <input
                type="number"
                min="0"
                value={form.sortOrder}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    sortOrder: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-[#e9e4dc] px-4 py-3 text-sm outline-none focus:border-[#a37547]"
              />
              <p className="mt-1 text-xs text-[#999187]">
                Lower numbers appear first if your storefront sorts by order.
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#e9e4dc] p-4">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    isActive: event.target.checked,
                  }))
                }
                className="h-4 w-4 accent-[#a37547]"
              />
              <span>
                <span className="block text-sm font-medium">
                  Active Category
                </span>
                <span className="mt-0.5 block text-xs text-[#77716a]">
                  Active categories are visible to customers.
                </span>
              </span>
            </label>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Category Image
            </label>

            <div className="overflow-hidden rounded-xl border border-[#e9e4dc] bg-[#f7f5f1]">
              <div className="flex min-h-[260px] items-center justify-center">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Category preview"
                    className="h-[260px] w-full object-cover"
                    onError={() => toast.error('Unable to load image preview.')}
                  />
                ) : (
                  <div className="text-center text-[#a37547]">
                    <ImageIcon
                      size={45}
                      strokeWidth={1.2}
                      className="mx-auto"
                    />
                    <p className="mt-3 text-sm text-[#77716a]">
                      No category image selected
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-3 border-t border-[#e9e4dc] bg-white p-4">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#e9e4dc] px-4 py-3 text-sm font-medium transition hover:border-[#a37547] hover:text-[#a37547]">
                  <Upload size={16} />
                  {imagePreview ? 'Replace Image' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#e9e4dc]" />
                  <span className="text-xs text-[#999187]">OR</span>
                  <div className="h-px flex-1 bg-[#e9e4dc]" />
                </div>

                <label className="block text-sm font-medium">
                  Paste Image URL
                </label>
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(event) => handleUrlChange(event.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="w-full rounded-lg border border-[#e9e4dc] px-4 py-3 text-sm outline-none focus:border-[#a37547]"
                />

                {imagePreview && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <X size={16} />
                    Remove Image
                  </button>
                )}

                <p className="text-center text-xs text-[#999187]">
                  JPG, PNG, WEBP. Maximum upload size: 5 MB.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse justify-between gap-3 border-t border-[#eee9e1] p-5 sm:flex-row sm:items-center sm:px-7">
          <Link
            to="/admin/categories"
            className="rounded-lg border border-[#e9e4dc] px-5 py-3 text-center text-sm font-medium transition hover:bg-[#f7f5f1]"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#191816] px-6 py-3 text-sm font-semibold !text-white transition hover:bg-[#a37547] hover:!text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={17} />
            {saving ? 'Saving Changes...' : 'Update Category'}
          </button>
        </div>
      </form>
    </div>
  );
}
