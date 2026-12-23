import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  X,
  SlidersHorizontal,
  PackageCheck,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';

import ProductGrid from '../../components/product/ProductGrid';
import ProductFilters from '../../components/product/ProductFilters';
import Pagination from '../../components/common/Pagination';
import MiniCart from '../../components/cart/MiniCart';
import useDebounce from '../../hooks/useDebounce';

import { fetchProducts } from '../../store/slices/productSlice';
import { fetchCategories } from '../../store/slices/categorySlice';
import {
  addCartItem,
  fetchCart,
  updateCartItem,
} from '../../store/slices/cartSlice';

import {
  addWishlistItem,
  removeWishlistItem,
} from '../../store/slices/wishlistSlice';

import bannerService from '../../services/bannerService';

// Products displayed on each page
const PRODUCTS_PER_PAGE = 8;

function getImageUrl(value) {
  if (typeof value === 'string') return value;

  if (value && typeof value === 'object') {
    return value.url || value.secure_url || '';
  }

  return '';
}

function getProductImage(product) {
  if (!product) return '';

  const images = Array.isArray(product.images)
    ? product.images
    : [];

  return (
    getImageUrl(images[0]) ||
    getImageUrl(product.image) ||
    getImageUrl(product.imageUrl) ||
    getImageUrl(product.thumbnail) ||
    ''
  );
}

function getCartItems(response) {
  const candidates = [
    response?.cart?.items,
    response?.data?.cart?.items,
    response?.data?.data?.cart?.items,
    response?.data?.items,
    response?.items,
    response?.cartItems,
  ];

  return candidates.find(Array.isArray) || [];
}

function getCartProductId(item) {
  const product = item?.product || item?.productId;

  if (product && typeof product === 'object') {
    return String(product._id || product.id || '');
  }

  return String(product || '');
}

function getCartProduct(item) {
  if (item?.product && typeof item.product === 'object') {
    return item.product;
  }

  if (item?.productId && typeof item.productId === 'object') {
    return item.productId;
  }

  return {};
}

function mapMiniCartItem(item) {
  const product = getCartProduct(item);
  const productId = getCartProductId(item);

  const price = Number(
    item?.unitPrice ??
    item?.price ??
    product?.salePrice ??
    product?.price ??
    0,
  );

  return {
    itemId: String(item?._id || item?.id || ''),
    productId,
    name: product?.name || product?.title || 'Selected product',
    image: getProductImage(product),
    price,
    quantity: Number(item?.quantity || item?.qty || 1),
    stock: Math.max(
      1,
      Number(
        product?.stock ??
        product?.stockQuantity ??
        item?.stock ??
        99,
      ),
    ),
  };
}

function getBannerImage(banner) {
  return (
    getImageUrl(banner?.image) ||
    getImageUrl(banner?.imageUrl) ||
    ''
  );
}

