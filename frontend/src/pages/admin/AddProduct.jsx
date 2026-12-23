
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowUpRight,
  ImagePlus,
  Package,
  Tag,
  IndianRupee,
  Boxes,
  Sparkles,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Layers3,
  Image as ImageIcon,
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
  stock: '',
  category: '',
  imageUrl: '',
  isActive: true,
  isFeatured: false,
};

const createVariant = () => ({
  color: '',
  colorCode: '#000000',
  size: '',
  sku: '',
  price: '',
  salePrice: '',
  stock: '0',
  imageUrl: '',
});

const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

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

const inputClass =
  'w-full rounded-xl border border-[#e9e4dc] bg-white px-4 py-3 text-sm text-[#29231f] outline-none transition placeholder:text-[#b5afa6] focus:border-[#a37547] focus:ring-4 focus:ring-[#a37547]/10';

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

export default function AddProduct() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initial);
  const [categories, setCategories] = useState([]);
  const [variants, setVariants] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const { data } = await api.get('/categories');
        const result = data?.data;

        setCategories(
          Array.isArray(result)
            ? result
            : result?.categories || data?.categories || []
        );
      } catch {
        toast.error('Could not load categories');
      } finally {
        setLoadingCategories(false);
      }
    };

    loadCategories();
  }, []);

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
        i === index ? { ...variant, [field]: value } : variant
      )
    );
  };

  const addVariant = () => {
    setVariants((prev) => [...prev, createVariant()]);
  };

  const removeVariant = (index) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const variantStock = variants.reduce(
    (total, variant) => total + Number(variant.stock || 0),
    0
  );

  const submit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.sku.trim() || !form.price) {
      toast.error('Please complete all required product fields');
      return;
    }

    if (
      Number(form.price) < 0 ||
      Number(form.stock || 0) < 0 ||
      (form.salePrice !== '' && Number(form.salePrice) < 0)
    ) {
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

    for (const variant of variants) {
      if (!variant.color.trim() || !variant.size.trim()) {
        toast.error('Every variant needs a color and size');
        return;
      }

      const combination =
        `${variant.color.trim().toLowerCase()}_${variant.size.trim().toLowerCase()}`;

      if (combinations.has(combination)) {
        toast.error(
          `Duplicate combination: ${variant.color} / ${variant.size}`
        );
        return;
      }

      combinations.add(combination);

      if (Number(variant.stock) < 0 || !Number.isInteger(Number(variant.stock))) {
        toast.error('Variant stock must be a valid whole number');
        return;
      }

      const regularPrice =
        variant.price === '' ? Number(form.price) : Number(variant.price);

      if (!Number.isFinite(regularPrice) || regularPrice < 0) {
        toast.error('Enter a valid variant price');
        return;
      }

      if (variant.salePrice !== '') {
        const salePrice = Number(variant.salePrice);

        if (
          !Number.isFinite(salePrice) ||
          salePrice < 0 ||
          salePrice > regularPrice
        ) {
          toast.error('Variant sale price must not exceed its regular price');
          return;
        }
      }
    }

    setSaving(true);

    try {
      const formattedVariants = variants.map((variant) => ({
        color: variant.color.trim(),
        colorCode: variant.colorCode || '#000000',
        size: variant.size.trim(),
        sku: variant.sku.trim().toUpperCase(),
        price:
          variant.price === '' ? Number(form.price) : Number(variant.price),
        salePrice:
          variant.salePrice === '' ? null : Number(variant.salePrice),
        stock: Number(variant.stock),
        images: variant.imageUrl.trim()
          ? [{ url: variant.imageUrl.trim(), alt: `${form.name} ${variant.color}` }]
          : [],
      }));

      const payload = {
        ...form,
        name: form.name.trim(),
        sku: form.sku.trim().toUpperCase(),
        price: Number(form.price),
        salePrice:
          form.salePrice === '' ? null : Number(form.salePrice),
        stock: variants.length
          ? variantStock
          : Number(form.stock || 0),
        images: form.imageUrl.trim()
          ? [{ url: form.imageUrl.trim(), alt: form.name }]
          : [],
        variants: formattedVariants,
      };

      delete payload.imageUrl;

      await api.post('/products', payload);

      toast.success('Product created successfully');
      navigate('/admin/products');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not create product'
      );
    } finally {
      setSaving(false);
    }
  };

  const discount =
    form.price &&
    form.salePrice &&
    Number(form.salePrice) < Number(form.price)
      ? Math.round(
          ((Number(form.price) - Number(form.salePrice)) /
            Number(form.price)) *
            100
        )
      : 0;

  const displayStock = variants.length
    ? variantStock
    : Number(form.stock || 0);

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
            Add New Product
          </h1>

          <p className="mt-2 text-sm text-[#858078]">
            Create a product and add it to your MAISON collection.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#e9e4dc] bg-white px-4 py-3 text-xs text-[#777168] shadow-sm">
          <Sparkles size={15} className="text-[#a37547]" />
          Premium catalogue
        </div>
      </div>

      <form onSubmit={submit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_340px]">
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
                    Basic details about your product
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
                      placeholder="e.g. Premium Classic T-Shirt"
                      className={inputClass}
                    />
                  </Field>
                </div>

                <Field
                  label="SKU"
                  required
                  hint="Unique product identification code"
                >
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={change}
                    required
                    placeholder="e.g. MAI-TS-001"
                    className={inputClass}
                  />
                </Field>

                <Field label="Category">
                  <select
                    name="category"
                    value={form.category}
                    onChange={change}
                    className={inputClass}
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>

                  {loadingCategories && (
                    <span className="mt-1.5 block text-xs text-[#969087]">
                      Loading categories...
                    </span>
                  )}
                </Field>

                <div className="sm:col-span-2">
                  <Field
                    label="Product description"
                    hint="Describe the product, its features and details."
                  >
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
                    Set selling price and available stock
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
                      placeholder="1499"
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
                      placeholder="899"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </Field>

                <div className="sm:col-span-2">
                  {discount > 0 && (
                    <div className="flex items-center justify-between rounded-xl border border-[#e6eddf] bg-[#f5f8f1] px-4 py-3">
                      <span className="text-sm text-[#68745c]">
                        Customer discount
                      </span>
                      <span className="text-sm font-bold text-[#62764f]">
                        {discount}% OFF
                      </span>
                    </div>
                  )}
                </div>

                <Field
                  label="Stock quantity"
                  required
                  hint={
                    variants.length
                      ? 'Automatically calculated from variant stock'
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
                      required={!variants.length}
                      disabled={variants.length > 0}
                      value={variants.length ? variantStock : form.stock}
                      onChange={change}
                      placeholder="50"
                      className={`${inputClass} pl-10 ${
                        variants.length ? 'cursor-not-allowed bg-[#f7f5f1]' : ''
                      }`}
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
                        Number(form.price || 0) * displayStock
                      ).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Product variants */}
            <section className="overflow-hidden rounded-2xl border border-[#eae5dc] bg-white shadow-[0_4px_24px_rgba(41,35,31,0.035)]">
              <div className="flex flex-col justify-between gap-4 border-b border-[#eeeae3] px-5 py-5 sm:flex-row sm:items-center sm:px-7">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7f1e9] text-[#a37547]">
                    <Layers3 size={19} />
                  </span>

                  <div>
                    <h2 className="font-serif text-xl text-[#29231f]">
                      Product Variants
                    </h2>
                    <p className="mt-0.5 text-xs text-[#918b82]">
                      Manage individual color and size combinations
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addVariant}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#29231f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a37547]"
                >
                  <Plus size={16} />
                  Add variant
                </button>
              </div>

              <div className="space-y-5 p-5 sm:p-7">
                {variants.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#ded8ce] bg-[#faf9f6] px-5 py-10 text-center">
                    <Layers3
                      size={30}
                      className="mx-auto text-[#b4a28e]"
                    />

                    <h3 className="mt-3 text-sm font-semibold text-[#39342f]">
                      No variants added
                    </h3>

                    <p className="mt-1 text-xs text-[#969087]">
                      Add colors and sizes if this product has multiple options.
                    </p>

                    <button
                      type="button"
                      onClick={addVariant}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#d9c7b4] bg-white px-4 py-2 text-xs font-semibold text-[#a37547] transition hover:bg-[#faf6f1]"
                    >
                      <Plus size={14} />
                      Add first variant
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f8f6f2] px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-[#39342f]">
                          {variants.length} variant combinations
                        </p>
                        <p className="mt-1 text-xs text-[#918b82]">
                          Total available variant stock
                        </p>
                      </div>

                      <span className="rounded-lg bg-white px-3 py-2 text-sm font-bold text-[#a37547]">
                        {variantStock} units
                      </span>
                    </div>

                    {variants.map((variant, index) => (
                      <div
                        key={index}
                        className="rounded-2xl border border-[#e9e4dc] bg-[#fdfcfb] p-4 sm:p-5"
                      >
                        <div className="mb-5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f7f1e9] text-[#a37547]">
                              <Package size={17} />
                            </span>

                            <div>
                              <h3 className="text-sm font-bold text-[#39342f]">
                                Variant {index + 1}
                              </h3>
                              <p className="text-xs text-[#969087]">
                                Color and size combination
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeVariant(index)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#f0dede] bg-white px-3 py-2 text-xs font-semibold text-[#b65e5e] transition hover:bg-[#fff6f6]"
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <Field label="Color name" required>
                            <div className="relative">
                              <Palette
                                size={16}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a39c92]"
                              />
                              <input
                                value={variant.color}
                                onChange={(e) =>
                                  updateVariant(index, 'color', e.target.value)
                                }
                                placeholder="e.g. Black"
                                className={`${inputClass} pl-10`}
                              />
                            </div>
                          </Field>

                          <Field label="Color code">
                            <div className="flex h-[46px] items-center gap-3 rounded-xl border border-[#e9e4dc] bg-white px-3">
                              <input
                                type="color"
                                value={variant.colorCode || '#000000'}
                                onChange={(e) =>
                                  updateVariant(
                                    index,
                                    'colorCode',
                                    e.target.value
                                  )
                                }
                                className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                              />
                              <span className="text-sm font-medium uppercase text-[#625b52]">
                                {variant.colorCode}
                              </span>
                            </div>
                          </Field>

                          <Field label="Size" required>
                            <div className="relative">
                              <Ruler
                                size={16}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a39c92]"
                              />
                              <select
                                value={variant.size}
                                onChange={(e) =>
                                  updateVariant(index, 'size', e.target.value)
                                }
                                className={`${inputClass} pl-10`}
                              >
                                <option value="">Select size</option>
                                {sizes.map((size) => (
                                  <option key={size} value={size}>
                                    {size}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </Field>

                          <Field label="Variant SKU" hint="Optional unique SKU">
                            <input
                              value={variant.sku}
                              onChange={(e) =>
                                updateVariant(index, 'sku', e.target.value)
                              }
                              placeholder="e.g. MAI-BLK-M"
                              className={inputClass}
                            />
                          </Field>

                          <Field label="Variant price (₹)" hint="Leave blank to use product price">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={variant.price}
                              onChange={(e) =>
                                updateVariant(index, 'price', e.target.value)
                              }
                              placeholder={form.price || '1499'}
                              className={inputClass}
                            />
                          </Field>

                          <Field label="Variant sale price (₹)">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={variant.salePrice}
                              onChange={(e) =>
                                updateVariant(index, 'salePrice', e.target.value)
                              }
                              placeholder="Optional"
                              className={inputClass}
                            />
                          </Field>

                          <Field label="Variant stock" required>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={variant.stock}
                              onChange={(e) =>
                                updateVariant(index, 'stock', e.target.value)
                              }
                              className={inputClass}
                            />
                          </Field>

                          <Field label="Variant image URL" hint="Optional color-specific image">
                            <input
                              type="url"
                              value={variant.imageUrl}
                              onChange={(e) =>
                                updateVariant(index, 'imageUrl', e.target.value)
                              }
                              placeholder="https://example.com/black-shirt.jpg"
                              className={inputClass}
                            />
                          </Field>

                          {variant.imageUrl && (
                            <div className="sm:col-span-2">
                              <div className="flex items-center gap-3 rounded-xl border border-[#e9e4dc] bg-white p-3">
                                <img
                                  src={variant.imageUrl}
                                  alt={`${variant.color} variant`}
                                  className="h-16 w-16 rounded-lg bg-[#f7f5f1] object-contain"
                                />
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#39342f]">
                                    Variant image preview
                                  </p>
                                  <p className="truncate text-xs text-[#969087]">
                                    {variant.imageUrl}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </>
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
                    Add a primary product image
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
                    setForm((prev) => ({ ...prev, isActive: value }))
                  }
                  title="Active product"
                  description="Make this product visible in your store."
                  icon={form.isActive ? Eye : EyeOff}
                />

                <Toggle
                  checked={form.isFeatured}
                  onChange={(value) =>
                    setForm((prev) => ({ ...prev, isFeatured: value }))
                  }
                  title="Featured product"
                  description="Highlight this product in featured collections."
                  icon={Sparkles}
                />
              </div>
            </section>

            {/* Product summary */}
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
                  <span className="text-sm text-[#89837a]">Regular price</span>
                  <span className="text-sm font-semibold text-[#39342f]">
                    ₹{Number(form.price || 0).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[#89837a]">Sale price</span>
                  <span className="text-sm font-semibold text-[#a37547]">
                    {form.salePrice
                      ? `₹${Number(form.salePrice).toLocaleString('en-IN')}`
                      : '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[#89837a]">Stock</span>
                  <span className="text-sm font-semibold text-[#39342f]">
                    {displayStock} units
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[#89837a]">Variants</span>
                  <span className="text-sm font-semibold text-[#a37547]">
                    {variants.length}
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
                      {form.isActive ? 'Active' : 'Draft'}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <div className="rounded-2xl border border-[#e8dfd3] bg-[#f5eee6] p-5">
              <div className="flex items-center gap-2 text-[#a37547]">
                <Tag size={17} />
                <span className="text-xs font-bold uppercase tracking-[0.15em]">
                  Product tip
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-[#74675a]">
                Add each color and size combination separately to maintain
                accurate inventory and pricing.
              </p>
            </div>
          </aside>
        </div>

        {/* Bottom actions */}
        <div className="sticky bottom-0 z-20 -mx-4 border-t border-[#e9e4dc] bg-[#f7f6f3]/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div className="mx-auto flex max-w-[1500px] flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-[#969087]">
              Fields marked with <span className="text-[#a37547]">*</span> are
              required.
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
                    Creating product...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Create product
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
