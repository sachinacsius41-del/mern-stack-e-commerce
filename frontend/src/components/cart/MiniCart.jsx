  import { useState } from 'react';
  import { createPortal } from 'react-dom';
  import {
    ArrowRight,
    Check,
    LoaderCircle,
    Minus,
    Plus,
    ShoppingBag,
    X,
    ChevronDown,
    ChevronUp,
  } from 'lucide-react';

  function formatPrice(value) {
    return `₹${Number(value || 0).toLocaleString('en-IN')}`;
  }

  function MiniCart({
    items = [],
    onClose,
    onQuantityChange,
    onViewBag,
    updatingItemId = '',
  }) {
    const [expanded, setExpanded] = useState(false);

    if (!Array.isArray(items) || items.length === 0 || typeof document === 'undefined') {
      return null;
    }

    const visibleItems = expanded ? items : items.slice(0, 1);
    const totalQuantity = items.reduce(
      (total, item) => total + Number(item.quantity || 0),
      0,
    );
    const subtotal = items.reduce(
      (total, item) =>
        total + Number(item.price || 0) * Number(item.quantity || 1),
      0,
    );

    return createPortal(
      <div className="pointer-events-none fixed inset-0 z-[99999] flex items-end justify-center px-3 pb-4 sm:px-6 sm:pb-6">
        <div className="pointer-events-auto w-full max-w-xl overflow-hidden rounded-2xl border border-[#e9e4dc] bg-white shadow-[0_-12px_55px_rgba(25,24,22,0.18)]">
          <div className="flex items-center justify-between border-b border-[#eee9e2] bg-[#f8f6f1] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#a37547] text-white">
                <Check size={15} strokeWidth={2.5} />
              </span>
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#29231f]">
                  ADDED TO YOUR BAG
                </p>
                <p className="mt-0.5 text-[10px] text-neutral-500">
                  {items.length} {items.length === 1 ? 'product' : 'products'} · {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'} in your bag
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close mini cart"
              className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 transition hover:bg-white hover:text-neutral-900"
            >
              <X size={17} />
            </button>
          </div>

          <div className={`divide-y divide-[#f0ece6] ${expanded ? 'max-h-[55vh] overflow-y-auto' : ''}`}>
            {visibleItems.map((item) => {
              const isUpdating = updatingItemId === item.itemId;
              const itemSubtotal = Number(item.price || 0) * Number(item.quantity || 1);

              return (
                <div key={item.itemId || item.productId} className="flex gap-3 p-4 sm:gap-5 sm:p-5">
                  <div className="h-[82px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-[#f5f3ef] sm:h-24 sm:w-20">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src =
                          'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80';
                      }}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium leading-5 text-[#29231f]">
                      {item.name}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-[#a37547]">
                      {formatPrice(item.price)}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex h-9 items-center rounded-lg border border-[#e5dfd6] bg-white">
                        <button
                          type="button"
                          onClick={() => onQuantityChange(item.itemId, -1)}
                          disabled={isUpdating || Number(item.quantity) <= 1 || !item.itemId}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="flex h-9 w-9 items-center justify-center text-neutral-700 transition hover:bg-[#f8f6f1] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          {isUpdating ? <LoaderCircle size={14} className="animate-spin" /> : <Minus size={14} />}
                        </button>
                        <span className="min-w-8 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onQuantityChange(item.itemId, 1)}
                          disabled={isUpdating || Number(item.quantity) >= Number(item.stock) || !item.itemId}
                          aria-label={`Increase ${item.name} quantity`}
                          className="flex h-9 w-9 items-center justify-center text-neutral-700 transition hover:bg-[#f8f6f1] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-[9px] tracking-[0.12em] text-neutral-400">SUBTOTAL</p>
                        <p className="mt-0.5 text-sm font-semibold text-[#29231f] tabular-nums">
                          {formatPrice(itemSubtotal)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {items.length > 1 && (
            <button
              type="button"
              onClick={() => setExpanded((current) => !current)}
              className="flex w-full items-center justify-center gap-2 border-t border-[#eee9e2] px-4 py-3 text-[10px] font-semibold tracking-[0.15em] text-[#a37547] transition hover:bg-[#faf8f5]"
            >
              {expanded ? 'VIEW LESS' : `VIEW MORE (${items.length - 1} MORE)`}
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-[#eee9e2] px-4 py-3 sm:px-5">
            <div>
              <p className="text-[9px] tracking-[0.12em] text-neutral-400">CART SUBTOTAL</p>
              <p className="text-sm font-semibold text-[#29231f] tabular-nums">{formatPrice(subtotal)}</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-1 text-[10px] font-semibold tracking-[0.13em] text-neutral-500 transition hover:text-neutral-900"
              >
                CONTINUE SHOPPING
              </button>
            </div>

            <button
              type="button"
              onClick={onViewBag}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#29231f] px-5 text-[10px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#a37547] sm:px-6"
            >
              <ShoppingBag size={15} />
              VIEW BAG
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>,
      document.body,
    );
  }

  export default MiniCart;