function Shop() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { products = [], loading, pagination } = useSelector(
    (state) => state.products,
  );

  const { categories = [] } = useSelector(
    (state) => state.categories,
  );

  const { items: wishlistItems = [] } = useSelector(
    (state) => state.wishlist,
  );

  const { items: cartItemsFromStore = [] } = useSelector(
    (state) => state.cart,
  );

  const { isAuthenticated } = useSelector(
    (state) => state.auth,
  );

  const [banners, setBanners] = useState([]);
  const [bannerLoading, setBannerLoading] = useState(true);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  const [search, setSearch] = useState(
    searchParams.get('search') || '',
  );

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    minPrice: '',
    maxPrice: '',
    inStock: false,
  });

  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [miniCartItems, setMiniCartItems] = useState([]);
  const [addingProductId, setAddingProductId] = useState('');
  const [updatingMiniCartId, setUpdatingMiniCartId] = useState('');

  const debouncedSearch = useDebounce(search, 450);

  // Load active shop banners
  useEffect(() => {
    let isMounted = true;

    const loadBanners = async () => {
      try {
        setBannerLoading(true);

        const response = await bannerService.getShopBanners();

        const bannerData =
          response?.banners ??
          response?.data?.banners ??
          response?.data ??
          response?.items ??
          response;

        const bannerList = Array.isArray(bannerData)
          ? bannerData
          : [];

        const activeShopBanners = bannerList.filter(
          (banner) =>
            banner &&
            banner.isActive !== false &&
            (!banner.position || banner.position === 'shop') &&
            getBannerImage(banner),
        );

        if (isMounted) {
          setBanners(activeShopBanners);
          setCurrentBannerIndex(0);
        }
      } catch (error) {
        console.error('Shop banners loading error:', error);

        if (isMounted) {
          setBanners([]);
        }
      } finally {
        if (isMounted) {
          setBannerLoading(false);
        }
      }
    };

    loadBanners();

    return () => {
      isMounted = false;
    };
  }, []);

  // Automatically rotate banners
  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = window.setInterval(() => {
      setCurrentBannerIndex((current) =>
        (current + 1) % banners.length,
      );
    }, 6000);

    return () => window.clearInterval(interval);
  }, [banners.length]);

  // Load categories
  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // Load products
  useEffect(() => {
    const params = {
      page,
      limit: PRODUCTS_PER_PAGE,
      search: debouncedSearch || undefined,
      category: filters.category || undefined,
      minPrice: filters.minPrice || undefined,
      maxPrice: filters.maxPrice || undefined,
      inStock: filters.inStock ? true : undefined,
      sort,
    };

    Object.keys(params).forEach((key) => {
      if (params[key] === undefined || params[key] === '') {
        delete params[key];
      }
    });

    dispatch(fetchProducts(params));

    const nextParams = new URLSearchParams();

    if (debouncedSearch) {
      nextParams.set('search', debouncedSearch);
    }

    if (filters.category) {
      nextParams.set('category', filters.category);
    }

    setSearchParams(nextParams, { replace: true });
  }, [
    dispatch,
    page,
    debouncedSearch,
    filters,
    sort,
    setSearchParams,
  ]);

  const wishlistIds = wishlistItems.map((item) =>
    String(item.product?._id || item.product || item._id),
  );

  const totalProducts = Number(
    pagination?.total ?? products.length,
  );

  // Pagination calculation
  const totalPages = Math.max(
    1,
    Number(
      pagination?.totalPages ||
      pagination?.pages ||
      Math.ceil(totalProducts / PRODUCTS_PER_PAGE) ||
      1,
    ),
  );

  const selectedCategory = categories.find(
    (category) =>
      String(category._id) === String(filters.category),
  );

  const hasActiveFilters =
    Boolean(filters.category) ||
    Boolean(filters.minPrice) ||
    Boolean(filters.maxPrice) ||
    Boolean(filters.inStock);

  const currentBanner = banners[currentBannerIndex];

  const handleFilterChange = (nextFilters) => {
    setFilters(nextFilters);
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters({
      category: '',
      minPrice: '',
      maxPrice: '',
      inStock: false,
    });

    setSearch('');
    setSort('newest');
    setPage(1);
  };

  const handleCategorySelect = (categoryId) => {
    setFilters((current) => ({
      ...current,
      category: categoryId,
    }));

    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;

    setPage(nextPage);

    document.getElementById('shop-products')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  // Add product to cart
  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      toast.error('Please login to add products to your bag.');
      return;
    }

    const productId = String(product?._id || product?.id || '');

    if (!productId || addingProductId) return;

    try {
      setAddingProductId(productId);

      await dispatch(
        addCartItem({
          productId,
          quantity: 1,
        }),
      ).unwrap();

      let refreshedItems = [];

      try {
        const cartResponse = await dispatch(fetchCart()).unwrap();
        refreshedItems = getCartItems(cartResponse);
      } catch (cartError) {
        console.error('Unable to refresh cart:', cartError);
      }

      const sourceItems = refreshedItems.length
        ? refreshedItems
        : Array.isArray(cartItemsFromStore)
          ? cartItemsFromStore
          : [];

      const mappedItems = sourceItems
        .map(mapMiniCartItem)
        .filter((item) => item.productId);

      const addedItemExists = mappedItems.some(
        (item) => item.productId === productId,
      );

      if (!addedItemExists) {
        mappedItems.push({
          itemId: '',
          productId,
          name: product?.name || product?.title || 'Selected product',
          image: getProductImage(product),
          price: Number(product?.salePrice ?? product?.price ?? 0),
          quantity: 1,
          stock: Math.max(
            1,
            Number(product?.stock ?? product?.stockQuantity ?? 99),
          ),
        });
      }

      setMiniCartItems(mappedItems);
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to add product.',
      );
    } finally {
      setAddingProductId('');
    }
  };

  // Update mini-cart quantity
  const handleMiniCartQuantity = async (itemId, change) => {
    const selectedItem = miniCartItems.find(
      (item) => item.itemId === itemId,
    );

    if (!selectedItem?.itemId || updatingMiniCartId) return;

    const nextQuantity = Number(selectedItem.quantity || 1) + change;

    if (nextQuantity < 1 || nextQuantity > selectedItem.stock) {
      return;
    }

    try {
      setUpdatingMiniCartId(itemId);

      await dispatch(
        updateCartItem({
          itemId,
          quantity: nextQuantity,
        }),
      ).unwrap();

      setMiniCartItems((current) =>
        current.map((item) =>
          item.itemId === itemId
            ? { ...item, quantity: nextQuantity }
            : item,
        ),
      );
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to update quantity.',
      );
    } finally {
      setUpdatingMiniCartId('');
    }
  };

  // Wishlist
  const handleWishlist = async (product) => {
    if (!isAuthenticated) {
      toast.error('Please login to use your wishlist.');
      return;
    }

    const productId = String(product?._id || product?.id || '');

    if (!productId) return;

    try {
      if (wishlistIds.includes(productId)) {
        await dispatch(removeWishlistItem(productId)).unwrap();
        toast.success('Removed from wishlist.');
      } else {
        await dispatch(addWishlistItem(productId)).unwrap();
        toast.success('Added to wishlist.');
      }
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to update wishlist.',
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#24211d]">
      <div className="mx-auto w-full max-w-[1500px] px-4 py-7 sm:px-6 sm:py-10 lg:px-10">

        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#999087]">
          <span>MAISON</span>
          <span>/</span>
          <span className="text-[#8f623b]">Shop</span>
        </div>

        {/* Premium Shop Banner */}
        {!bannerLoading && currentBanner && (
          <section className="relative mb-10 min-h-[340px] overflow-hidden rounded-2xl border border-[#e8e0d5] bg-[#29231f] shadow-[0_18px_50px_rgba(37,31,25,0.10)] sm:min-h-[410px] lg:min-h-[470px]">
            <img
              key={currentBanner._id || currentBannerIndex}
              src={getBannerImage(currentBanner)}
              alt={currentBanner.title || 'MAISON collection'}
              className="absolute inset-0 h-full w-full object-cover object-center"
              onError={(event) => {
                event.currentTarget.style.display = 'none';
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/10" />
            <div className="absolute inset-0 bg-black/10" />

            <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/25 sm:inset-5" />

            <div className="relative z-10 flex min-h-[340px] flex-col justify-center px-8 py-16 text-white sm:min-h-[410px] sm:px-14 lg:min-h-[470px] lg:px-20">
              <div className="mb-7 flex items-center gap-3">
                <span className="h-px w-9 bg-[#d0a77c]" />

                <span className="text-[9px] font-medium uppercase tracking-[0.45em] text-white/85 sm:text-[10px]">
                  The MAISON collection
                </span>
              </div>

              <h1 className="max-w-3xl font-serif text-5xl font-light leading-[1.08] tracking-wide sm:text-6xl lg:text-8xl">
                {currentBanner.title}
              </h1>

              <div className="my-7 h-px w-16 bg-[#c49a70]" />

              {currentBanner.subtitle && (
                <p className="max-w-xl text-sm leading-7 text-white/85 sm:text-base">
                  {currentBanner.subtitle}
                </p>
              )}

              <div className="mt-9 flex items-center gap-3">
                <span className="h-px w-7 bg-white/60" />

                <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-white/85">
                  Thoughtful essentials. Timeless design.
                </span>
              </div>
            </div>

            {banners.length > 1 && (
              <div className="absolute bottom-7 right-8 z-10 flex items-center gap-3 text-white/80">
                <span className="text-[10px] tracking-[0.2em]">
                  {String(currentBannerIndex + 1).padStart(2, '0')}
                </span>

                <span className="h-px w-9 bg-white/50" />

                <span className="text-[10px] tracking-[0.2em]">
                  {String(banners.length).padStart(2, '0')}
                </span>
              </div>
            )}
          </section>
        )}

        {/* Category shortcuts */}
        {categories.length > 0 && (
          <section className="mb-8">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#898075]">
              Explore categories
            </p>

            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => handleCategorySelect('')}
                className={`shrink-0 rounded-full border px-5 py-2.5 text-xs transition ${
                  !filters.category
                    ? 'border-[#24211d] bg-[#24211d] text-white'
                    : 'border-[#e6dfd5] bg-white text-[#625b52] hover:border-[#a37547]'
                }`}
              >
                All collection
              </button>

              {categories.map((category) => (
                <button
                  key={category._id}
                  type="button"
                  onClick={() => handleCategorySelect(category._id)}
                  className={`shrink-0 rounded-full border px-5 py-2.5 text-xs transition ${
                    String(filters.category) === String(category._id)
                      ? 'border-[#24211d] bg-[#24211d] text-white'
                      : 'border-[#e6dfd5] bg-white text-[#625b52] hover:border-[#a37547]'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Search and sorting */}
        <section className="mb-8 border-y border-[#e9e3da] py-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-[440px]">
              <Search
                size={15}
                strokeWidth={1.7}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#968c80]"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search for products..."
                className="w-full rounded-lg border border-[#e5ded4] bg-white py-3 pl-10 pr-10 text-sm outline-none transition placeholder:text-[#aaa197] focus:border-[#b99a79] focus:ring-1 focus:ring-[#b99a79]/20"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#968c80] hover:text-[#24211d]"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 md:justify-end">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#898075]">
                Sort by
              </span>

              <select
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  setPage(1);
                }}
                className="min-w-[175px] cursor-pointer rounded-lg border border-[#e5ded4] bg-white px-3 py-2.5 text-xs text-[#38332d] outline-none transition focus:border-[#b99a79] focus:ring-1 focus:ring-[#b99a79]/20"
              >
                <option value="newest">Newest arrivals</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="popular">Most popular</option>
              </select>
            </div>
          </div>
        </section>

        {/* Products and filters */}
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-9">
          <aside className="min-w-0">
            <div className="mb-4 flex items-center gap-2">
              <SlidersHorizontal
                size={14}
                strokeWidth={1.7}
                className="text-[#a37547]"
              />

              <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#38332d]">
                Refine selection
              </h2>
            </div>

            <ProductFilters
              categories={categories}
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleResetFilters}
            />
          </aside>

          <main id="shop-products" className="min-w-0 scroll-mt-24">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#e9e3da] pb-5">
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
                  {selectedCategory?.name || 'MAISON selection'}
                </p>

                <h2 className="font-serif text-3xl font-normal text-[#24211d] sm:text-4xl">
                  {selectedCategory?.name || 'All products'}
                </h2>

                <p className="mt-2 text-xs text-[#92897e]">
                  {loading
                    ? 'Discovering products...'
                    : `${totalProducts} ${
                        totalProducts === 1 ? 'piece' : 'pieces'
                      } in this collection`}
                </p>
              </div>

              {(hasActiveFilters || search) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex items-center gap-1.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#98734f] transition hover:text-[#24211d]"
                >
                  <X size={12} />
                  Reset selection
                </button>
              )}
            </div>

            <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] text-[#898075]">
              <span className="flex items-center gap-2">
                <PackageCheck
                  size={13}
                  className="text-[#a37547]"
                />
                Carefully selected essentials
              </span>

              <span>Timeless everyday style</span>
            </div>

            <ProductGrid
              products={products}
              loading={loading}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleWishlist}
              wishlistIds={wishlistIds}
            />

            {/* Pagination section */}
            {!loading && products.length > 0 && totalPages > 1 && (
              <div className="mt-10 border-t border-[#e9e3da] pt-6">
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Shared bottom mini cart */}
      <MiniCart
        items={miniCartItems}
        onClose={() => setMiniCartItems([])}
        onQuantityChange={handleMiniCartQuantity}
        onViewBag={() => navigate('/cart')}
        updatingItemId={updatingMiniCartId}
      />
    </div>
  );
}

export default Shop;