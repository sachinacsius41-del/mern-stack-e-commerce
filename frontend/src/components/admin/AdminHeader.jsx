
import { Menu, Bell, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

function AdminHeader({ onMenuClick }) {
  const user = useSelector((state) => state.auth.user);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-5 sm:px-8">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className="text-neutral-700 transition hover:text-black lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={22} />
        </button>

        <div>
          <h1 className="text-sm font-semibold text-neutral-900">
            Administration
          </h1>
          <p className="hidden text-[10px] text-neutral-500 sm:block">
            Manage your store
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Link
          to="/"
          target="_blank"
          className="hidden items-center gap-2 text-xs text-neutral-500 transition hover:text-black sm:flex"
        >
          View Store
          <ExternalLink size={14} />
        </Link>

        <button
          type="button"
          className="relative text-neutral-500 transition hover:text-black"
          aria-label="Notifications"
        >
          <Bell size={19} />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-xs font-medium text-white">
          {user?.name?.charAt(0)?.toUpperCase() || 'A'}
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
