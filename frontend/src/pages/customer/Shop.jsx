import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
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

const PRODUCTS_PER_PAGE = 8;

const INITIAL_FILTERS = {
  category: '',
  minPrice: '',
  maxPrice: '',
  inStock: false,
};

// IMAGE HELPERS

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

function getBannerImage(banner) {
  return (
    getImageUrl(banner?.image) ||
    getImageUrl(banner?.imageUrl) ||
    ''
  );
}

// CART HELPERS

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

  return {
    itemId: String(item?._id || item?.id || ''),
    productId: getCartProductId(item),

    name:
      product?.name ||
      product?.title ||
      'Selected product',

    image: getProductImage(product),

    price: Number(
      item?.unitPrice ??
      item?.price ??
      product?.salePrice ??
      product?.price ??
      0
    ),

    quantity: Number(item?.quantity || item?.qty || 1),

    stock: Math.max(
      1,
      Number(
        product?.stock ??
        product?.stockQuantity ??
        item?.stock ??
        99
      )
    ),
  };
}

function Shop() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();

  // REDUX STATE

  const {
    products = [],
    loading,
    pagination,
  } = useSelector((state) => state.products);

  const {
    categories = [],
  } = useSelector((state) => state.categories);

  const {
    items: wishlistItems = [],
  } = useSelector((state) => state.wishlist);

  const {
    items: cartItemsFromStore = [],
  } = useSelector((state) => state.cart);

  const {
    isAuthenticated,
  } = useSelector((state) => state.auth);

  // BANNER STATE

  const [banners, setBanners] = useState([]);
  const [bannerLoading, setBannerLoading] = useState(true);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  // SEARCH AND FILTER STATE

  const [search, setSearch] = useState(
    searchParams.get('search') || ''
  );

  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
    category: searchParams.get('category') || '',
  });

  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  // CART STATE

  const [miniCartItems, setMiniCartItems] = useState([]);
  const [addingProductId, setAddingProductId] = useState('');
  const [updatingMiniCartId, setUpdatingMiniCartId] = useState('');

  const debouncedSearch = useDebounce(search, 450);

  // LOAD SHOP BANNERS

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
            getBannerImage(banner)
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

  // AUTO ROTATE BANNERS

  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = window.setInterval(() => {
      setCurrentBannerIndex(
        (current) => (current + 1) % banners.length
      );
    }, 6000);

    return () => window.clearInterval(interval);
  }, [banners.length]);

  // LOAD CATEGORIES

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // LOAD PRODUCTS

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

  // DERIVED VALUES

  const wishlistIds = wishlistItems.map((item) =>
    String(
      item.product?._id ||
      item.product ||
      item._id
    )
  );

  const totalProducts = Number(
    pagination?.total ?? products.length
  );

  const totalPages = Math.max(
    1,
    Number(
      pagination?.totalPages ||
      pagination?.pages ||
      Math.ceil(totalProducts / PRODUCTS_PER_PAGE) ||
      1
    )
  );

  const selectedCategory = categories.find(
    (category) =>
      String(category._id) === String(filters.category)
  );

  const hasActiveFilters =
    Boolean(filters.category) ||
    Boolean(filters.minPrice) ||
    Boolean(filters.maxPrice) ||
    Boolean(filters.inStock);

  const currentBanner = banners[currentBannerIndex];

  // FILTER HANDLERS

  const handleFilterChange = (nextFilters) => {
    setFilters(nextFilters);
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters({ ...INITIAL_FILTERS });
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

  // ADD TO CART

  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      toast.error('Please login to add products to your bag.');
      return;
    }

    const productId = String(
      product?._id || product?.id || ''
    );

    if (!productId || addingProductId) return;

    try {
      setAddingProductId(productId);

      await dispatch(
        addCartItem({
          productId,
          quantity: 1,
        })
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
        (item) => item.productId === productId
      );

      if (!addedItemExists) {
        mappedItems.push({
          itemId: '',
          productId,
          name: product?.name || product?.title || 'Selected product',
          image: getProductImage(product),

          price: Number(
            product?.salePrice ?? product?.price ?? 0
          ),

          quantity: 1,

          stock: Math.max(
            1,
            Number(
              product?.stock ??
              product?.stockQuantity ??
              99
            )
          ),
        });
      }

      setMiniCartItems(mappedItems);
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to add product.'
      );
    } finally {
      setAddingProductId('');
    }
  };

  // MINI CART QUANTITY

  const handleMiniCartQuantity = async (itemId, change) => {
    const selectedItem = miniCartItems.find(
      (item) => item.itemId === itemId
    );

    if (!selectedItem?.itemId || updatingMiniCartId) return;

    const nextQuantity =
      Number(selectedItem.quantity || 1) + change;

    if (nextQuantity < 1 || nextQuantity > selectedItem.stock) {
      return;
    }

    try {
      setUpdatingMiniCartId(itemId);

      await dispatch(
        updateCartItem({
          itemId,
          quantity: nextQuantity,
        })
      ).unwrap();

      setMiniCartItems((current) =>
        current.map((item) =>
          item.itemId === itemId
            ? { ...item, quantity: nextQuantity }
            : item
        )
      );
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to update quantity.'
      );
    } finally {
      setUpdatingMiniCartId('');
    }
  };

  // WISHLIST

  const handleWishlist = async (product) => {
    if (!isAuthenticated) {
      toast.error('Please login to use your wishlist.');
      return;
    }

    const productId = String(
      product?._id || product?.id || ''
    );

    if (!productId) return;

    try {
      if (wishlistIds.includes(productId)) {
        await dispatch(
          removeWishlistItem(productId)
        ).unwrap();

        toast.success('Removed from wishlist.');
      } else {
        await dispatch(
          addWishlistItem(productId)
        ).unwrap();

        toast.success('Added to wishlist.');
      }
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to update wishlist.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#24211d]">
      <div className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10">

        {/* BREADCRUMB */}

        <div className="mb-5 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#999087]">
          <span>MAISON</span>
          <span>/</span>
          <span className="text-[#8f623b]">Shop</span>
        </div>

        {/* SHOP BANNER */}

        {!bannerLoading && currentBanner && (
          <section className="relative mb-8 min-h-[280px] overflow-hidden rounded-2xl border border-[#e8e0d5] bg-[#29231f] shadow-[0_12px_35px_rgba(37,31,25,0.08)] sm:min-h-[340px] lg:min-h-[390px]">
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

            <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/25 sm:inset-5" />

            <div className="relative z-10 flex min-h-[280px] flex-col justify-center px-8 py-12 text-white sm:min-h-[340px] sm:px-14 lg:min-h-[390px] lg:px-20">
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-9 bg-[#d0a77c]" />

                <span className="text-[9px] font-medium uppercase tracking-[0.35em] text-white/85">
                  The MAISON collection
                </span>
              </div>

              <h1 className="max-w-3xl font-serif text-4xl font-light leading-[1.08] tracking-wide sm:text-6xl lg:text-7xl">
                {currentBanner.title}
              </h1>

              <div className="my-5 h-px w-16 bg-[#c49a70]" />

              {currentBanner.subtitle && (
                <p className="max-w-xl text-sm leading-7 text-white/85 sm:text-base">
                  {currentBanner.subtitle}
                </p>
              )}

              <div className="mt-6 flex items-center gap-3">
                <span className="h-px w-7 bg-white/60" />

                <span className="text-[9px] font-medium uppercase tracking-[0.25em] text-white/85">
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

        {/* COLLECTION HEADER */}

        <section className="mb-6 border-b border-[#e9e3da] pb-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

            {/* LEFT — COLLECTION TITLE */}

            <div className="shrink-0">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
                MAISON selection
              </p>

              <h2 className="font-serif text-3xl font-normal leading-tight text-[#24211d] sm:text-4xl">
                {selectedCategory?.name || 'All products'}
              </h2>

              <p className="mt-1.5 text-xs text-[#92897e]">
                {loading
                  ? 'Discovering products...'
                  : `${totalProducts} ${
                      totalProducts === 1 ? 'piece' : 'pieces'
                    } in this collection`}
              </p>
            </div>

            {/* RIGHT — SEARCH, SORT AND CATEGORIES */}

            <div className="flex min-w-0 flex-col gap-2.5 lg:items-end">

              {/* SEARCH AND SORT */}

              <div className="flex w-full items-center gap-2 sm:w-auto">
                <div className="relative min-w-0 flex-1 sm:w-[250px]">
                  <Search
                    size={15}
                    strokeWidth={1.7}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#a37547]"
                  />

                  <input
                    type="search"
                    aria-label="Search products"
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                    placeholder="Search products..."
                    className="h-10 w-full rounded-lg border border-[#e5ded4] bg-white pl-9 pr-9 text-xs text-[#38332d] outline-none transition-colors placeholder:text-[#aaa197] focus:border-[#b99a79] focus:ring-0"
                  />

                  {search && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => {
                        setSearch('');
                        setPage(1);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#968c80] hover:text-[#24211d]"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <select
                  aria-label="Sort products"
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value);
                    setPage(1);
                  }}
                  className="h-10 max-w-[145px] cursor-pointer rounded-lg border border-[#e5ded4] bg-white px-3 text-xs text-[#38332d] outline-none focus:border-[#b99a79] focus:ring-0"
                >
                  <option value="newest">Newest arrivals</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="popular">Most popular</option>
                </select>
              </div>

              {/* CATEGORY SHORTCUTS */}

              {categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
                  <button
                    type="button"
                    onClick={() => handleCategorySelect('')}
                    className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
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
                      className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                        String(filters.category) === String(category._id)
                          ? 'border-[#24211d] bg-[#24211d] text-white'
                          : 'border-[#e6dfd5] bg-white text-[#625b52] hover:border-[#a37547]'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* FILTERS + PRODUCTS — SAME TOP ALIGNMENT */}

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-7 xl:grid-cols-[245px_minmax(0,1fr)]">

         {/* LEFT SIDEBAR — STICKY ON DESKTOP */}

<aside
  className="
    min-w-0
    lg:sticky
    lg:top-[90px]
    lg:self-start
    lg:max-h-[calc(100dvh-110px)]
    lg:overflow-y-auto
    lg:overscroll-contain
    lg:[scrollbar-width:thin]
  "
>
  <ProductFilters
    categories={categories}
    filters={filters}
    onFilterChange={handleFilterChange}
    onReset={handleResetFilters}
  />
</aside>

          {/* PRODUCT GRID */}

          <main
            id="shop-products"
            className="min-w-0 scroll-mt-24"
          >
            {(hasActiveFilters || search) && (
              <div className="mb-3 flex justify-end">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex items-center gap-1.5 text-[11px] font-medium text-[#98734f] transition-colors hover:text-[#24211d]"
                >
                  <X size={12} />
                  Reset selection
                </button>
              </div>
            )}

            <ProductGrid
              products={products}
              loading={loading}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleWishlist}
              wishlistIds={wishlistIds}
            />

            {/* PAGINATION */}

            {!loading && products.length > 0 && totalPages > 1 && (
              <div className="mt-8 border-t border-[#e9e3da] pt-5">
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

      {/* MINI CART */}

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