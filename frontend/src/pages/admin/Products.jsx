
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';

import {
  Plus,
  Search,
  Trash2,
  Pencil,
  Package,
  Boxes,
  RefreshCw,
  ArrowUpRight,
  X,
  SlidersHorizontal,
  Eye,
  ImagePlus,
  Check,
  Zap,
} from 'lucide-react';

import toast from 'react-hot-toast';
import api from '../../store/api/apiSlice';

// ==========================================
// HELPERS
// ==========================================

const getProducts = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.data?.products)) return data.data.products;

  return [];
};

const getCategories = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.categories)) return data.categories;
  if (Array.isArray(data?.data?.categories)) {
    return data.data.categories;
  }

  return [];
};

const getCategoryId = (category) => {
  if (!category) return '';

  return typeof category === 'object'
    ? category._id || category.id || ''
    : category;
};

const getCategoryName = (category, categories = []) => {
  if (!category) return 'Uncategorized';

  if (typeof category === 'object') {
    return category.name || 'Uncategorized';
  }

  return (
    categories.find((item) => item._id === category)?.name ||
    'Uncategorized'
  );
};

const getProductImage = (product) => {
  const image = product?.images?.[0];

  if (!image) return '';

  return typeof image === 'string' ? image : image.url || '';
};

const money = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

