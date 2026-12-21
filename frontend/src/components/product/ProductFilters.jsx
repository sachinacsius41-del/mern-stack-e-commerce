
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

  const filterContent = (
    <div className="space-y-5">
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[10px] font-semibold tracking-[0.16em] text-[#29251f]">
            CATEGORY
          </h3>
          <span className="text-[10px] text-[#a39a8e]">
            {categories.length} options
          </span>
        </div>

        <div className="max-h-52 space-y-0.5 overflow-y-auto">
          <label className="group flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-xs transition hover:bg-[#f7f5f1]">
            <span className={!filters.category ? 'font-medium text-[#8f623b]' : 'text-[#716a61]'}>
              All categories
            </span>
            <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${
              !filters.category
                ? 'border-[#a37547] bg-[#a37547] text-white'
                : 'border-[#d9d2c8]'
            }`}>
              {!filters.category && <Check size={10} />}
            </span>
            <input
              type="radio"
              name="category"
              checked={!filters.category}
              onChange={() => updateFilter('category', '')}
              className="sr-only"
            />
          </label>

          {categories.map((category) => {
            const selected = String(filters.category) === String(category._id);

            return (
              <label
                key={category._id}
                className={`group flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-xs transition ${
                  selected ? 'bg-[#a37547]/[0.07]' : 'hover:bg-[#f7f5f1]'
                }`}
              >
                <span className={selected ? 'font-medium text-[#8f623b]' : 'text-[#716a61]'}>
                  {category.name}
                </span>
                <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                  selected
                    ? 'border-[#a37547] bg-[#a37547] text-white'
                    : 'border-[#d9d2c8]'
                }`}>
                  {selected && <Check size={10} />}
                </span>
                <input
                  type="radio"
                  name="category"
                  checked={selected}
                  onChange={() => updateFilter('category', category._id)}
                  className="sr-only"
                />
              </label>
            );
          })}
        </div>
      </section>

      <div className="h-px bg-[#eee9e2]" />

      <section>
        <h3 className="mb-3 text-[10px] font-semibold tracking-[0.16em] text-[#29251f]">
          PRICE RANGE
        </h3>

        <div className="grid grid-cols-2 gap-2">
          <label className="min-w-0">
            <span className="mb-1.5 block text-[10px] text-[#948c82]">Minimum</span>
            <div className="flex items-center rounded-md border border-[#e9e4dc] bg-white px-2.5 focus-within:border-[#a37547]">
              <span className="text-xs text-[#948c82]">₹</span>
              <input
                type="number"
                min="0"
                value={filters.minPrice || ''}
                onChange={(event) => updateFilter('minPrice', event.target.value)}
                placeholder="0"
                className="w-full min-w-0 bg-transparent px-1.5 py-2.5 text-xs outline-none"
              />
            </div>
          </label>

          <label className="min-w-0">
            <span className="mb-1.5 block text-[10px] text-[#948c82]">Maximum</span>
            <div className="flex items-center rounded-md border border-[#e9e4dc] bg-white px-2.5 focus-within:border-[#a37547]">
              <span className="text-xs text-[#948c82]">₹</span>
              <input
                type="number"
                min="0"
                value={filters.maxPrice || ''}
                onChange={(event) => updateFilter('maxPrice', event.target.value)}
                placeholder="50000"
                className="w-full min-w-0 bg-transparent px-1.5 py-2.5 text-xs outline-none"
              />
            </div>
          </label>
        </div>
      </section>

      <div className="h-px bg-[#eee9e2]" />

      <section>
        <h3 className="mb-3 text-[10px] font-semibold tracking-[0.16em] text-[#29251f]">
          AVAILABILITY
        </h3>

        <label className="flex cursor-pointer items-center gap-2.5 px-1 py-1">
          <input
            type="checkbox"
            checked={Boolean(filters.inStock)}
            onChange={(event) => updateFilter('inStock', event.target.checked)}
            className="h-3.5 w-3.5 accent-[#a37547]"
          />
          <span className="text-xs text-[#716a61]">
            In-stock products only
          </span>
        </label>
      </section>
    </div>
  );

  return (
    <aside className="mb-5 w-full shrink-0 lg:mb-0">
      <button
        type="button"
        onClick={() => setMobileOpen((value) => !value)}
        aria-expanded={mobileOpen}
        className="flex w-full items-center justify-between border border-[#e9e4dc] bg-white px-4 py-3 text-xs font-semibold tracking-wide text-[#29251f] lg:hidden"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal size={15} className="text-[#a37547]" />
          FILTER PRODUCTS
        </span>
        <ChevronDown
          size={15}
          className={`transition-transform ${mobileOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <div className={`${mobileOpen ? 'mt-2 block' : 'hidden'} border border-[#e9e4dc] bg-white p-4 lg:sticky lg:top-28 lg:mt-0 lg:block`}>
        <div className="mb-5 flex items-center justify-between border-b border-[#eee9e2] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[#29251f]">Filters</h2>
            <p className="mt-0.5 text-[10px] text-[#a39a8e]">Refine your selection</p>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#8f623b] transition hover:text-[#191816]"
          >
            <RotateCcw size={11} />
            RESET
          </button>
        </div>

        {filterContent}

        {mobileOpen && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="mt-4 flex w-full items-center justify-center gap-2 bg-[#191816] px-3 py-2.5 text-xs text-white lg:hidden"
          >
            <X size={13} />
            CLOSE FILTERS
          </button>
        )}
      </div>
    </aside>
  );
}

export default ProductFilters;
