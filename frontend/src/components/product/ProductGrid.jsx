
import ProductCard from './ProductCard';
import EmptyState from '../common/EmptyState';
import { ShoppingBag } from 'lucide-react';

function ProductGrid({
  products = [],
  loading = false,
  onAddToCart,
  onToggleWishlist,
  wishlistIds = [],
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="min-w-0 animate-pulse">
            <div className="aspect-[3/4] rounded-xl bg-[#eae5dc]" />
            <div className="space-y-3 pt-4">
              <div className="h-2.5 w-1/3 rounded bg-[#eae5dc]" />
              <div className="h-3.5 w-4/5 rounded bg-[#eae5dc]" />
              <div className="h-3 w-1/2 rounded bg-[#eae5dc]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="rounded-2xl border border-[#e9e4dc] bg-white px-5 py-12 shadow-[0_6px_24px_rgba(40,32,22,0.035)] sm:py-16">
        <EmptyState
          icon={ShoppingBag}
          title="No products found"
          description="We couldn't find products matching your selection. Try adjusting your search or filters."
          actionLabel="Explore all products"
          actionLink="/shop"
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-11 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <div
          key={product._id}
          className="min-w-0 animate-[maisonFadeUp_0.45s_ease_both]"
          style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
        >
          <ProductCard
            product={product}
            onAddToCart={onAddToCart}
            onToggleWishlist={onToggleWishlist}
            isWishlisted={wishlistIds.some(
              (id) => String(id) === String(product._id),
            )}
          />
        </div>
      ))}
    </div>
  );
}

export default ProductGrid;