const formatDate = (date) => {
  if (!date) return '—';

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const statusLabel = {
  active: 'Active',
  draft: 'Draft',
  inactive: 'Inactive',
};

// ==========================================
// ADMIN PRODUCTS
// ==========================================

const AdminProducts = () => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortValue, setSortValue] = useState('latest');

  const [quickEditProduct, setQuickEditProduct] = useState(null);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [editForm, setEditForm] = useState({
    name: '',
    price: '',
    salePrice: '',
    category: '',
    status: 'draft',
    images: [],
  });

  // ==========================================
  // FETCH PRODUCTS AND CATEGORIES
  // SAME REFRESH PATTERN AS CATEGORIES PAGE
  // ==========================================

  const fetchData = useCallback(async () => {
    setLoading(true);

    try {
      const [productResponse, categoryResponse] =
        await Promise.all([
          api.get('/admin/products', {
            params: {
              limit: 100,
            },
          }),

          api.get('/categories'),
        ]);

      const products = getProducts(productResponse);
      const categoryList = getCategories(categoryResponse);

      setItems([...products]);
      setCategories([...categoryList]);
    } catch (error) {
      console.error('Products fetch error:', error);

      toast.error(
        error.response?.data?.message ||
          'Unable to load products'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ==========================================
  // ESCAPE KEY TO CLOSE QUICK EDIT
  // ==========================================

  useEffect(() => {
    if (!quickEditProduct) return undefined;

    const handleKeyDown = (event) => {
      if (
        event.key === 'Escape' &&
        !saving &&
        !uploading
      ) {
        setQuickEditProduct(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [quickEditProduct, saving, uploading]);

  // ==========================================
  // FILTER AND SORT PRODUCTS
  // ==========================================

  const filteredItems = useMemo(() => {
    let result = [...items];

    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter((product) => {
        const name = product.name?.toLowerCase() || '';
        const sku = product.sku?.toLowerCase() || '';

        const category = getCategoryName(
          product.category,
          categories
        ).toLowerCase();

        return (
          name.includes(query) ||
          sku.includes(query) ||
          category.includes(query)
        );
      });
    }

    if (categoryFilter !== 'all') {
      result = result.filter(
        (product) =>
          String(getCategoryId(product.category)) ===
          categoryFilter
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter((product) => {
        if (statusFilter === 'active') {
          return (
            product.status === 'active' &&
            product.isActive !== false
          );
        }

        if (statusFilter === 'draft') {
          return product.status === 'draft';
        }

        if (statusFilter === 'inactive') {
          return (
            product.status === 'inactive' ||
            product.isActive === false
          );
        }

        return true;
      });
    }

    if (sortValue === 'latest') {
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );
    }

    if (sortValue === 'oldest') {
      result.sort(
        (a, b) =>
          new Date(a.createdAt || 0) -
          new Date(b.createdAt || 0)
      );
    }

    if (sortValue === 'low') {
      result.sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
    }

    if (sortValue === 'high') {
      result.sort(
        (a, b) => Number(b.price) - Number(a.price)
      );
    }

    return result;
  }, [
    items,
    search,
    categoryFilter,
    statusFilter,
    sortValue,
    categories,
  ]);

  // ==========================================
  // PRODUCT STATS
  // ==========================================

  const stats = useMemo(
    () => ({
      total: items.length,

      active: items.filter(
        (item) =>
          item.status === 'active' &&
          item.isActive !== false
      ).length,

      draft: items.filter(
        (item) => item.status === 'draft'
      ).length,

      inactive: items.filter(
        (item) =>
          item.status === 'inactive' ||
          item.isActive === false
      ).length,
    }),
    [items]
  );

  // ==========================================
  // QUICK EDIT
  // ==========================================

  const openQuickEdit = (product) => {
    setQuickEditProduct(product);

    setEditForm({
      name: product.name || '',
      price: product.price ?? '',
      salePrice: product.salePrice ?? '',
      category: String(getCategoryId(product.category)),
      status: product.status || 'draft',
      images: product.images || [],
    });
  };

  const closeQuickEdit = () => {
    if (saving || uploading) return;

    setQuickEditProduct(null);
  };

  const updateField = (field, value) => {
    setEditForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ==========================================
  // IMAGE UPLOAD
  // ==========================================

  const uploadProductImage = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be below 5 MB');
      event.target.value = '';
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append('images', file);

      const response = await api.post(
        '/uploads/images',
        formData
      );

      const uploadedImages =
        response.data?.images ||
        response.data?.data?.images ||
        [];

      if (!uploadedImages.length) {
        throw new Error(
          'Image upload did not return an image'
        );
      }

      const uploaded = uploadedImages[0];

      setEditForm((previous) => ({
        ...previous,

        images: [
          {
            url: uploaded.url,
            publicId: uploaded.publicId || '',
            alt: previous.name,
          },
        ],
      }));

      toast.success('Image uploaded successfully');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          'Image upload failed'
      );
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  // ==========================================
  // SAVE QUICK EDIT
  // ==========================================

  const saveQuickEdit = async (event) => {
    event.preventDefault();

    if (!quickEditProduct?._id) return;

    if (!editForm.name.trim()) {
      toast.error('Product name is required');
      return;
    }

    const price = Number(editForm.price);

    const salePrice =
      editForm.salePrice === ''
        ? null
        : Number(editForm.salePrice);

    if (!Number.isFinite(price) || price < 0) {
      toast.error('Enter a valid product price');
      return;
    }

    if (
      salePrice !== null &&
      (
        !Number.isFinite(salePrice) ||
        salePrice < 0 ||
        salePrice > price
      )
    ) {
      toast.error(
        'Sale price cannot exceed regular price'
      );
      return;
    }

    if (!editForm.category) {
      toast.error('Please select a category');
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: editForm.name.trim(),
        price,
        salePrice,
        category: editForm.category,
        status: editForm.status,
        images: editForm.images,
      };

      await api.patch(
        `/products/${quickEditProduct._id}`,
        payload
      );

      toast.success(
        editForm.status === 'draft'
          ? 'Product saved as draft'
          : 'Product updated successfully'
      );

      setQuickEditProduct(null);

      // Reload using the same Categories-style function.
      await fetchData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to update product'
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // DEACTIVATE PRODUCT
  // ==========================================

  const deleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Deactivate "${product.name}"? It will be hidden from the storefront.`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/products/${product._id}`);

      await fetchData();

      toast.success('Product deactivated successfully');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to deactivate product'
      );
    }
  };

  // ==========================================
  // RESET FILTERS
  // ==========================================

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setStatusFilter('all');
    setSortValue('latest');
  };

  // ==========================================
  // QUICK EDIT PORTAL
  // ==========================================

  const quickEditModal = quickEditProduct
    ? createPortal(
        <div className="admin-quick-edit-overlay">
          <div
            className="admin-quick-edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-edit-title"
          >
            <div className="admin-quick-edit-header">
              <div>
                <span>PRODUCT MANAGEMENT</span>

                <h2 id="quick-edit-title">
                  Quick Edit
                </h2>

                <p>
                  Update product details without leaving this page.
                </p>
              </div>

              <button
                type="button"
                onClick={closeQuickEdit}
                disabled={saving || uploading}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveQuickEdit}>
              <div className="admin-quick-edit-body">
                <div className="admin-quick-image-section">
                  <div className="admin-quick-image-preview">
                    {getProductImage({
                      images: editForm.images,
                    }) ? (
                      <img
                        src={getProductImage({
                          images: editForm.images,
                        })}
                        alt={editForm.name}
                      />
                    ) : (
                      <ImagePlus size={28} />
                    )}
                  </div>

                  <div className="admin-quick-image-content">
                    <strong>Product Image</strong>

                    <span>
                      Upload a new image. Maximum size 5 MB.
                    </span>

                    <label className="admin-upload-image-button">
                      <ImagePlus size={15} />

                      {uploading
                        ? 'Uploading...'
                        : 'Change Image'}

                      <input
                        type="file"
                        accept="image/*"
                        onChange={uploadProductImage}
                        disabled={uploading}
                        hidden
                      />
                    </label>
                  </div>
                </div>

                <div className="admin-quick-field">
                  <label>Product Name</label>

                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(event) =>
                      updateField('name', event.target.value)
                    }
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div className="admin-quick-two-columns">
                  <div className="admin-quick-field">
                    <label>Regular Price (₹)</label>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editForm.price}
                      onChange={(event) =>
                        updateField('price', event.target.value)
                      }
                      placeholder="0"
                      required
                    />
                  </div>

                  <div className="admin-quick-field">
                    <label>Sale Price (₹)</label>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editForm.salePrice}
                      onChange={(event) =>
                        updateField(
                          'salePrice',
                          event.target.value
                        )
                      }
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div className="admin-quick-field">
                  <label>Category</label>

                  <select
                    value={editForm.category}
                    onChange={(event) =>
                      updateField('category', event.target.value)
                    }
                    required
                  >
                    <option value="">
                      Select Category
                    </option>

                    {categories.map((category) => (
                      <option
                        key={category._id}
                        value={category._id}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-quick-field">
                  <label>Visibility</label>

                  <select
                    value={editForm.status}
                    onChange={(event) =>
                      updateField('status', event.target.value)
                    }
                  >
                    <option value="active">
                      Active — Visible on storefront
                    </option>

                    <option value="draft">
                      Draft — Saved, hidden from storefront
                    </option>

                    <option value="inactive">
                      Inactive — Saved, hidden from storefront
                    </option>
                  </select>

                  <span className="admin-visibility-help">
                    Draft and Inactive products remain saved in your admin panel.
                  </span>
                </div>
              </div>

              <div className="admin-quick-edit-footer">
                <button
                  type="button"
                  className="admin-quick-cancel"
                  onClick={closeQuickEdit}
                  disabled={saving || uploading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-quick-save"
                  disabled={saving || uploading}
                >
                  <Check size={16} />

                  {saving
                    ? 'Saving...'
                    : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )
    : null;

  // ==========================================
  // INITIAL LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="admin-products-loading">
        <RefreshCw
          className="animate-spin"
          size={22}
        />

        <span>Loading products...</span>
      </div>
    );
  }

  // ==========================================
  // MAIN PAGE
  // ==========================================

  return (
    <>
      <div className="admin-products-page">
        {/* PAGE HEADING */}

        <div className="admin-products-heading">
          <div>
            <span className="admin-eyebrow">
              STORE MANAGEMENT
            </span>

            <h1>Products</h1>

            <p>
              Manage your products, pricing and storefront visibility.
            </p>
          </div>

          <div className="admin-products-heading-actions">
            {/* CATEGORIES-STYLE REFRESH */}

            <button
              type="button"
              className="admin-refresh-button"
              onClick={fetchData}
              disabled={loading}
              aria-label="Refresh products"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />

              Refresh
            </button>

            <Link
              to="/admin/products/add"
              className="admin-add-product"
            >
              <Plus size={17} />
              Add Product
            </Link>
          </div>
        </div>

        {/* STATS */}

        <div className="admin-product-stats">
          <div className="admin-product-stat">
            <div className="admin-stat-icon">
              <Package size={19} />
            </div>

            <div>
              <span>Total Products</span>
              <strong>{stats.total}</strong>
            </div>
          </div>

          <div className="admin-product-stat">
            <div className="admin-stat-icon active">
              <Eye size={19} />
            </div>

            <div>
              <span>Active</span>
              <strong>{stats.active}</strong>
            </div>
          </div>

          <div className="admin-product-stat">
            <div className="admin-stat-icon draft">
              <Pencil size={18} />
            </div>

            <div>
              <span>Draft</span>
              <strong>{stats.draft}</strong>
            </div>
          </div>

          <div className="admin-product-stat">
            <div className="admin-stat-icon archived">
              <Boxes size={19} />
            </div>

            <div>
              <span>Inactive</span>
              <strong>{stats.inactive}</strong>
            </div>
          </div>
        </div>

        {/* TOOLBAR */}

        <div className="admin-products-toolbar">
          <div className="admin-products-search">
            <Search size={18} />

            <input
              type="text"
              className="admin-search-input"
              placeholder="Search name or SKU..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            {search && (
              <button
                type="button"
                className="admin-search-clear"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="admin-products-filter">
            <SlidersHorizontal size={16} />

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
            >
              <option value="all">
                All Categories
              </option>

              {categories.map((category) => (
                <option
                  key={category._id}
                  value={category._id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <select
            className="admin-products-sort"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            className="admin-products-sort"
            value={sortValue}
            onChange={(event) =>
              setSortValue(event.target.value)
            }
          >
            <option value="latest">Latest First</option>
            <option value="oldest">Oldest First</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>

          {(search ||
            categoryFilter !== 'all' ||
            statusFilter !== 'all' ||
            sortValue !== 'latest') && (
            <button
              type="button"
              className="admin-reset-filters"
              onClick={clearFilters}
            >
              Reset
            </button>
          )}
        </div>

        {/* PRODUCTS TABLE */}

        <div className="admin-products-table-card">
          <div className="admin-products-table-top">
            <div>
              <h2>All Products</h2>

              <p>
                {filteredItems.length} products found
              </p>
            </div>

            <span className="admin-table-hint">
              <Zap size={13} />
              Hover on a product for Quick Edit
            </span>
          </div>

          <div className="admin-products-table-scroll">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>Product Details</th>
                  <th>Category</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock Status</th>
                  <th>Visibility</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.map((product) => {
                  const image = getProductImage(product);

                  const stock = Number(
                    product.stockQuantity ??
                    product.stock ??
                    0
                  );

                  return (
                    <tr
                      key={product._id}
                      className="admin-product-row"
                    >
                      <td>
                        <div className="admin-product-info">
                          <div className="admin-product-image">
                            {image ? (
                              <img
                                src={image}
                                alt={product.name}
                              />
                            ) : (
                              <Package size={22} />
                            )}
                          </div>

                          <div className="admin-product-name">
                            <strong>{product.name}</strong>

                            <span>
                              Added {formatDate(product.createdAt)}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="admin-quick-edit-trigger"
                          onClick={() =>
                            openQuickEdit(product)
                          }
                        >
                          <Pencil size={13} />
                          Quick Edit
                        </button>
                      </td>

                      <td>
                        <span className="admin-category-label">
                          {getCategoryName(
                            product.category,
                            categories
                          )}
                        </span>
                      </td>

                      <td>
                        <span className="admin-product-sku">
                          {product.sku || '—'}
                        </span>
                      </td>

                      <td>
                        <div className="admin-product-price">
                          <strong>
                            {money(
                              product.salePrice ??
                              product.price
                            )}
                          </strong>

                          {product.salePrice != null && (
                            <del>
                              {money(product.price)}
                            </del>
                          )}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`admin-stock-status ${
                            stock <= 0
                              ? 'out'
                              : stock <= 5
                                ? 'low'
                                : 'in'
                          }`}
                        >
                          {stock <= 0
                            ? 'Out of stock'
                            : stock <= 5
                              ? `${stock} left`
                              : `${stock} in stock`}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`admin-visibility-badge ${
                            product.status || 'draft'
                          }`}
                        >
                          <span />

                          {statusLabel[product.status] ||
                            'Draft'}
                        </span>
                      </td>

                      <td>
                        <div className="admin-product-actions">
                          <Link
                            to={`/admin/products/edit/${product._id}`}
                            title="Edit Product"
                          >
                            <Pencil size={16} />
                          </Link>

                          <button
                            type="button"
                            title="Deactivate Product"
                            className="delete"
                            onClick={() =>
                              deleteProduct(product)
                            }
                          >
                            <Trash2 size={16} />
                          </button>

                          {product.status === 'active' &&
                            product.isActive !== false && (
                              <Link
                                to={`/product/${
                                  product.slug || product._id
                                }`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="View on Storefront"
                              >
                                <ArrowUpRight size={17} />
                              </Link>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredItems.length === 0 && (
                  <tr>
                    <td colSpan="7">
                      <div className="admin-products-empty">
                        <Package size={30} />

                        <strong>No products found</strong>

                        <span>
                          Try changing your search or filters.
                        </span>

                        <button
                          type="button"
                          onClick={clearFilters}
                        >
                          Clear Filters
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* QUICK EDIT PORTAL */}

      {quickEditModal}
    </>
  );
};

export default AdminProducts;
