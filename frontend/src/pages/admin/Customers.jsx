
import { useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Search,
  RefreshCw,
  ShieldCheck,
  ShieldBan,
  Mail,
  Phone,
  CalendarDays,
  UserRound,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import adminService from '../../services/adminService';

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'C';

export default function Customers() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    setLoading(true);

    try {
      const data = await adminService.getCustomers({
        limit: 100,
        search: search.trim() || undefined,
      });

      setItems(data?.users || data?.data?.users || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not load customers',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();

    return items.filter((user) => {
      const matchesSearch =
        !term ||
        `${user.name || ''} ${user.email || ''} ${user.phone || ''}`
          .toLowerCase()
          .includes(term);

      const matchesStatus =
        filter === 'all' ||
        (filter === 'active' && !user.isBlocked) ||
        (filter === 'blocked' && user.isBlocked);

      return matchesSearch && matchesStatus;
    });
  }, [items, search, filter]);

  const activeCount = items.filter((user) => !user.isBlocked).length;
  const blockedCount = items.filter((user) => user.isBlocked).length;

  const toggleStatus = async (user) => {
    setUpdatingId(user._id);

    try {
      const data = await adminService.updateCustomerStatus(
        user._id,
        !user.isBlocked,
      );

      setItems((current) =>
        current.map((item) =>
          item._id === user._id
            ? { ...item, isBlocked: !user.isBlocked }
            : item,
        ),
      );

      toast.success(
        data.message ||
          (user.isBlocked ? 'Customer unblocked' : 'Customer blocked'),
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not update customer',
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f6f3] p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a37547]">
            Customer management
          </p>

          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#29231f] sm:text-4xl">
            Customers
          </h1>

          <p className="mt-2 text-sm text-[#858078]">
            View and manage your registered store customers.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#e9e4dc] bg-white px-4 py-3 text-sm font-medium text-[#514940] shadow-sm transition hover:border-[#a37547] hover:text-[#a37547] disabled:opacity-50 sm:self-center"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)] transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Total customers
            </p>

            <div className="rounded-lg bg-[#f5eee6] p-2.5">
              <Users className="h-5 w-5 text-[#a37547]" />
            </div>
          </div>

          <p className="mt-4 font-serif text-3xl font-semibold text-[#29231f]">
            {items.length}
          </p>

          <p className="mt-1 text-xs text-[#999188]">
            Registered customers
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)] transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Active customers
            </p>

            <div className="rounded-lg bg-emerald-50 p-2.5">
              <UserCheck className="h-5 w-5 text-emerald-700" />
            </div>
          </div>

          <p className="mt-4 font-serif text-3xl font-semibold text-[#29231f]">
            {activeCount}
          </p>

          <p className="mt-1 text-xs text-[#999188]">
            Accounts in good standing
          </p>
        </div>

        <div className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_15px_rgba(41,35,31,0.03)] transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Blocked customers
            </p>

            <div className="rounded-lg bg-red-50 p-2.5">
              <UserX className="h-5 w-5 text-red-600" />
            </div>
          </div>

          <p className="mt-4 font-serif text-3xl font-semibold text-[#29231f]">
            {blockedCount}
          </p>

          <p className="mt-1 text-xs text-[#999188]">
            Restricted accounts
          </p>
        </div>
      </div>

      {/* Customer table */}
      <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_15px_rgba(41,35,31,0.03)]">

        {/* Table header and filters */}
        <div className="flex flex-col gap-5 border-b border-[#eee9e2] p-5 sm:p-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a37547]">
              Customer directory
            </p>

            <h2 className="mt-1 font-serif text-xl font-semibold text-[#29231f]">
              All customers
            </h2>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

            {/* Search */}
            <div className="relative w-full lg:max-w-md">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999188]" />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email or phone..."
                className="w-full rounded-lg border border-[#e9e4dc] bg-[#fdfcfb] py-3 pl-10 pr-4 text-sm text-[#29231f] outline-none transition placeholder:text-[#aaa39a] focus:border-[#a37547] focus:ring-2 focus:ring-[#a37547]/10"
              />
            </div>

            {/* Status filters */}
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'all', label: 'All customers' },
                { value: 'active', label: 'Active' },
                { value: 'blocked', label: 'Blocked' },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  className={`rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
                    filter === option.value
                      ? 'bg-[#29231f] text-white shadow-sm'
                      : 'border border-[#e9e4dc] bg-white text-[#777067] hover:border-[#a37547] hover:text-[#a37547]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">

            <thead className="bg-[#faf9f7] text-[10px] font-semibold uppercase tracking-wider text-[#999188]">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Joined date</th>
                <th className="px-6 py-4">Account status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#eee9e2]">

              {filtered.map((user) => (
                <tr
                  key={user._id}
                  className="transition hover:bg-[#fcfbf9]"
                >

                  {/* Customer profile picture */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">

                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e9e4dc] bg-[#f5eee6] font-serif text-sm font-semibold text-[#a37547] shadow-sm">

                        {/* Initials fallback */}
                        <span>
                          {getInitials(user.name)}
                        </span>

                        {/* Profile picture */}
                        {user.avatar && (
                          <img
                            src={user.avatar}
                            alt={user.name || 'Customer profile'}
                            className="absolute inset-0 h-full w-full rounded-full object-cover"
                            onError={(event) => {
                              event.currentTarget.style.display = 'none';
                            }}
                          />
                        )}
                      </div>

                      <div>
                        <p className="font-semibold text-[#29231f]">
                          {user.name || 'Unnamed customer'}
                        </p>

                        <p className="mt-0.5 text-xs text-[#999188]">
                          Customer account
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Contact */}
                  <td className="px-6 py-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[#514940]">
                        <Mail
                          size={13}
                          className="shrink-0 text-[#a37547]"
                        />
                        <span>{user.email || '—'}</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#858078]">
                        <Phone
                          size={13}
                          className="shrink-0 text-[#a37547]"
                        />
                        <span>{user.phone || '—'}</span>
                      </div>
                    </div>
                  </td>

                  {/* Joined date */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-[#514940]">
                      <CalendarDays
                        size={14}
                        className="shrink-0 text-[#a37547]"
                      />
                      {formatDate(user.createdAt)}
                    </div>
                  </td>

                  {/* Account status */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                        user.isBlocked
                          ? 'border-red-200 bg-red-50 text-red-700'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          user.isBlocked
                            ? 'bg-red-500'
                            : 'bg-emerald-500'
                        }`}
                      />

                      {user.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>

                  {/* Block / unblock */}
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      disabled={updatingId === user._id}
                      onClick={() => toggleStatus(user)}
                      className={`inline-flex min-w-[105px] items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        user.isBlocked
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                      }`}
                    >
                      {updatingId === user._id ? (
                        <RefreshCw
                          size={14}
                          className="animate-spin"
                        />
                      ) : user.isBlocked ? (
                        <ShieldCheck size={14} />
                      ) : (
                        <ShieldBan size={14} />
                      )}

                      {updatingId === user._id
                        ? 'Updating...'
                        : user.isBlocked
                          ? 'Unblock'
                          : 'Block'}
                    </button>
                  </td>
                </tr>
              ))}

              {/* Empty state */}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f5eee6]">
                      <UserRound className="h-7 w-7 text-[#a37547]" />
                    </div>

                    <h3 className="mt-4 font-serif text-lg font-semibold text-[#29231f]">
                      No customers found
                    </h3>

                    <p className="mt-1 text-sm text-[#858078]">
                      Try changing your search or status filter.
                    </p>
                  </td>
                </tr>
              )}

              {/* Loading state */}
              {loading && (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <div className="flex items-center justify-center gap-3 text-sm text-[#858078]">
                      <RefreshCw className="h-5 w-5 animate-spin text-[#a37547]" />
                      Loading customers...
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col justify-between gap-2 border-t border-[#eee9e2] bg-[#faf9f7] px-6 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-[#858078]">
            Showing{' '}
            <span className="font-semibold text-[#29231f]">
              {filtered.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-[#29231f]">
              {items.length}
            </span>{' '}
            customers
          </p>

          <p className="text-xs text-[#999188]">
            MAISON · Customer management
          </p>
        </div>
      </section>
    </div>
  );
}
