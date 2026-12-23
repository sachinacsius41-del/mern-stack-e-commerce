
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  MessageSquare,
  MessagesSquare,
  Image,
  Settings,
  BarChart3,
  Menu,
  X,
  LogOut,
  Store,
  ChevronRight,
  ChevronDown,
  TicketPercent,
  Boxes,
  Mail,
  Sparkles,
  UserRound,
  ShieldCheck,
} from 'lucide-react';
import { logoutUser } from '../store/slices/authSlice';

const navigation = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', path: '/admin/products', icon: Package },
  { label: 'Categories', path: '/admin/categories', icon: Tags },
  { label: 'Inventory', path: '/admin/inventory', icon: Boxes },
  { label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
  { label: 'Customers', path: '/admin/customers', icon: Users },
  { label: 'Live Chat', path: '/admin/chat', icon: MessagesSquare },
  { label: 'Reviews', path: '/admin/reviews', icon: MessageSquare },
  { label: 'Coupons', path: '/admin/coupons', icon: TicketPercent },
  { label: 'Banners', path: '/admin/banners', icon: Image },
  { label: 'Enquiries', path: '/admin/enquiries', icon: Mail },
  { label: 'Reports', path: '/admin/reports', icon: BarChart3 },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
];

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      closeSidebar();
      setProfileOpen(false);
      navigate('/admin/login', { replace: true });
    }
  };

  const avatar = (user?.name || 'Administrator').charAt(0).toUpperCase();

  const ProfileAvatar = ({ size = 'h-10 w-10' }) =>
    user?.avatar ? (
      <img
        src={user.avatar}
        alt={user.name || 'Admin'}
        className={`${size} shrink-0 rounded-full border border-[#E8DCCE] object-cover`}
      />
    ) : (
      <div
        className={`${size} flex shrink-0 items-center justify-center rounded-full border border-[#E8DCCE] bg-[#F7F1E9] text-sm font-semibold text-[#A37547]`}
      >
        {avatar}
      </div>
    );

  return (
    <div className="admin-shell min-h-screen bg-[#F7F6F3] text-[#29251F]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-[#29251F]/20 backdrop-blur-[3px] lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-[#EAE5DE] bg-[#FFFEFC] shadow-[5px_0_25px_rgba(40,30,20,0.025)] transition-transform duration-300 ease-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex h-[88px] shrink-0 items-center justify-between border-b border-[#EEEAE4] px-7">
          <Link to="/admin/dashboard" onClick={closeSidebar} className="group">
            <span className="block text-[25px] font-light tracking-[0.3em] text-[#29251F] transition-colors group-hover:text-[#A37547]">
              MAISON
            </span>
            <span className="mt-1 block text-[9px] font-semibold tracking-[0.36em] text-[#A37547]">
              ADMINISTRATION
            </span>
          </Link>

          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Close navigation"
            className="rounded-xl p-2 text-[#91877C] hover:bg-[#F5F1EB] hover:text-[#A37547] lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          <div className="mb-5 flex items-center gap-2.5 px-3">
            <Sparkles size={13} className="text-[#A37547]" />
            <p className="text-[10px] font-bold tracking-[0.2em] text-[#A0968B]">
              STORE MANAGEMENT
            </p>
          </div>

          <nav className="space-y-1">
            {navigation.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/admin/dashboard' || path === '/admin/products'}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `admin-nav-link group relative flex items-center gap-3.5 rounded-xl px-4 py-[12px] text-[13px] font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-[#F5EEE6] text-[#986A43] shadow-[inset_3px_0_0_#A37547]'
                      : 'text-[#797168] hover:translate-x-0.5 hover:bg-[#F8F6F2] hover:text-[#A37547]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      strokeWidth={1.7}
                      className={
                        isActive
                          ? 'text-[#A37547]'
                          : 'text-[#9C948A] group-hover:text-[#A37547]'
                      }
                    />

                    <span>{label}</span>

                    <ChevronRight
                      size={14}
                      className={`ml-auto transition-all ${
                        isActive
                          ? 'text-[#A37547] opacity-100'
                          : 'text-[#A37547] opacity-0 group-hover:opacity-70'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Sidebar footer */}
        <div className="shrink-0 border-t border-[#EEEAE4] bg-[#FCFBF9] p-5">
          <Link
            to="/"
            onClick={closeSidebar}
            className="mb-4 flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-medium text-[#797168] transition hover:bg-[#F3EDE5] hover:text-[#A37547]"
          >
            <Store size={18} />
            View Store
            <ChevronRight size={14} className="ml-auto opacity-60" />
          </Link>

          <Link
            to="/admin/profile"
            onClick={closeSidebar}
            className="group flex items-center gap-3 border-t border-[#EDE8E1] pt-5"
          >
            <ProfileAvatar size="h-10 w-10" />

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-[#39332D] group-hover:text-[#A37547]">
                {user?.name || 'Administrator'}
              </p>

              <p className="mt-1 truncate text-[10px] text-[#A0968B]">
                {user?.email || 'Admin account'}
              </p>

              <p className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-[#A37547]">
                My Profile
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#91877C] transition hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="min-h-screen lg:pl-[270px]">
        {/* Header */}
        <header className="admin-topbar sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#EAE5DE] bg-white/95 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[#EAE5DE] bg-white p-2.5 text-[#6F665C] shadow-sm transition hover:border-[#D4B99D] hover:bg-[#F8F5F0] hover:text-[#A37547] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="text-[9px] font-bold tracking-[0.22em] text-[#A37547]">
                MAISON / ADMIN
              </p>

              <h1 className="mt-1 text-[13px] font-semibold tracking-wide text-[#39332D]">
                Store Management
              </h1>
            </div>
          </div>

          {/* Top-right profile */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((current) => !current)}
              aria-expanded={profileOpen}
              className="flex items-center gap-3 rounded-xl border border-transparent px-2 py-1.5 transition hover:border-[#EAE5DE] hover:bg-[#FCFBF9]"
            >
              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold text-[#39332D]">
                  {user?.name || 'Administrator'}
                </p>

                <p className="mt-1 text-[10px] text-[#A0968B]">
                  Store Administrator
                </p>
              </div>

              <ProfileAvatar size="h-10 w-10" />

              <ChevronDown
                size={15}
                className={`text-[#A0968B] transition ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {profileOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close profile menu"
                  onClick={() => setProfileOpen(false)}
                  className="fixed inset-0 z-40 cursor-default"
                />

                <div className="absolute right-0 top-full z-50 mt-3 w-[270px] overflow-hidden rounded-xl border border-[#EAE5DE] bg-white shadow-[0_12px_40px_rgba(41,35,31,0.12)]">
                  <div className="border-b border-[#EEEAE4] bg-[#FCFBF9] p-4">
                    <div className="flex items-center gap-3">
                      <ProfileAvatar size="h-12 w-12" />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#39332D]">
                          {user?.name || 'Administrator'}
                        </p>

                        <p className="mt-1 truncate text-[11px] text-[#969087]">
                          {user?.email || ''}
                        </p>

                        <span className="mt-1 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-[#A37547]">
                          <ShieldCheck size={11} />
                          Administrator
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-2">
                    <Link
                      to="/admin/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs font-medium text-[#62594F] transition hover:bg-[#F7F4EF] hover:text-[#A37547]"
                    >
                      <UserRound size={17} />
                      My Profile & Security
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-xs font-medium text-[#62594F] transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <LogOut size={17} />
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="admin-main min-h-[calc(100vh-76px)] p-5 sm:p-7 lg:p-10">
          <Outlet />
        </main>

        <footer className="border-t border-[#EAE5DE] bg-white px-6 py-5 text-center text-[10px] tracking-wide text-[#A0968B]">
          © {new Date().getFullYear()} MAISON. All rights reserved.
        </footer>
      </div>
    </div>
  );
}

export default AdminLayout;
