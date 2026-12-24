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

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80';

function MiniCart({
  items = [],
  onClose,
  onQuantityChange,
  onViewBag,
  updatingItemId = '',
}) {
  const [expanded, setExpanded] = useState(false);

  if (
    !Array.isArray(items) ||
    items.length === 0 ||
    typeof document === 'undefined'
  ) {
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
    <div
      className="
        pointer-events-none fixed inset-0 z-[99999]
        flex items-end justify-center
        px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]
        sm:px-6 sm:pb-6
      "
    >
      <div
        role="region"
        aria-label="Shopping bag preview"
        className="
          pointer-events-auto w-full max-w-xl
          max-h-[85dvh] overflow-y-auto
          overscroll-contain rounded-2xl
          border border-[#e9e4dc] bg-white
          shadow-[0_-12px_55px_rgba(25,24,22,0.18)]
        "
      >
        {/* HEADER */}
        <div
          className="
            flex items-center justify-between gap-2
            border-b border-[#eee9e2] bg-[#f8f6f1]
            px-3 py-2.5 sm:px-5 sm:py-3
          "
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="
                flex h-8 w-8 shrink-0 items-center justify-center
                rounded-full bg-[#a37547] text-white
              "
            >
              <Check size={16} strokeWidth={2.5} />
            </span>

            <div className="min-w-0">
              <p
                className="
                  text-[11px] font-semibold tracking-[0.13em]
                  text-[#29231f]
                "
              >
                ADDED TO YOUR BAG
              </p>

              <p className="mt-0.5 text-xs text-neutral-500">
                {items.length}{' '}
                {items.length === 1 ? 'product' : 'products'}
                {' · '}
                {totalQuantity}{' '}
                {totalQuantity === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close mini cart"
            className="
              flex h-11 w-11 shrink-0 items-center justify-center
              rounded-full text-neutral-500 transition
              hover:bg-white hover:text-neutral-900
              focus-visible:outline-2 focus-visible:outline-[#a37547]
            "
          >
            <X size={19} />
          </button>
        </div>

        {/* PRODUCTS */}
        <div
          className={`
            divide-y divide-[#f0ece6]
            ${expanded ? 'max-h-[42dvh] overflow-y-auto' : ''}
          `}
        >
          {visibleItems.map((item) => {
            const isUpdating =
              Boolean(item.itemId) &&
              updatingItemId === item.itemId;

            const quantity = Number(item.quantity || 1);
            const stock = Number(item.stock);
            const itemSubtotal = Number(item.price || 0) * quantity;

            const maxReached =
              item.stock != null &&
              Number.isFinite(stock) &&
              quantity >= stock &&
              !item.allowBackorder;

            return (
              <div
                key={item.itemId || item.productId}
                className="
                  flex items-start gap-3
                  p-3 sm:gap-5 sm:p-5
                "
              >
                <div
                  className="
                    h-[84px] w-[68px] shrink-0 overflow-hidden
                    rounded-lg bg-[#f5f3ef]
                    sm:h-24 sm:w-20
                  "
                >
                  <img
                    src={item.image || FALLBACK_IMAGE}
                    alt={item.name || 'Product'}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      if (
                        event.currentTarget.src !== FALLBACK_IMAGE
                      ) {
                        event.currentTarget.src = FALLBACK_IMAGE;
                      }
                    }}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className="
                      line-clamp-2 text-sm font-medium
                      leading-5 text-[#29231f]
                    "
                  >
                    {item.name}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[#a37547]">
                    {formatPrice(item.price)}
                  </p>

                  <div
                    className="
                      mt-3 flex flex-wrap items-center
                      justify-between gap-x-3 gap-y-2
                    "
                  >
                    {/* QUANTITY CONTROLS */}
                    <div
                      className="
                        inline-flex shrink-0 items-center
                        overflow-hidden rounded-lg
                        border border-[#e5dfd6] bg-white
                      "
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onQuantityChange?.(item.itemId, -1)
                        }
                        disabled={
                          isUpdating ||
                          quantity <= 1 ||
                          !item.itemId
                        }
                        aria-label={`Decrease ${item.name} quantity`}
                        className="
                          flex h-11 w-11 items-center justify-center
                          text-[#29231f] transition
                          hover:bg-[#f8f6f1]
                          disabled:cursor-not-allowed disabled:opacity-35
                          sm:h-9 sm:w-9
                        "
                      >
                        <Minus size={16} />
                      </button>

                      <span
                        className="
                          min-w-7 text-center text-sm
                          font-semibold tabular-nums text-[#29231f]
                        "
                        aria-live="polite"
                      >
                        {isUpdating ? (
                          <LoaderCircle
                            size={15}
                            className="mx-auto animate-spin"
                          />
                        ) : (
                          quantity
                        )}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          onQuantityChange?.(item.itemId, 1)
                        }
                        disabled={
                          isUpdating ||
                          maxReached ||
                          !item.itemId
                        }
                        aria-label={`Increase ${item.name} quantity`}
                        className="
                          flex h-11 w-11 items-center justify-center
                          text-[#29231f] transition
                          hover:bg-[#f8f6f1]
                          disabled:cursor-not-allowed disabled:opacity-35
                          sm:h-9 sm:w-9
                        "
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div className="text-right">
                      <p
                        className="
                          text-[10px] font-medium tracking-[0.1em]
                          text-neutral-500
                        "
                      >
                        SUBTOTAL
                      </p>

                      <p
                        className="
                          mt-0.5 text-sm font-semibold
                          tabular-nums text-[#29231f]
                        "
                      >
                        {formatPrice(itemSubtotal)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* EXPAND / COLLAPSE */}
        {items.length > 1 && (
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            aria-expanded={expanded}
            className="
              flex min-h-11 w-full items-center justify-center
              gap-2 border-t border-[#eee9e2]
              px-4 py-2.5 text-[11px] font-semibold
              tracking-[0.12em] text-[#a37547]
              transition hover:bg-[#faf8f5]
            "
          >
            {expanded
              ? 'VIEW LESS'
              : `VIEW MORE (${items.length - 1} MORE)`}

            {expanded ? (
              <ChevronUp size={15} />
            ) : (
              <ChevronDown size={15} />
            )}
          </button>
        )}

        {/* FOOTER */}
        <div
          className="
            flex flex-col gap-3
            border-t border-[#eee9e2]
            bg-[#fcfaf7] px-3 py-3
            sm:flex-row sm:items-center sm:justify-between
            sm:px-5 sm:py-4
          "
        >
          <div
            className="
              flex items-center justify-between gap-3
              sm:block
            "
          >
            <p
              className="
                text-[10px] font-semibold tracking-[0.12em]
                text-neutral-500
              "
            >
              CART SUBTOTAL
            </p>

            <p
              className="
                text-lg font-semibold tabular-nums text-[#29231f]
                sm:mt-0.5
              "
            >
              {formatPrice(subtotal)}
            </p>
          </div>

          {/* MOBILE: STACKED | DESKTOP: SIDE BY SIDE */}
          <div
            className="
              flex flex-col-reverse gap-2
              sm:flex-row sm:items-center sm:gap-3
            "
          >
            <button
              type="button"
              onClick={onClose}
              className="
                inline-flex min-h-11 w-full items-center
                justify-center rounded-lg
                border border-[#e5dfd6] bg-white
                px-4 text-[11px] font-semibold
                tracking-[0.1em] text-[#40342e]
                transition hover:border-[#a37547]
                hover:text-[#a37547]
                sm:w-auto
              "
            >
              CONTINUE SHOPPING
            </button>

            <button
              type="button"
              onClick={onViewBag}
              className="
                inline-flex min-h-11 w-full items-center
                justify-center gap-2 rounded-lg
                bg-[#29231f] px-5 text-xs font-semibold
                tracking-[0.12em] text-white
                transition hover:bg-[#a37547]
                active:scale-[0.98]
                sm:w-auto sm:px-6
              "
            >
              <ShoppingBag size={16} />
              VIEW BAG
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default MiniCart;