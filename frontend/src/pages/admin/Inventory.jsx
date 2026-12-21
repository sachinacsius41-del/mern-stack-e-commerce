
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Package,
  Boxes,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Save,
  X,
  TrendingUp,
  Warehouse,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../store/api/apiSlice';

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stockValues, setStockValues] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const load = async () => {
    setLoading(true);

    try {
      const { data } = await api.get('/products', {
        params: { limit: 200 },
      });

      const result = data?.data;
      const products = Array.isArray(result)
        ? result
        : result?.products || data?.products || [];

      setItems(products);
      setStockValues(
        Object.fromEntries(
          products.map((product) => [
            product._id,
            String(product.stock ?? 0),
          ])
        )
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not load inventory'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStock = async (id) => {
    const value = stockValues[id];

    if (value === '' || !Number.isFinite(Number(value)) || Number(value) < 0) {
      toast.error('Please enter a valid stock quantity');
      return;
    }

    if (!Number.isInteger(Number(value))) {
      toast.error('Stock quantity must be a whole number');
      return;
    }

    setSavingId(id);

    try {
      await api.patch(`/products/${id}`, {
        stock: Number(value),
      });

      toast.success('Stock updated successfully');
      await load();
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not update stock'
      );
    } finally {
      setSavingId(null);
    }
  };

  const lowStock = items.filter(
    (product) => Number(product.stock ?? 0) > 0 &&
      Number(product.stock ?? 0) <= 5
  );

  const outOfStock = items.filter(
    (product) => Number(product.stock ?? 0) <= 0
  );

  const totalUnits = items.reduce(
    (total, product) => total + Number(product.stock ?? 0),
    0
  );

  const filteredItems = useMemo(() => {
    return items.filter((product) => {
      const matchesSearch = `${product.name || ''} ${product.sku || ''}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const stock = Number(product.stock ?? 0);

      const matchesFilter =
        filter === 'all' ||
        (filter === 'low' && stock > 0 && stock <= 5) ||
        (filter === 'out' && stock <= 0) ||
        (filter === 'healthy' && stock > 5);

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  const getStockStatus = (stock) => {
    if (stock <= 0) {
      return {
        label: 'Out of stock',
        className: 'bg-red-50 text-red-600',
        dot: 'bg-red-500',
      };
    }

    if (stock <= 5) {
      return {
        label: 'Low stock',
        className: 'bg-amber-50 text-amber-700',
        dot: 'bg-amber-500',
      };
    }

    return {
      label: 'Healthy',
      className: 'bg-green-50 text-green-700',
      dot: 'bg-green-500',
    };
  };

  const isChanged = (product) =>
    String(stockValues[product._id] ?? product.stock ?? 0) !==
    String(product.stock ?? 0);

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f6f3] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#a37547]">
            <span className="h-px w-7 bg-[#a37547]" />
            Stock management
          </div>

          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#29231f] sm:text-4xl">
            Inventory
          </h1>

          <p className="mt-2 text-sm text-[#858078]">
            Monitor product availability and manage stock levels.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#e6dfd5] bg-white px-4 py-3 text-sm font-medium text-[#655d54] shadow-sm transition hover:border-[#a37547] hover:text-[#a37547] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh inventory
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_4px_20px_rgba(41,35,31,0.03)] transition-all hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#928b82]">
                Total products
              </p>
              <h3 className="mt-3 text-3xl font-semibold text-[#29231f]">
                {items.length}
              </h3>
            </div>
            <div className="rounded-xl bg-[#f5eee6] p-3 text-[#a37547]">
              <Package size={23} />
            </div>
          </div>
          <p className="mt-4 text-xs text-[#aaa39a]">
            Products being monitored
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_4px_20px_rgba(41,35,31,0.03)] transition-all hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#928b82]">
                Total units
              </p>
              <h3 className="mt-3 text-3xl font-semibold text-[#29231f]">
                {totalUnits.toLocaleString('en-IN')}
              </h3>
            </div>
            <div className="rounded-xl bg-[#edf3ed] p-3 text-[#668568]">
              <Boxes size={23} />
            </div>
          </div>
          <p className="mt-4 text-xs text-[#aaa39a]">
            Available inventory units
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_4px_20px_rgba(41,35,31,0.03)] transition-all hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#928b82]">
                Low stock
              </p>
              <h3 className="mt-3 text-3xl font-semibold text-[#29231f]">
                {lowStock.length}
              </h3>
            </div>
            <div className="rounded-xl bg-[#fbf2e5] p-3 text-[#bd853e]">
              <AlertTriangle size={23} />
            </div>
          </div>
          <p className="mt-4 text-xs text-[#aaa39a]">
            Products with 1–5 units
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_4px_20px_rgba(41,35,31,0.03)] transition-all hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#928b82]">
                Out of stock
              </p>
              <h3 className="mt-3 text-3xl font-semibold text-[#29231f]">
                {outOfStock.length}
              </h3>
            </div>
            <div className="rounded-xl bg-[#fceeed] p-3 text-[#c46c61]">
              <Warehouse size={23} />
            </div>
          </div>
          <p className="mt-4 text-xs text-[#aaa39a]">
            Products needing restocking
          </p>
        </div>
      </div>

      {/* Inventory Table */}
      <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_4px_24px_rgba(41,35,31,0.04)]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#eeeae4] p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#29231f]">
              Stock overview
            </h2>
            <p className="mt-1 text-xs text-[#999187]">
              Review quantities and update product stock.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex items-center gap-2 rounded-lg border border-[#e9e4dc] bg-[#faf9f7] px-3 focus-within:border-[#a37547] focus-within:ring-2 focus-within:ring-[#a37547]/10 sm:w-64">
              <Search size={16} className="shrink-0 text-[#a49c91]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products or SKU..."
                className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-[#aaa39a]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="text-[#999187] hover:text-[#29231f]"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-[#e9e4dc] bg-[#faf9f7] px-3 py-3 text-sm text-[#655d54] outline-none transition focus:border-[#a37547]"
            >
              <option value="all">All products</option>
              <option value="healthy">Healthy stock</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="bg-[#faf9f7] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#999187]">
                <th className="px-6 py-4">Product</th>
                <th className="px-5 py-4">SKU</th>
                <th className="px-5 py-4">Current stock</th>
                <th className="px-5 py-4">Stock status</th>
                <th className="px-5 py-4">Update quantity</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#f0ede8]">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <RefreshCw
                      size={24}
                      className="mx-auto animate-spin text-[#a37547]"
                    />
                    <p className="mt-3 text-sm text-[#928b82]">
                      Loading inventory...
                    </p>
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f5eee6] text-[#a37547]">
                      <Package size={25} />
                    </div>
                    <h3 className="mt-4 font-medium text-[#29231f]">
                      No products found
                    </h3>
                    <p className="mt-1 text-xs text-[#999187]">
                      Try changing your search or stock filter.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredItems.map((product) => {
                  const stock = Number(product.stock ?? 0);
                  const status = getStockStatus(stock);
                  const changed = isChanged(product);
                  const saving = savingId === product._id;

                  return (
                    <tr
                      key={product._id}
                      className="group transition-colors hover:bg-[#fcfbf9]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#eeeae4] bg-[#f7f5f1]">
                            {product.images?.[0]?.url ? (
                              <img
                                src={product.images[0].url}
                                alt={product.name || 'Product'}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package
                                size={19}
                                className="text-[#b1a99e]"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[190px] truncate font-semibold text-[#29231f]">
                              {product.name}
                            </p>
                            <p className="mt-1 text-[11px] text-[#aaa39a]">
                              {product.category?.name ||
                                product.categoryName ||
                                'General collection'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-md bg-[#f7f5f1] px-2.5 py-1.5 text-xs font-medium text-[#746d64]">
                          {product.sku || '—'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-base font-semibold tabular-nums text-[#29231f]">
                          {stock}
                        </span>
                        <span className="ml-1 text-xs text-[#aaa39a]">
                          units
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold ${status.className}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                          />
                          {status.label}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={stockValues[product._id] ?? 0}
                          onChange={(e) =>
                            setStockValues((previous) => ({
                              ...previous,
                              [product._id]: e.target.value,
                            }))
                          }
                          className={`w-24 rounded-lg border bg-[#faf9f7] px-3 py-2.5 text-sm font-medium text-[#29231f] outline-none transition focus:border-[#a37547] focus:bg-white focus:ring-2 focus:ring-[#a37547]/10 ${
                            changed
                              ? 'border-[#c59c74]'
                              : 'border-[#e9e4dc]'
                          }`}
                        />
                        {changed && (
                          <p className="mt-1 text-[10px] font-medium text-[#a37547]">
                            Unsaved changes
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          disabled={!changed || saving}
                          onClick={() => updateStock(product._id)}
                          className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 ${
                            changed
                              ? 'bg-[#29231f] text-white shadow-sm hover:bg-[#a37547]'
                              : 'cursor-not-allowed bg-[#f3f1ed] text-[#b0a89e]'
                          }`}
                        >
                          {saving ? (
                            <RefreshCw size={14} className="animate-spin" />
                          ) : (
                            <Save size={14} />
                          )}
                          {saving ? 'Saving' : 'Save'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col justify-between gap-2 border-t border-[#eeeae4] bg-[#fcfbf9] px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-[#999187]">
            Showing{' '}
            <span className="font-semibold text-[#29231f]">
              {filteredItems.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-[#29231f]">
              {items.length}
            </span>{' '}
            products
          </p>

          <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#a49c91]">
            <TrendingUp size={13} />
            MAISON · Inventory management
          </div>
        </div>
      </section>
    </div>
  );
}
