
import { useEffect, useMemo, useState } from 'react';
import {
  MessageSquare,
  Mail,
  Phone,
  Search,
  RefreshCw,
  Send,
  CheckCircle2,
  MessageCircle,
  X,
  UserRound,
  CalendarDays,
  ArrowUpRight,
  Inbox,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import contactService from '../../services/contactService';

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'C';

const getStatus = (item) =>
  String(item.status || 'new').toLowerCase();

const getStatusStyle = (status) => {
  if (['replied', 'resolved', 'completed'].includes(status)) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-100';
  }

  if (['pending', 'in-progress', 'processing'].includes(status)) {
    return 'bg-amber-50 text-amber-700 border-amber-100';
  }

  return 'bg-[#f5eee6] text-[#a37547] border-[#ead9c6]';
};

export default function Enquiries() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyingId, setReplyingId] = useState(null);
  const [reply, setReply] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [avatarErrors, setAvatarErrors] = useState({});

  const load = async () => {
    setLoading(true);

    try {
      const data = await contactService.getMessages({ limit: 100 });
    const renderAvatar = (item) => {
  const avatar = item.avatar || item.profileImageUrl;

  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e9e4dc] bg-[#f5eee6] font-serif text-base font-semibold text-[#a37547] shadow-sm">
      {avatar ? (
        <img
          key={avatar}
          src={avatar}
          alt={`${item.name || 'Customer'} profile`}
          className="h-full w-full object-cover"
          loading="eager"
          referrerPolicy="no-referrer"
          onError={(event) => {
            console.error('Profile image failed:', avatar);
            event.currentTarget.style.display = 'none';
          }}
        />
      ) : (
        getInitials(item.name)
      )}
    </div>
  );
};

      setItems(
        data?.contacts ||
          data?.messages ||
          data?.data?.contacts ||
          data?.data?.messages ||
          [],
      );

      setAvatarErrors({});
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not load enquiries',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submitReply = async (event, id) => {
    event.preventDefault();

    if (!reply.trim()) {
      toast.error('Please enter a reply');
      return;
    }

    setSaving(true);

    try {
      await contactService.replyToMessage(id, reply.trim());

      toast.success('Reply sent successfully');
      setReplyingId(null);
      setReply('');
      await load();
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not send reply',
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.name,
          item.email,
          item.phone,
          item.subject,
          item.message,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query),
          );

      const status = getStatus(item);

      const matchesFilter =
        filter === 'all' ||
        (filter === 'new' && status === 'new') ||
        (filter === 'replied' &&
          ['replied', 'resolved', 'completed'].includes(status));

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  const newCount = items.filter(
    (item) => getStatus(item) === 'new',
  ).length;

  const repliedCount = items.filter((item) =>
    ['replied', 'resolved', 'completed'].includes(getStatus(item)),
  ).length;

  const inputClass =
    'w-full rounded-lg border border-[#e9e4dc] bg-[#fdfcfb] px-4 py-3 text-sm text-[#29231f] outline-none transition placeholder:text-[#aaa39a] focus:border-[#a37547] focus:ring-2 focus:ring-[#a37547]/10';

  const renderAvatar = (item) => {
    const avatar = item.avatar || item.profileImageUrl;
    const hasError = avatarErrors[item._id];

    return (
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e9e4dc] bg-[#f5eee6] font-serif text-base font-semibold text-[#a37547] shadow-sm">
        <span>{getInitials(item.name)}</span>

        {avatar && !hasError && (
          <img
            src={avatar}
            alt={`${item.name || 'Customer'} profile`}
            className="absolute inset-0 h-full w-full rounded-full object-cover"
            loading="lazy"
            onError={() =>
              setAvatarErrors((current) => ({
                ...current,
                [item._id]: true,
              }))
            }
          />
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen space-y-7 bg-[#f7f6f3] p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a37547]">
            Customer Communication
          </p>

          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#29231f] sm:text-4xl">
            Enquiries
          </h1>

          <p className="mt-2 text-sm text-[#858078]">
            Manage customer messages and respond to enquiries.
          </p>
        </div>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#e5ded3] bg-white px-4 py-3 text-sm font-medium text-[#51483f] shadow-sm transition hover:border-[#a37547] hover:text-[#a37547] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: 'Total Enquiries',
            value: items.length,
            icon: MessageSquare,
            detail: 'All customer messages',
          },
          {
            label: 'New Enquiries',
            value: newCount,
            icon: Inbox,
            detail: 'Awaiting a response',
          },
          {
            label: 'Replied',
            value: repliedCount,
            icon: CheckCircle2,
            detail: 'Successfully responded',
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-[#eae5dc] bg-white p-5 shadow-[0_3px_14px_rgba(41,35,31,0.035)] transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#858078]">
                    {stat.label}
                  </p>

                  <h3 className="mt-2 text-3xl font-semibold text-[#29231f]">
                    {stat.value}
                  </h3>
                </div>

                <div className="rounded-xl bg-[#f5eee6] p-3 text-[#a37547]">
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-3 text-xs text-[#a09a91]">
                {stat.detail}
              </p>
            </div>
          );
        })}
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#eae5dc] bg-white p-4 shadow-[0_3px_14px_rgba(41,35,31,0.035)] sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#aaa39a]"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email, subject or message..."
            className={`${inputClass} pl-10`}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { label: 'All', value: 'all' },
            { label: 'New', value: 'new' },
            { label: 'Replied', value: 'replied' },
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

      {/* Enquiry list */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a37547]">
              Inbox
            </p>

            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#29231f]">
              Customer Messages
            </h2>
          </div>

          <span className="rounded-full border border-[#e9e4dc] bg-white px-3 py-1.5 text-xs font-medium text-[#777067]">
            {filteredItems.length} messages
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-xl border border-[#eae5dc] bg-white py-16">
            <RefreshCw
              size={20}
              className="animate-spin text-[#a37547]"
            />
            <span className="ml-3 text-sm text-[#858078]">
              Loading enquiries...
            </span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#dcd4c8] bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f5eee6] text-[#a37547]">
              <MessageSquare size={25} />
            </div>

            <h3 className="mt-4 font-serif text-xl font-semibold text-[#29231f]">
              No enquiries found
            </h3>

            <p className="mt-2 text-sm text-[#858078]">
              {search || filter !== 'all'
                ? 'Try changing your search or filter.'
                : 'Customer messages will appear here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => {
              const status = getStatus(item);
              const isReplying = replyingId === item._id;

              return (
                <article
                  key={item._id}
                  className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-[0_3px_14px_rgba(41,35,31,0.035)] transition hover:shadow-md"
                >
                  <div className="p-5 sm:p-6">

                    {/* Customer information with profile picture */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="flex items-start gap-3">
                        {renderAvatar(item)}

                        <div className="min-w-0">
                          <h3 className="font-serif text-xl font-semibold text-[#29231f]">
                            {item.name || 'Customer'}
                          </h3>

                          <div className="mt-1 flex flex-col gap-1.5 text-xs text-[#858078] sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                            {item.email && (
                              <a
                                href={`mailto:${item.email}`}
                                className="inline-flex items-center gap-1.5 transition hover:text-[#a37547]"
                              >
                                <Mail size={13} />
                                {item.email}
                              </a>
                            )}

                            {item.phone && (
                              <a
                                href={`tel:${item.phone}`}
                                className="inline-flex items-center gap-1.5 transition hover:text-[#a37547]"
                              >
                                <Phone size={13} />
                                {item.phone}
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider ${getStatusStyle(status)}`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {status.replace(/[-_]/g, ' ')}
                      </span>
                    </div>

                    {/* Message */}
                    <div className="mt-5 rounded-lg bg-[#faf9f7] p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-semibold text-[#29231f]">
                          {item.subject || 'Contact Enquiry'}
                        </h4>

                        {item.createdAt && (
                          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#a09a91]">
                            <CalendarDays size={13} />
                            {new Date(item.createdAt).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#69635b]">
                        {item.message || 'No message provided.'}
                      </p>
                    </div>

                    {/* Previous reply */}
                    {item.adminReply && (
                      <div className="mt-4 rounded-lg border border-[#e8dfd3] bg-[#f8f5f0] p-4">
                        <div className="flex items-center gap-2">
                          <MessageCircle
                            size={15}
                            className="text-[#a37547]"
                          />

                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a37547]">
                            Previous Admin Reply
                          </p>
                        </div>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#51483f]">
                          {item.adminReply}
                        </p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee9e1] pt-4">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#aaa39a]">
                        Customer Enquiry
                      </span>

                      <div className="flex flex-wrap gap-2">
                        {item.email && (
                          <a
                            href={`mailto:${item.email}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#e9e4dc] px-4 py-2.5 text-xs font-semibold text-[#51483f] transition hover:border-[#a37547] hover:text-[#a37547]"
                          >
                            <ArrowUpRight size={14} />
                            Email
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setReplyingId(isReplying ? null : item._id);
                            setReply('');
                          }}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#29231f] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#a37547]"
                        >
                          {isReplying ? (
                            <X size={14} />
                          ) : (
                            <Send size={14} />
                          )}

                          {isReplying ? 'Close Reply' : 'Reply by Email'}
                        </button>
                      </div>
                    </div>

                    {/* Reply form */}
                    {isReplying && (
                      <form
                        onSubmit={(event) => submitReply(event, item._id)}
                        className="mt-5 space-y-4 border-t border-[#eee9e1] pt-5"
                      >
                        <div>
                          <label className="text-xs font-semibold text-[#51483f]">
                            Your Reply
                          </label>

                          <textarea
                            required
                            rows={5}
                            maxLength={5000}
                            value={reply}
                            onChange={(event) =>
                              setReply(event.target.value)
                            }
                            placeholder="Write a professional response to the customer..."
                            className={`${inputClass} mt-2 resize-y leading-6`}
                          />

                          <p className="mt-1 text-right text-[10px] text-[#aaa39a]">
                            {reply.length}/5000 characters
                          </p>
                        </div>

                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingId(null);
                              setReply('');
                            }}
                            disabled={saving}
                            className="rounded-lg border border-[#e9e4dc] px-5 py-3 text-xs font-semibold text-[#777067] transition hover:bg-[#f7f6f3] disabled:opacity-50"
                          >
                            Cancel
                          </button>

                          <button
                            type="submit"
                            disabled={saving || !reply.trim()}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#a37547] px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#89603b] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {saving ? (
                              <RefreshCw
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <Send size={15} />
                            )}

                            {saving ? 'Sending Reply...' : 'Send Reply'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
