import { useState } from 'react';
import {
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  Check,
  X,
} from 'lucide-react';

function ProductFilters({
  categories = [],
  filters = {},
  onFilterChange,
  onReset,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const updateFilter = (name, value) => {
    onFilterChange?.({
      ...filters,
      [name]: value,
    });
  };

  const hasActiveFilters = Boolean(
    filters.category ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.inStock
  );

  const renderCategory = (name, value, selected) => (
    <label
      key={value || 'all'}
      className={`group relative flex cursor-pointer items-center justify-between gap-3 rounded-md border px-3 py-2.5 transition-all duration-200 ${
        selected
          ? 'border-[#d8c3aa] bg-[#f5eee5]'
          : 'border-transparent hover:border-[#e9e4dc] hover:bg-[#f8f6f2]'
      }`}
    >
      <span
        className={`text-[12px] leading-relaxed ${
          selected
            ? 'font-semibold text-[#8d623b]'
            : 'font-medium text-[#686158]'
        }`}
      >
        {name}
      </span>

      <span
        className={`flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border transition-colors ${
          selected
            ? 'border-[#a37547] bg-[#a37547] text-white'
            : 'border-[#d6cfc4] bg-white group-hover:border-[#a37547]'
        }`}
      >
        {selected && <Check size={10} strokeWidth={2.5} />}
      </span>

      <input
        type="radio"
        name="category"
        checked={selected}
        onChange={() => updateFilter('category', value)}
        className="sr-only"
      />
    </label>
  );

  return (
    <aside className="mb-4 w-full shrink-0 lg:mb-0">
      {/* MOBILE FILTER TOGGLE */}
      <button
        type="button"
        onClick={() => setMobileOpen((value) => !value)}
        aria-expanded={mobileOpen}
        aria-controls="product-filter-panel"
        className="flex min-h-[46px] w-full items-center justify-between rounded-lg border border-[#e4d9cb] bg-[#f7f3ed] px-4 text-[#29251f] transition-colors hover:border-[#c9a77f] lg:hidden"
      >
        <span className="flex items-center gap-2.5">
          <SlidersHorizontal size={16} className="text-[#a37547]" />
          <span className="text-xs font-semibold tracking-wide">
            Filters
          </span>
        </span>

        <ChevronDown
          size={16}
          className={`text-[#8d623b] transition-transform duration-300 ${
            mobileOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* FILTER PANEL */}
      <div
        id="product-filter-panel"
        className={`${
          mobileOpen ? 'mt-3 block' : 'hidden'
        } rounded-xl border border-[#e9e4dc] bg-white p-4 shadow-[0_4px_20px_rgba(65,48,30,0.04)] sm:p-5 lg:sticky lg:top-28 lg:mt-0 lg:block`}
      >
        {/* HEADER */}
        <div className="mb-5 flex items-center justify-between gap-2 border-b border-[#e9e4dc] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#e8ddcf] bg-[#f7f2eb] text-[#a37547]">
              <SlidersHorizontal size={15} />
            </span>

            <h2 className="text-[15px] font-semibold tracking-tight text-[#29251f]">
              Filters
            </h2>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium text-[#8d623b] transition-colors hover:bg-[#f5eee5]"
            >
              <RotateCcw size={12} />
              Reset
            </button>
          )}
        </div>

        <div className="space-y-5">
          {/* CATEGORY */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#403a33]">
                Category
              </h3>

              <span className="text-[10px] text-[#948c82]">
                {categories.length}
              </span>
            </div>

            <div className="max-h-60 space-y-1 overflow-y-auto pr-1">
              {renderCategory('All categories', '', !filters.category)}

              {categories.map((category) =>
                renderCategory(
                  category.name,
                  category._id,
                  String(filters.category) === String(category._id)
                )
              )}
            </div>
          </section>

          <div className="h-px bg-[#eee9e2]" />

         {/* PRICE RANGE */}
<section>
  <h3 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#403a33]">
    Price range
  </h3>

  <div className="flex items-end gap-2">
    <label className="min-w-0 flex-1">
      <span className="mb-1.5 block text-[11px] text-[#948c82]">
        Min
      </span>

      <div className="flex items-center rounded-md border border-[#e4ded5] bg-[#faf9f6] px-2.5">
        <span className="text-xs text-[#8d623b]">₹</span>

        <input
          type="number"
          min="0"
          value={filters.minPrice ?? ''}
          onChange={(event) =>
            updateFilter('minPrice', event.target.value)
          }
          placeholder="0"
          className="w-full min-w-0 !border-0 !bg-transparent py-2.5 pl-1.5 text-xs text-[#29251f] !outline-none !ring-0 !shadow-none placeholder:text-[#a39a8e] focus:!border-0 focus:!outline-none focus:!ring-0 focus:!shadow-none focus-visible:!outline-none focus-visible:!ring-0"
        />
      </div>
    </label>

    <span className="pb-2.5 text-xs text-[#b6aca0]">
      –
    </span>

    <label className="min-w-0 flex-1">
      <span className="mb-1.5 block text-[11px] text-[#948c82]">
        Max
      </span>

      <div className="flex items-center rounded-md border border-[#e4ded5] bg-[#faf9f6] px-2.5">
        <span className="text-xs text-[#8d623b]">₹</span>

        <input
          type="number"
          min="0"
          value={filters.maxPrice ?? ''}
          onChange={(event) =>
            updateFilter('maxPrice', event.target.value)
          }
          placeholder="50000"
          className="w-full min-w-0 !border-0 !bg-transparent py-2.5 pl-1.5 text-xs text-[#29251f] !outline-none !ring-0 !shadow-none placeholder:text-[#a39a8e] focus:!border-0 focus:!outline-none focus:!ring-0 focus:!shadow-none focus-visible:!outline-none focus-visible:!ring-0"
        />
      </div>
    </label>
  </div>
</section>

          <div className="h-px bg-[#eee9e2]" />

          {/* AVAILABILITY */}
          <section>
            <h3 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#403a33]">
              Availability
            </h3>

            <label className="group flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={Boolean(filters.inStock)}
                onChange={(event) =>
                  updateFilter('inStock', event.target.checked)
                }
                className="sr-only"
              />

              <span
                className={`flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
                  filters.inStock
                    ? 'border-[#a37547] bg-[#a37547] text-white'
                    : 'border-[#d6cfc4] bg-white group-hover:border-[#a37547]'
                }`}
              >
                {filters.inStock && <Check size={12} strokeWidth={2.5} />}
              </span>

              <span className="text-[12px] text-[#686158]">
                In-stock products only
              </span>
            </label>
          </section>
        </div>

        {/* MOBILE CLOSE */}
        {mobileOpen && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="mt-5 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-md bg-[#191816] px-4 text-xs font-medium text-white transition-colors hover:bg-[#a37547] lg:hidden"
          >
            <X size={14} />
            Close filters
          </button>
        )}
      </div>
    </aside>
  );
}

export default ProductFilters;