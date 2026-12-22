
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  UserRound,
  MapPin,
  Package,
  Heart,
  LogOut,
  ArrowUpRight,
  ChevronRight,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../store/api/apiSlice';
import { logoutUser } from '../../store/slices/authSlice';

const getBannerList = (response) => {
  const data = response?.data;

  if (Array.isArray(data?.banners)) return data.banners;
  if (Array.isArray(data?.data?.banners)) return data.data.banners;
  if (Array.isArray(data)) return data;
  if (Array.isArray(response?.banners)) return response.banners;

  return [];
};

const getBannerImage = (banner) => {
  const image = banner?.image;

  if (typeof image === 'string') return image;
  if (image && typeof image === 'object') return image.url || '';

  return banner?.imageUrl || '';
};

function Account() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [banner, setBanner] = useState(null);
  const [avatarError, setAvatarError] = useState(false);
  const [bannerError, setBannerError] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const links = [
    {
      title: 'My Profile',
      description: 'Manage your personal information',
      path: '/profile',
      icon: UserRound,
      number: '01',
    },
    {
      title: 'My Addresses',
      description: 'Manage your delivery addresses',
      path: '/addresses',
      icon: MapPin,
      number: '02',
    },
    {
      title: 'My Orders',
      description: 'Track and view your purchases',
      path: '/my-orders',
      icon: Package,
      number: '03',
    },
    {
      title: 'My Wishlist',
      description: 'Your saved favourites',
      path: '/wishlist',
      icon: Heart,
      number: '04',
    },
  ];

  const loadBanner = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'account' },
      });

      const banners = getBannerList(response);

      const activeBanners = banners
        .filter(
          (item) =>
            item?.isActive !== false && getBannerImage(item).trim(),
        )
        .sort(
          (a, b) =>
            Number(a.sortOrder || 0) - Number(b.sortOrder || 0),
        );

      setBanner(activeBanners[0] || null);
      setBannerError(false);
    } catch (error) {
      console.error('Account banner could not be loaded:', error);
      setBanner(null);
    }
  }, []);

  useEffect(() => {
    loadBanner();
  }, [loadBanner]);

  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatar]);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await dispatch(logoutUser()).unwrap();
      toast.success('You have been logged out successfully.');
      navigate('/login', { replace: true });
    } catch {
      toast.error('Unable to log out. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  const profileImage = user?.avatar || '';
  const bannerImage = getBannerImage(banner);
  const mobileImage = banner?.mobileImage || '';

  const initials = (user?.name || 'M')
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <main className="min-h-screen bg-[#f7f5f1] pb-16 text-[#25231f]">

      {/* PAGE HEADER */}
      <div className="mx-auto w-full max-w-[1500px] px-4 pt-7 sm:px-6 lg:px-10">
        <div className="mb-6 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#999087]">
          <span>MAISON</span>
          <span className="text-[#c7b9a8]">/</span>
          <span className="text-[#a37547]">My Account</span>
        </div>

        {/* HERO BANNER */}
        <section className="relative isolate min-h-[280px] overflow-hidden rounded-3xl border border-[#e8e0d5] bg-[#191816] shadow-[0_20px_55px_rgba(41,35,31,0.13)] sm:min-h-[340px] lg:min-h-[390px]">

          {bannerImage && !bannerError && (
            <picture className="absolute inset-0 -z-10 block h-full w-full">
              {mobileImage && (
                <source
                  media="(max-width: 767px)"
                  srcSet={mobileImage}
                />
              )}
              <img
                src={bannerImage}
                alt={banner?.title || 'MAISON Account'}
                className="h-full w-full object-cover object-center"
                fetchPriority="high"
                onError={() => setBannerError(true)}
              />
            </picture>
          )}

          <div className="absolute inset-0 -z-0 bg-gradient-to-r from-[#191816]/90 via-[#191816]/65 to-[#191816]/20" />

          <div className="pointer-events-none absolute inset-3 rounded-2xl border border-white/20 sm:inset-5" />

          <div className="relative z-10 flex min-h-[280px] flex-col justify-center px-7 py-12 text-white sm:min-h-[340px] sm:px-12 lg:min-h-[390px] lg:px-16">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-10 bg-[#c49a70]" />
              <span className="text-[9px] font-semibold uppercase tracking-[0.4em] text-[#dfc3a3] sm:text-[10px]">
                The MAISON experience
              </span>
            </div>

            <h1 className="max-w-3xl font-serif text-4xl font-light leading-tight sm:text-6xl lg:text-7xl">
              {banner?.title?.trim() || 'Welcome Back'}
            </h1>

            <div className="my-6 h-px w-16 bg-[#c49a70]" />

            <p className="max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              {banner?.subtitle?.trim() ||
                'Your personal space to manage your profile, follow your orders and discover your saved favourites.'}
            </p>

            <div className="mt-7 flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.3em] text-white/75">
              <Sparkles size={14} className="text-[#d2ad86]" />
              Your MAISON membership
            </div>
          </div>
        </section>
      </div>

      {/* ACCOUNT DASHBOARD */}
      <section className="mx-auto w-full max-w-[1500px] px-4 pt-10 sm:px-6 sm:pt-14 lg:px-10">

        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#a37547]">
              Personal space
            </p>
            <h2 className="font-serif text-3xl font-medium text-[#25231f] sm:text-4xl">
              Account Dashboard
            </h2>
            <p className="mt-2 text-sm text-[#888178]">
              Everything you need to manage your MAISON account.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-[#e8e0d5] bg-white px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#8b8176] shadow-sm sm:self-auto">
            <ShieldCheck size={15} className="text-[#a37547]" />
            Customer Account
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(280px,0.78fr)_minmax(0,1.65fr)] xl:gap-9">

          {/* LEFT PROFILE CARD */}
          <aside className="min-w-0">
            <div className="overflow-hidden rounded-3xl border border-[#e8e2d9] bg-white shadow-[0_12px_40px_rgba(37,35,31,0.06)]">

              <div className="h-2 bg-gradient-to-r from-[#8d603b] via-[#c49a70] to-[#8d603b]" />

              <div className="p-6 sm:p-8">
                <div className="flex flex-col items-center text-center">

                  {/* PROFILE PHOTO */}
                  <div className="relative mb-5 h-28 w-28 overflow-hidden rounded-full border-[5px] border-[#f3eee7] bg-[#29231f] shadow-[0_8px_25px_rgba(41,35,31,0.16)]">
                    {profileImage && !avatarError ? (
                      <img
                        src={profileImage}
                        alt={user?.name || 'Customer profile'}
                        className="h-full w-full object-cover"
                        onError={() => setAvatarError(true)}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-serif text-4xl text-[#d8b58d]">
                        {user?.name ? initials : <UserRound size={42} />}
                      </div>
                    )}
                  </div>

                  <span className="rounded-full bg-[#f5efe7] px-4 py-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#a37547]">
                    Signed in as
                  </span>

                  <h3 className="mt-4 break-words font-serif text-3xl font-medium text-[#25231f]">
                    {user?.name || 'Maison Customer'}
                  </h3>

                  <p className="mt-2 max-w-full break-all text-sm text-[#898177]">
                    {user?.email || 'Your account email'}
                  </p>
                </div>

                <div className="my-7 h-px bg-[#eeeae3]" />

                <div className="rounded-2xl border border-[#eee8df] bg-[#faf9f6] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f0e6da] text-[#a37547]">
                      <ShieldCheck size={22} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#29231f]">
                        Your account
                      </p>
                      <p className="mt-1 text-[11px] leading-5 text-[#91897f]">
                        Personal information and orders
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  to="/profile"
                  className="mt-5 flex w-full items-center justify-between rounded-xl border border-[#e8e0d5] bg-white px-5 py-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#6e6256] transition hover:border-[#a37547] hover:bg-[#faf7f2] hover:text-[#a37547]"
                >
                  Edit Profile
                  <ArrowUpRight size={17} />
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="mt-3 flex w-full items-center justify-center gap-3 rounded-xl bg-[#25231f] px-6 py-4 text-[10px] font-bold uppercase tracking-[0.22em] text-white shadow-[0_8px_20px_rgba(37,35,31,0.14)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#a37547] hover:shadow-[0_12px_25px_rgba(163,117,71,0.22)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut size={17} />
                  {loggingOut ? 'Logging out...' : 'Log Out'}
                </button>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#e8e0d5] bg-white p-5 text-center shadow-sm">
              <p className="font-serif text-2xl italic text-[#a37547]">
                MAISON
              </p>
              <p className="mt-1 text-[9px] font-semibold tracking-[0.35em] text-[#a39b91]">
                PREMIUM COLLECTION
              </p>
            </div>
          </aside>

          {/* RIGHT DASHBOARD LINKS */}
          <div className="min-w-0">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#a37547]">
                  Account services
                </p>
                <h3 className="mt-2 font-serif text-2xl font-medium text-[#29231f] sm:text-3xl">
                  Manage Your Account
                </h3>
              </div>
              <span className="hidden rounded-full border border-[#e8e0d5] bg-white px-4 py-2 text-[9px] font-semibold tracking-wider text-[#91897f] sm:block">
                04 SERVICES
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {links.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="group relative flex min-h-[170px] flex-col justify-between overflow-hidden rounded-2xl border border-[#e8e2d9] bg-white p-6 shadow-[0_7px_25px_rgba(37,35,31,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#c7a17e] hover:shadow-[0_18px_35px_rgba(37,35,31,0.09)]"
                  >
                    <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full border border-[#a37547]/10 transition-transform duration-500 group-hover:scale-125" />

                    <div className="relative flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f4eee6] text-[#a37547] transition-all duration-300 group-hover:bg-[#a37547] group-hover:text-white">
                        <Icon size={23} strokeWidth={1.8} />
                      </div>

                      <span className="text-[10px] font-bold tracking-widest text-[#c2b8ac]">
                        {item.number}
                      </span>
                    </div>

                    <div className="relative mt-7 flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold tracking-wide text-[#29231f] transition-colors group-hover:text-[#a37547]">
                          {item.title}
                        </h4>
                        <p className="mt-2 text-xs leading-5 text-[#91897f]">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#eee8df] text-[#a37547] transition-all duration-300 group-hover:border-[#a37547] group-hover:bg-[#a37547] group-hover:text-white">
                        <ArrowUpRight size={17} />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

           {/* SUPPORT CARD */}
<Link
  to="/contact"
  className="mt-6 flex items-center gap-4 rounded-2xl border border-[#e8e0d5] bg-[#f1ebe2] p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#a37547] hover:shadow-md sm:p-6"
>
  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#a37547] shadow-sm">
    <ShoppingBag size={22} />
  </div>

  <div className="min-w-0 flex-1">
    <p className="text-sm font-bold text-[#29231f]">
      Need assistance?
    </p>
    <p className="mt-1 text-xs leading-5 text-[#81796f]">
      Our team is always happy to help with your MAISON experience.
    </p>
  </div>

  <ChevronRight size={21} className="shrink-0 text-[#a37547]" />
</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Account;
