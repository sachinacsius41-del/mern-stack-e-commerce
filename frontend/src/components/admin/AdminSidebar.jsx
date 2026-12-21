
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  MessageSquare,
  Image,
  Settings,
  BarChart3,
  Menu,
  X,
  LogOut,
  Store,
  ChevronRight,
  TicketPercent,
  Boxes,
  Mail,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../../store/slices/authSlice';

const navigation = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', path: '/admin/products', icon: Package },
  { label: 'Categories', path: '/admin/categories', icon: Tags },
  { label: 'Inventory', path: '/admin/inventory', icon: Boxes },
  { label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
  { label: 'Customers', path: '/admin/customers', icon: Users },
  { label: 'Reviews', path: '/admin/reviews', icon: MessageSquare },
  { label: 'Coupons', path: '/admin/coupons', icon: TicketPercent },
  { label: 'Banners', path: '/admin/banners', icon: Image },
  { label: 'Enquiries', path: '/admin/enquiries', icon: Mail },
  { label: 'Reports', path: '/admin/reports', icon: BarChart3 },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
];

function AdminSidebar({ isOpen = false, onClose = () => {} }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      onClose();
      window.location.href = '/admin/login';
    }
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-neutral-950 text-white transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link to="/admin/dashboard" onClick={onClose}>
            <span className="text-xl font-light tracking-[0.25em]">
              MAISON
            </span>
            <span className="mt-1 block text-[9px] tracking-[0.35em] text-neutral-400">
              ADMINISTRATION
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden"
            aria-label="Close navigation"
          >
            <X size={21} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6">
          <p className="mb-3 px-3 text-[10px] font-medium tracking-[0.2em] text-neutral-500">
            MANAGEMENT
          </p>

          <nav className="space-y-1">
            {navigation.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/admin/dashboard' || path === '/admin/products'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 text-sm transition ${
                    isActive
                      ? 'bg-white text-neutral-950'
                      : 'text-neutral-400 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon size={17} strokeWidth={1.7} />
                <span>{label}</span>
                <ChevronRight size={14} className="ml-auto opacity-50" />
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-white/10 p-5">
          <Link
            to="/"
            onClick={onClose}
            className="mb-4 flex items-center gap-3 px-3 py-2 text-sm text-neutral-400 transition hover:text-white"
          >
            <Store size={17} />
            View Store
          </Link>

          <div className="mb-4 border-t border-white/10 pt-4">
            <p className="text-sm font-medium text-white">
              {user?.name || 'Administrator'}
            </p>
            <p className="mt-1 truncate text-xs text-neutral-500">
              {user?.email || 'Admin account'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-3 py-2 text-sm text-neutral-400 transition hover:text-white"
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
