
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, ArrowUpRight } from 'lucide-react';

const DEMO_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85';

function ProductCard({
  product,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
}) {
  const price = Number(product.salePrice ?? product.price ?? 0);
  const originalPrice = Number(product.price ?? 0);
  const stock = Number(product.stock ?? 0);

  const productImage =
    product.images?.[0]?.url ||
    (typeof product.images?.[0] === 'string'
      ? product.images[0]
      : '') ||
    product.image ||
    DEMO_PRODUCT_IMAGE;

  const discount =
    originalPrice > price && originalPrice > 0
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  return (
    <article className="group min-w-0">
      <div className="relative overflow-hidden rounded-xl border border-[#e9e4dc] bg-[#f1eee8] shadow-sm transition duration-300 hover:shadow-xl">
        <Link
          to={`/product/${product._id}`}
          className="block aspect-[3/4] overflow-hidden"
        >
          <img
            src={productImage}
            alt={product.name || 'MAISON product'}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = DEMO_PRODUCT_IMAGE;
            }}
          />
        </Link>

        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-md bg-[#191816] px-3 py-1.5 text-[10px] font-semibold tracking-wider text-white">
            {discount}% OFF
          </span>
        )}

        {stock <= 0 && (
          <span className="absolute bottom-3 left-3 rounded-md bg-white px-3 py-1.5 text-[10px] font-semibold text-[#716a61]">
            SOLD OUT
          </span>
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => onToggleWishlist?.(product)}
          aria-label={
            isWishlisted
              ? 'Remove from wishlist'
              : 'Add to wishlist'
          }
          aria-pressed={isWishlisted}
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full shadow-md transition-all duration-300 hover:scale-110 ${
            isWishlisted
              ? 'bg-white text-red-600'
              : 'bg-white text-[#191816] hover:text-red-600'
          }`}
        >
          <Heart
            size={19}
            strokeWidth={2}
            fill={isWishlisted ? '#dc2626' : 'none'}
            className="transition-colors duration-300"
          />
        </button>

        {/* Add to Bag */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full p-3 transition-transform duration-300 group-hover:translate-y-0 max-sm:static max-sm:translate-y-0 max-sm:bg-white max-sm:p-1.5">
          <button
            type="button"
            onClick={() => onAddToCart?.(product)}
            disabled={stock <= 0}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#191816] px-2 py-1 text-[9px] font-semibold tracking-[0.1em] text-white transition hover:bg-[#8f623b] disabled:cursor-not-allowed disabled:bg-gray-400 sm:h-auto sm:gap-2 sm:px-4 sm:py-3 sm:text-[10px] sm:tracking-[0.15em]"
          >
            <ShoppingBag size={13} className="shrink-0 sm:h-[15px] sm:w-[15px]" />
            {stock > 0 ? 'ADD TO BAG' : 'OUT OF STOCK'}
          </button>
        </div>
      </div>

      {/* Product Information */}
      <div className="px-1 pt-4">
        {product.brand && (
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
            {product.brand}
          </p>
        )}

        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/product/${product._id}`}
            className="line-clamp-2 text-sm font-medium leading-5 text-[#191816] transition hover:text-[#a37547]"
          >
            {product.name}
          </Link>

          <Link
            to={`/product/${product._id}`}
            aria-label={`View ${product.name}`}
            className="shrink-0 text-[#948c82] transition hover:text-[#a37547]"
          >
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[#191816]">
            ₹{price.toLocaleString('en-IN')}
          </span>

          {originalPrice > price && (
            <span className="text-xs text-[#a39a8e] line-through">
              ₹{originalPrice.toLocaleString('en-IN')}
            </span>
          )}

          {discount > 0 && (
            <span className="text-[10px] font-medium text-[#8f623b]">
              Save {discount}%
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
