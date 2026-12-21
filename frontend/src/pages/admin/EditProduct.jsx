import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowUpRight,
  ImagePlus,
  Package,
  IndianRupee,
  Boxes,
  Sparkles,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Image as ImageIcon,
  Tag,
} from 'lucide-react';

import api from '../../store/api/apiSlice';

const initial = {
  name: '',
  sku: '',
  description: '',
  price: '',
  salePrice: '',
  stock: 0,
  imageUrl: '',
  isActive: true,
  isFeatured: false,
};

const inputClass =
  'w-full rounded-xl border border-[#e9e4dc] bg-white px-4 py-3 text-sm text-[#29231f] outline-none transition placeholder:text-[#b5afa6] focus:border-[#a37547] focus:ring-4 focus:ring-[#a37547]/10';

const Field = ({ label, hint, required, children }) => (
  <label className="block min-w-0">
    <span className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[#39342f]">
      {label}
      {required && <span className="text-[#a37547]">*</span>}
    </span>
    {children}
    {hint && (
      <span className="mt-1.5 block text-xs text-[#969087]">{hint}</span>
    )}
  </label>
);

const Toggle = ({ checked, onChange, title, description, icon: Icon }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition ${
      checked
        ? 'border-[#c9aa89] bg-[#faf6f1]'
        : 'border-[#e9e4dc] bg-white hover:border-[#d4c7b7]'
    }`}
  >
    <span className="flex min-w-0 items-center gap-3">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          checked
            ? 'bg-[#a37547]/10 text-[#a37547]'
            : 'bg-[#f5f3ef] text-[#858078]'
        }`}
      >
        <Icon size={18} />
      </span>

      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[#39342f]">
          {title}
        </span>
        <span className="mt-1 block text-xs text-[#8d877e]">
          {description}
        </span>
      </span>
    </span>

    <span
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        checked ? 'bg-[#a37547]' : 'bg-[#d7d2ca]'
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
          checked ? 'left-6' : 'left-1'
        }`}
      />
    </span>
  </button>
);

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);

      try {
        const { data } = await api.get(`/products/${id}`);

        const p =
          data?.data?.product ||
          data?.data ||
          data?.product ||
          data;

        setForm({
          name: p.name || '',
          sku: p.sku || '',
          description: p.description || '',
          price: p.price ?? '',
          salePrice: p.salePrice ?? '',
          stock: p.stock ?? 0,
          imageUrl: p.images?.[0]?.url || '',
          isActive: p.isActive ?? true,
          isFeatured: p.isFeatured ?? false,
        });
      } catch (error) {
        toast.error(
          error.response?.data?.message || 'Could not load product'
        );
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  const change = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (name === 'imageUrl') setImageError(false);
  };

  const submit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.sku.trim()) {
      toast.error('Product name and SKU are required');
      return;
    }

    if (Number(form.price) < 0 || Number(form.stock) < 0) {
      toast.error('Price and stock cannot be negative');
      return;
    }

    if (
      form.salePrice !== '' &&
      Number(form.salePrice) > Number(form.price)
    ) {
      toast.error('Sale price cannot be higher than regular price');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        sku: form.sku.trim(),
        price: Number(form.price),
        salePrice:
  form.salePrice === '' ? null : Number(form.salePrice),
        stock: Number(form.stock),
        images: form.imageUrl ? [{ url: form.imageUrl }] : [],
      };

      delete payload.imageUrl;

      await api.patch(`/products/${id}`, payload);

      toast.success('Product updated successfully');
      navigate('/admin/products');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Update failed'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f7f6f3]">
        <div className="text-center">
          <RefreshCw
            size={30}
            className="mx-auto animate-spin text-[#a37547]"
          />
          <p className="mt-4 text-sm text-[#858078]">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#f7f6f3] px-5 text-center">
        <Package size={40} className="text-[#a37547]" />
        <h2 className="mt-4 font-serif text-2xl text-[#29231f]">
          Product not found
        </h2>
        <p className="mt-2 text-sm text-[#858078]">
          The product could not be loaded.
        </p>
        <Link
          to="/admin/products"
          className="mt-5 rounded-xl bg-[#29231f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#a37547]"
        >
          Back to products
        </Link>
      </div>
    );
  }

  const discount =
    form.price &&
    form.salePrice !== '' &&
    Number(form.salePrice) < Number(form.price)
      ? Math.round(
          ((Number(form.price) - Number(form.salePrice)) /
            Number(form.price)) *
            100
        )
      : 0;

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f6f3] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <Link
            to="/admin/products"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#89837a] transition hover:text-[#a37547]"
          >
            <ArrowLeft size={16} />
            Back to products
          </Link>

          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#a37547]">
            Catalogue management
          </p>

          <h1 className="mt-2 font-serif text-3xl text-[#29231f] sm:text-4xl">
            Edit Product
          </h1>

          <p className="mt-2 text-sm text-[#858078]">
            Update product details in your MAISON collection.
          </p>
        </div>

        <div
          style={{
            color: '#ffffff',
            backgroundColor: '#29231f',
            borderColor: '#29231f',
          }}
          className="flex items-center gap-2 rounded-xl border px-5 py-3 text-xs font-semibold shadow-md shadow-[#29231f]/15 transition hover:!bg-[#a37547] hover:!border-[#a37547]"
        >
          <Sparkles size={16} style={{ color: '#ffffff' }} />
          <span style={{ color: '#ffffff' }}>Premium Catalogue</span>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_340px]">
          {/* Main form */}
          <div className="space-y-6">
            {/* Product information */}
            <section className="overflow-hidden rounded-2xl border border-[#eae5dc] bg-white shadow-[0_4px_24px_rgba(41,35,31,0.035)]">
              <div className="flex items-center gap-3 border-b border-[#eeeae3] px-5 py-5 sm:px-7">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7f1e9] text-[#a37547]">
                  <Package size={19} />
                </span>

                <div>
                  <h2 className="font-serif text-xl text-[#29231f]">
                    Product Information
                  </h2>
                  <p className="mt-0.5 text-xs text-[#918b82]">
                    Update your product details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
                <div className="sm:col-span-2">
                  <Field label="Product name" required>
                    <input
                      name="name"
                      value={form.name}
                      onChange={change}
                      required
                      maxLength={150}
                      placeholder="Product name"
                      className={inputClass}
                    />
                  </Field>
                </div>

                <Field label="SKU" required>
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={change}
                    required
                    placeholder="Product SKU"
                    className={inputClass}
                  />
                </Field>

                <Field label="Product ID">
                  <input
                    value={id}
                    readOnly
                    className={`${inputClass} cursor-not-allowed bg-[#f8f7f4] text-[#999187]`}
                  />
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Product description">
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={change}
                      rows={5}
                      maxLength={3000}
                      placeholder="Write a detailed product description..."
                      className={`${inputClass} resize-y`}
                    />
                    <span className="mt-1 block text-right text-xs text-[#aaa49b]">
                      {form.description.length}/3000
                    </span>
                  </Field>
                </div>
              </div>
            </section>

            {/* Pricing and inventory */}
            <section className="overflow-hidden rounded-2xl border border-[#eae5dc] bg-white shadow-[0_4px_24px_rgba(41,35,31,0.035)]">
              <div className="flex items-center gap-3 border-b border-[#eeeae3] px-5 py-5 sm:px-7">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7f1e9] text-[#a37547]">
                  <IndianRupee size={19} />
                </span>

                <div>
                  <h2 className="font-serif text-xl text-[#29231f]">
                    Pricing & Inventory
                  </h2>
                  <p className="mt-0.5 text-xs text-[#918b82]">
                    Manage pricing and available stock
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
                <Field label="Regular price (₹)" required>
                  <div className="relative">
                    <IndianRupee
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a39c92]"
                    />
                    <input
                      name="price"
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={form.price}
                      onChange={change}
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </Field>

                <Field
                  label="Sale price (₹)"
                  hint="Optional discounted selling price"
                >
                  <div className="relative">
                    <IndianRupee
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a39c92]"
                    />
                    <input
                      name="salePrice"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.salePrice}
                      onChange={change}
                      placeholder="Optional"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </Field>

                {discount > 0 && (
                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between rounded-xl border border-[#e6eddf] bg-[#f5f8f1] px-4 py-3">
                      <span className="text-sm text-[#68745c]">
                        Customer discount
                      </span>
                      <span className="text-sm font-bold text-[#62764f]">
                        {discount}% OFF
                      </span>
                    </div>
                  </div>
                )}

                <Field
                  label="Stock quantity"
                  required
                  hint="Number of units currently available"
                >
                  <div className="relative">
                    <Boxes
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a39c92]"
                    />
                    <input
                      name="stock"
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={form.stock}
                      onChange={change}
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </Field>

                <div className="flex items-end">
                  <div className="w-full rounded-xl bg-[#f8f6f2] px-4 py-3">
                    <p className="text-xs text-[#89837a]">
                      Inventory value
                    </p>
                    <p className="mt-1 text-lg font-semibold text-[#29231f]">
                      ₹
                      {(
                        Number(form.price || 0) *
                        Number(form.stock || 0)
                      ).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Product image */}
            <section className="overflow-hidden rounded-2xl border border-[#eae5dc] bg-white shadow-[0_4px_24px_rgba(41,35,31,0.035)]">
              <div className="flex items-center gap-3 border-b border-[#eeeae3] px-5 py-5 sm:px-7">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7f1e9] text-[#a37547]">
                  <ImageIcon size={19} />
                </span>

                <div>
                  <h2 className="font-serif text-xl text-[#29231f]">
                    Product Image
                  </h2>
                  <p className="mt-0.5 text-xs text-[#918b82]">
                    Update your product image
                  </p>
                </div>
              </div>

              <div className="grid gap-5 p-5 sm:grid-cols-[1fr_180px] sm:p-7">
                <Field
                  label="Image URL"
                  hint="Paste a publicly accessible image URL."
                >
                  <input
                    name="imageUrl"
                    type="url"
                    value={form.imageUrl}
                    onChange={change}
                    placeholder="https://example.com/product-image.jpg"
                    className={inputClass}
                  />
                </Field>

                <div className="flex min-h-[130px] items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#ded8ce] bg-[#f8f7f4]">
                  {form.imageUrl && !imageError ? (
                    <img
                      src={form.imageUrl}
                      alt="Product preview"
                      onError={() => setImageError(true)}
                      className="h-full max-h-[160px] w-full object-contain p-2"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 p-4 text-center">
                      <ImagePlus size={27} className="text-[#b0a99f]" />
                      <span className="text-xs text-[#969087]">
                        {imageError ? 'Image unavailable' : 'Image preview'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Visibility */}
            <section className="rounded-2xl border border-[#eae5dc] bg-white p-5 shadow-[0_4px_24px_rgba(41,35,31,0.035)]">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7f1e9] text-[#a37547]">
                  <Eye size={19} />
                </span>

                <div>
                  <h2 className="font-serif text-xl text-[#29231f]">
                    Visibility
                  </h2>
                  <p className="text-xs text-[#918b82]">
                    Control product status
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <Toggle
                  checked={form.isActive}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      isActive: value,
                    }))
                  }
                  title="Active product"
                  description="Make this product visible in your store."
                  icon={form.isActive ? Eye : EyeOff}
                />

                <Toggle
                  checked={form.isFeatured}
                  onChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      isFeatured: value,
                    }))
                  }
                  title="Featured product"
                  description="Highlight this product in featured collections."
                  icon={Sparkles}
                />
              </div>
            </section>

            {/* Summary */}
            <section className="overflow-hidden rounded-2xl border border-[#eae5dc] bg-white shadow-[0_4px_24px_rgba(41,35,31,0.035)]">
              <div className="border-b border-[#eeeae3] px-5 py-4">
                <h2 className="font-serif text-xl text-[#29231f]">
                  Product Summary
                </h2>
              </div>

              <div className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-sm text-[#89837a]">Product</span>
                  <span className="max-w-[170px] text-right text-sm font-semibold text-[#39342f]">
                    {form.name || 'Not specified'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[#89837a]">SKU</span>
                  <span className="text-sm font-medium text-[#39342f]">
                    {form.sku || '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[#89837a]">
                    Regular price
                  </span>
                  <span className="text-sm font-semibold text-[#39342f]">
                    ₹{Number(form.price || 0).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[#89837a]">Sale price</span>
                  <span className="text-sm font-semibold text-[#a37547]">
                    {form.salePrice !== ''
                      ? `₹${Number(form.salePrice).toLocaleString('en-IN')}`
                      : '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[#89837a]">Stock</span>
                  <span className="text-sm font-semibold text-[#39342f]">
                    {form.stock || '0'} units
                  </span>
                </div>

                <div className="border-t border-[#eeeae3] pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#89837a]">Status</span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        form.isActive
                          ? 'bg-[#edf5eb] text-[#64805a]'
                          : 'bg-[#f1efec] text-[#827b72]'
                      }`}
                    >
                      {form.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Tip */}
            <div className="rounded-2xl border border-[#e8dfd3] bg-[#f5eee6] p-5">
              <div className="flex items-center gap-2 text-[#a37547]">
                <Tag size={17} />
                <span className="text-xs font-bold uppercase tracking-[0.15em]">
                  Product tip
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-[#74675a]">
                Keep your product information and pricing accurate to provide
                customers with a consistent shopping experience.
              </p>
            </div>
          </aside>
        </div>

        {/* Bottom actions */}
        <div className="sticky bottom-0 z-20 -mx-4 border-t border-[#e9e4dc] bg-[#f7f6f3]/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="mx-auto flex max-w-[1500px] flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-[#969087]">
              Make sure your product details are correct before saving.
            </p>

            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Link
                to="/admin/products"
                className="inline-flex items-center justify-center rounded-xl border border-[#ded8ce] bg-white px-5 py-3 text-sm font-semibold text-[#625b52] transition hover:border-[#a37547] hover:text-[#a37547]"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#29231f] px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-[#29231f]/10 transition hover:bg-[#a37547] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Updating product...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Save Changes
                    <ArrowUpRight size={15} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}