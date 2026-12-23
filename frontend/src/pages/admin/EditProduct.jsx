
import { useEffect, useMemo, useState } from 'react';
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
  Plus,
  Trash2,
  Palette,
  Ruler,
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

const createVariant = () => ({
  color: '',
  colorCode: '#29231f',
  size: '',
  sku: '',
  price: '',
  salePrice: '',
  stock: 0,
  imageUrl: '',
});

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
  const [variants, setVariants] = useState([]);
  const [legacyVariants, setLegacyVariants] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  const variantStock = useMemo(
    () =>
      variants.reduce(
        (total, variant) => total + Math.max(0, Number(variant.stock) || 0),
        0
      ),
    [variants]
  );

  const hasVariants = variants.length > 0;
  const availableStock = hasVariants ? variantStock : Number(form?.stock || 0);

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

        const productVariants = Array.isArray(p.variants)
          ? p.variants
          : [];

        const colorSizeVariants = productVariants.filter(
          (variant) => variant.color && variant.size
        );

        const oldVariants = productVariants.filter(
          (variant) => !(variant.color && variant.size)
        );

        setLegacyVariants(oldVariants);

        setVariants(
          colorSizeVariants.map((variant) => ({
            _id: variant._id,
            color: variant.color || '',
            colorCode: variant.colorCode || '#29231f',
            size: variant.size || '',
            sku: variant.sku || '',
            price: variant.price ?? '',
            salePrice: variant.salePrice ?? '',
            stock: variant.stock ?? 0,
            imageUrl:
              variant.images?.[0]?.url ||
              variant.imageUrl ||
              '',
          }))
        );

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

  const updateVariant = (index, field, value) => {
    setVariants((prev) =>
      prev.map((variant, i) =>
        i === index
          ? { ...variant, [field]: value }
          : variant
      )
    );
  };

  const addVariant = () => {
    setVariants((prev) => [...prev, createVariant()]);
  };

  const removeVariant = (index) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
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

    const combinations = new Set();

    for (let index = 0; index < variants.length; index += 1) {
      const variant = variants[index];

      if (!variant.color.trim() || !variant.size.trim()) {
        toast.error(`Variant ${index + 1}: Color and size are required`);
        return;
      }

      const combination = `${variant.color.trim().toLowerCase()}::${variant.size
        .trim()
        .toLowerCase()}`;

      if (combinations.has(combination)) {
        toast.error(
          `Duplicate combination: ${variant.color} / ${variant.size}`
        );
        return;
      }

      combinations.add(combination);

      const variantPrice =
        variant.price === '' ? Number(form.price) : Number(variant.price);

      const variantSalePrice =
        variant.salePrice === '' ? null : Number(variant.salePrice);

      if (
        !Number.isFinite(variantPrice) ||
        variantPrice < 0 ||
        (variantSalePrice !== null &&
          (!Number.isFinite(variantSalePrice) ||
            variantSalePrice < 0 ||
            variantSalePrice > variantPrice))
      ) {
        toast.error(`Variant ${index + 1}: Please check the pricing`);
        return;
      }

      if (
        variant.stock === '' ||
        !Number.isInteger(Number(variant.stock)) ||
        Number(variant.stock) < 0
      ) {
        toast.error(`Variant ${index + 1}: Enter a valid stock quantity`);
        return;
      }
    }

    setSaving(true);

    try {
      const formattedVariants = variants.map((variant) => ({
        ...(variant._id ? { _id: variant._id } : {}),
        color: variant.color.trim(),
        colorCode: variant.colorCode || '#29231f',
        size: variant.size.trim(),
        sku: variant.sku.trim(),
        price:
          variant.price === ''
            ? Number(form.price)
            : Number(variant.price),
        salePrice:
          variant.salePrice === ''
            ? null
            : Number(variant.salePrice),
        stock: Number(variant.stock),
        images: variant.imageUrl
          ? [{ url: variant.imageUrl.trim() }]
          : [],
      }));

      const payload = {
        ...form,
        name: form.name.trim(),
        sku: form.sku.trim(),
        price: Number(form.price),
        salePrice:
          form.salePrice === '' ? null : Number(form.salePrice),
        stock: hasVariants ? variantStock : Number(form.stock),
        images: form.imageUrl
          ? [{ url: form.imageUrl.trim() }]
          : [],
        variants: [...legacyVariants, ...formattedVariants],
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
                  hint={
                    hasVariants
                      ? 'Automatically calculated from all variant stock.'
                      : 'Number of units currently available'
                  }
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
                      value={hasVariants ? variantStock : form.stock}
                      onChange={change}
                      disabled={hasVariants}
                      className={`${inputClass} pl-10 ${
                        hasVariants
                          ? 'cursor-not-allowed bg-[#f8f7f4]'
                          : ''
                      }`}
                    />
                  </div>
                </Field>

                <div className="flex items-end">
                  <div className="w-full rounded-xl bg-[#f8f6f2] px-4 py-3">
                    <p className="text-xs text-[#89837a]">
                      Total inventory value
                    </p>
                    <p className="mt-1 text-lg font-semibold text-[#29231f]">
                      ₹
                      {(
                        Number(form.price || 0) * availableStock
                      ).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Color and size variants */}
            <section className="overflow-hidden rounded-2xl border border-[#eae5dc] bg-white shadow-[0_4px_24px_rgba(41,35,31,0.035)]">
              <div className="flex flex-col justify-between gap-4 border-b border-[#eeeae3] px-5 py-5 sm:flex-row sm:items-center sm:px-7">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7f1e9] text-[#a37547]">
                    <Palette size={19} />
                  </span>

                  <div>
                    <h2 className="font-serif text-xl text-[#29231f]">
                      Color & Size Variants
                    </h2>
                    <p className="mt-0.5 text-xs text-[#918b82]">
                      Manage individual combinations and inventory
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addVariant}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#29231f] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#a37547]"
                >
                  <Plus size={16} />
                  Add Variant
                </button>
              </div>

              <div className="space-y-5 p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#eee5d9] bg-[#faf7f2] px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-[#39342f]">
                      Variant inventory
                    </p>
                    <p className="mt-1 text-xs text-[#89837a]">
                      Each color and size combination has its own stock.
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-semibold text-[#a37547]">
                      {variantStock}
                    </p>
                    <p className="text-[11px] text-[#89837a]">
                      Total units
                    </p>
                  </div>
                </div>

                {variants.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#ded8ce] bg-[#fbfaf8] px-5 py-10 text-center">
                    <Palette
                      size={30}
                      className="mx-auto text-[#b4a28e]"
                    />
                    <h3 className="mt-3 text-sm font-semibold text-[#39342f]">
                      No variants added
                    </h3>
                    <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-[#89837a]">
                      This product currently uses regular product-level
                      pricing and inventory. Add variants if customers can
                      choose different colors and sizes.
                    </p>
                    <button
                      type="button"
                      onClick={addVariant}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#cdb99f] bg-white px-4 py-2.5 text-xs font-semibold text-[#a37547] transition hover:bg-[#faf6f1]"
                    >
                      <Plus size={15} />
                      Add first variant
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {variants.map((variant, index) => (
                      <div
                        key={variant._id || `variant-${index}`}
                        className="rounded-2xl border border-[#e9e4dc] bg-[#fdfcfb] p-4 sm:p-5"
                      >
                        <div className="mb-5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f3ece3] text-[#a37547]">
                              <Ruler size={16} />
                            </span>
                            <div>
                              <h3 className="text-sm font-semibold text-[#39342f]">
                                Variant {index + 1}
                              </h3>
                              <p className="text-[11px] text-[#969087]">
                                Color and size combination
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeVariant(index)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#f0d9d5] px-3 py-2 text-xs font-semibold text-[#b65e51] transition hover:bg-[#fff4f2]"
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <Field label="Color name" required>
                            <input
                              value={variant.color}
                              onChange={(e) =>
                                updateVariant(
                                  index,
                                  'color',
                                  e.target.value
                                )
                              }
                              placeholder="e.g. Black"
                              className={inputClass}
                            />
                          </Field>

                          <Field label="Color code">
                            <div className="flex gap-2">
                              <input
                                type="color"
                                value={
                                  /^#[0-9A-Fa-f]{6}$/.test(
                                    variant.colorCode
                                  )
                                    ? variant.colorCode
                                    : '#29231f'
                                }
                                onChange={(e) =>
                                  updateVariant(
                                    index,
                                    'colorCode',
                                    e.target.value
                                  )
                                }
                                className="h-[46px] w-14 cursor-pointer rounded-xl border border-[#e9e4dc] bg-white p-1"
                              />
                              <input
                                value={variant.colorCode}
                                onChange={(e) =>
                                  updateVariant(
                                    index,
                                    'colorCode',
                                    e.target.value
                                  )
                                }
                                placeholder="#29231f"
                                className={inputClass}
                              />
                            </div>
                          </Field>

                          <Field label="Size" required>
                            <input
                              value={variant.size}
                              onChange={(e) =>
                                updateVariant(
                                  index,
                                  'size',
                                  e.target.value
                                )
                              }
                              placeholder="e.g. S, M, L, XL"
                              className={inputClass}
                            />
                          </Field>

                          <Field label="Variant SKU">
                            <input
                              value={variant.sku}
                              onChange={(e) =>
                                updateVariant(
                                  index,
                                  'sku',
                                  e.target.value
                                )
                              }
                              placeholder="e.g. MAISON-BLK-M"
                              className={inputClass}
                            />
                          </Field>

                          <Field label="Regular price (₹)" required>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={variant.price}
                              onChange={(e) =>
                                updateVariant(
                                  index,
                                  'price',
                                  e.target.value
                                )
                              }
                              placeholder={`Default: ₹${form.price || 0}`}
                              className={inputClass}
                            />
                          </Field>

                          <Field label="Sale price (₹)">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={variant.salePrice}
                              onChange={(e) =>
                                updateVariant(
                                  index,
                                  'salePrice',
                                  e.target.value
                                )
                              }
                              placeholder="Optional"
                              className={inputClass}
                            />
                          </Field>

                          <Field label="Stock quantity" required>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={variant.stock}
                              onChange={(e) =>
                                updateVariant(
                                  index,
                                  'stock',
                                  e.target.value
                                )
                              }
                              className={inputClass}
                            />
                          </Field>

                          <Field
                            label="Variant image URL"
                            hint="Optional color-specific product image."
                          >
                            <input
                              type="url"
                              value={variant.imageUrl}
                              onChange={(e) =>
                                updateVariant(
                                  index,
                                  'imageUrl',
                                  e.target.value
                                )
                              }
                              placeholder="https://example.com/image.jpg"
                              className={inputClass}
                            />
                          </Field>
                        </div>

                        <div className="mt-4 flex items-center gap-3 rounded-xl bg-white p-3">
                          <span
                            className="h-8 w-8 shrink-0 rounded-lg border border-black/10"
                            style={{
                              backgroundColor:
                                /^#[0-9A-Fa-f]{6}$/.test(
                                  variant.colorCode
                                )
                                  ? variant.colorCode
                                  : '#29231f',
                            }}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#39342f]">
                              {variant.color || 'Color not specified'}
                              {' / '}
                              {variant.size || 'Size not specified'}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#89837a]">
                              {variant.stock || 0} units in stock
                            </p>
                          </div>
                          <span className="ml-auto text-sm font-semibold text-[#a37547]">
                            ₹
                            {Number(
                              variant.salePrice !== ''
                                ? variant.salePrice
                                : variant.price !== ''
                                  ? variant.price
                                  : form.price || 0
                            ).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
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
                  <span className="text-sm text-[#89837a]">Variants</span>
                  <span className="text-sm font-semibold text-[#39342f]">
                    {variants.length}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[#89837a]">Total stock</span>
                  <span className="text-sm font-semibold text-[#39342f]">
                    {availableStock} units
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
                Each color and size combination maintains separate pricing
                and inventory. Keep variant SKUs unique for easier stock
                management.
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
