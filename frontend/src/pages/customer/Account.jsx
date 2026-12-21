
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
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../store/api/apiSlice';
import { logoutUser } from '../../store/slices/authSlice';

const getBannerList = (response) => {
  if (Array.isArray(response?.data?.banners)) {
    return response.data.banners;
  }

  if (Array.isArray(response?.banners)) {
    return response.banners;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  return [];
};

const getBannerImage = (banner) => {
  if (typeof banner?.image === 'string') {
    return banner.image;
  }

  if (banner?.image && typeof banner.image === 'object') {
    return banner.image.url || '';
  }

  return banner?.imageUrl || '';
};

function Account() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [banner, setBanner] = useState(null);

  const links = [
    {
      title: 'My Profile',
      description: 'Manage your personal information',
      path: '/profile',
      icon: UserRound,
    },
    {
      title: 'My Addresses',
      description: 'Manage your delivery addresses',
      path: '/addresses',
      icon: MapPin,
    },
    {
      title: 'My Orders',
      description: 'Track and view your purchases',
      path: '/my-orders',
      icon: Package,
    },
    {
      title: 'My Wishlist',
      description: 'Your saved favourites',
      path: '/wishlist',
      icon: Heart,
    },
  ];

  const loadBanner = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'account' },
      });

      const bannerList = getBannerList(response);

      const activeBanners = bannerList
        .filter(
          (item) =>
            item?.isActive !== false &&
            getBannerImage(item).trim(),
        )
        .sort(
          (a, b) =>
            Number(a.sortOrder || 0) - Number(b.sortOrder || 0),
        );

      setBanner(activeBanners[0] || null);
    } catch (error) {
      console.error('Account banner could not be loaded:', error);
      setBanner(null);
    }
  }, []);

  useEffect(() => {
    loadBanner();

    const handleFocus = () => {
      loadBanner();
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadBanner();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [loadBanner]);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();

      toast.success('You have been logged out successfully.');
      navigate('/login', { replace: true });
    } catch {
      toast.error('Unable to log out. Please try again.');
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#faf9f6] text-[#25231f]">

      {/* DYNAMIC ACCOUNT HERO BANNER */}
      <div className="mx-auto w-full max-w-[1500px] px-4 pb-7 pt-7 sm:px-6 sm:pb-10 sm:pt-10 lg:px-10">
        <div className="mb-6 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#999087]">
          <span>MAISON</span>
          <span>/</span>
          <span className="text-[#8f623b]">My Account</span>
        </div>

        <section className="relative mx-auto min-h-[340px] w-full max-w-[1420px] overflow-hidden rounded-2xl border border-[#e8e0d5] bg-[#191816] shadow-[0_18px_50px_rgba(37,31,25,0.10)] sm:min-h-[410px] lg:min-h-[470px]">

          {banner && getBannerImage(banner) && (
            <picture className="absolute inset-0 block">
              {banner.mobileImage && (
                <source
                  media="(max-width: 767px)"
                  srcSet={banner.mobileImage}
                />
              )}

              <img
                src={getBannerImage(banner)}
                alt={banner.title || 'MAISON Account'}
                className="h-full w-full object-cover object-center"
                fetchPriority="high"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </picture>
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" />

          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/25 sm:inset-5" />

          <div className="relative z-10 flex min-h-[340px] flex-col justify-center px-8 py-16 text-white sm:min-h-[410px] sm:px-14 lg:min-h-[470px] lg:px-20">

            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#d0a77c]" />

              <span className="text-[9px] font-medium uppercase tracking-[0.45em] text-white/85 sm:text-[10px]">
                The MAISON experience
              </span>
            </div>

            <h1 className="max-w-3xl font-serif text-5xl font-light leading-[1.08] tracking-wide sm:text-6xl lg:text-8xl">
              {banner?.title?.trim() || 'My Account'}
            </h1>

            <div className="my-7 h-px w-16 bg-[#c49a70]" />

            <p className="max-w-xl text-sm leading-7 text-white/85 sm:text-base">
              {banner?.subtitle?.trim() ||
                'Welcome to your personal space. Manage your account, keep track of your orders and discover your saved pieces.'}
            </p>

            <div className="mt-9 flex items-center gap-3">
              <span className="h-px w-7 bg-white/60" />

              <span className="text-[9px] font-medium uppercase tracking-[0.3em] text-white/85">
                YOUR MAISON MEMBERSHIP
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* ACCOUNT CONTENT */}
      <section className="mx-auto max-w-5xl px-5 py-14 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.5fr]">

          {/* PROFILE CARD */}
          <div>
            <div className="border border-[#e8e2d9] bg-white p-7 shadow-[0_12px_40px_rgba(37,35,31,0.04)] md:p-9">

              <div className="flex h-16 w-16 items-center justify-center bg-[#f3eee7] text-[#a37547]">
                <UserRound size={32} strokeWidth={2.7} />
              </div>

              <p className="mt-8 text-[10px] font-semibold tracking-[0.25em] text-[#a37547]">
                SIGNED IN AS
              </p>

              <h2 className="mt-3 break-words font-serif text-3xl font-medium">
                {user?.name || 'Maison Customer'}
              </h2>

              <p className="mt-3 break-all text-sm text-[#827c73]">
                {user?.email || 'Your account email'}
              </p>

              <div className="my-8 h-px bg-[#eeeae3]" />

              <div className="flex items-center gap-3">
                <ShieldCheck
                  size={23}
                  strokeWidth={2.7}
                  className="shrink-0 text-[#a37547]"
                />

                <div>
                  <p className="text-xs font-semibold">
                    Your account
                  </p>
                  <p className="mt-1 text-[11px] text-[#999188]">
                    Personal information and orders
                  </p>
                </div>
              </div>

              {/* LOGOUT BUTTON */}
              <button
                type="button"
                onClick={handleLogout}
                className="group mt-9 flex w-full items-center justify-center gap-3 border border-[#25231f] bg-[#25231f] px-6 py-4 text-[10px] font-bold tracking-[0.25em] text-white transition-all duration-300 hover:-translate-y-1 hover:border-[#a37547] hover:bg-[#a37547] hover:shadow-[0_12px_25px_rgba(163,117,71,0.22)]"
              >
                <LogOut size={19} strokeWidth={2.7} />
                LOG OUT
              </button>
            </div>

            <p className="mt-6 text-center font-serif text-2xl italic text-[#a37547]">
              MAISON
            </p>

            <p className="mt-1 text-center text-[9px] tracking-[0.35em] text-[#a39b91]">
              PREMIUM COLLECTION
            </p>
          </div>

          {/* ACCOUNT LINKS */}
          <div>
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="mb-3 text-[10px] font-semibold tracking-[0.3em] text-[#a37547]">
                  ACCOUNT SETTINGS
                </p>

                <h2 className="font-serif text-3xl font-light md:text-4xl">
                  Your dashboard
                </h2>
              </div>

              <span className="hidden text-[10px] tracking-[0.2em] text-[#a39b91] sm:block">
                04 SERVICES
              </span>
            </div>

            <div className="space-y-3">
              {links.map((item, index) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="group flex items-center gap-5 border border-[#e8e2d9] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#c7a17e] hover:shadow-[0_12px_30px_rgba(37,35,31,0.06)] md:p-6"
                  >
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#f3eee7] text-[#a37547] transition-all duration-300 group-hover:bg-[#a37547] group-hover:text-white">
                      <Icon size={26} strokeWidth={2.7} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[9px] font-semibold tracking-[0.2em] text-[#b0a79d]">
                        0{index + 1}
                      </p>

                      <h3 className="mt-1 text-sm font-semibold tracking-wide text-[#25231f] transition-colors group-hover:text-[#a37547]">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs text-[#999188]">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#eeeae3] text-[#a37547] transition-all duration-300 group-hover:border-[#a37547] group-hover:bg-[#a37547] group-hover:text-white">
                      <ArrowUpRight size={20} strokeWidth={2.7} />
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* SUPPORT NOTE */}
            <div className="mt-8 flex items-center gap-4 border border-[#e8e2d9] bg-[#f3eee7] p-5">
              <ShieldCheck
                size={27}
                strokeWidth={2.7}
                className="shrink-0 text-[#a37547]"
              />

              <div>
                <p className="text-xs font-semibold">
                  Your experience matters.
                </p>

                <p className="mt-1 text-xs leading-5 text-[#827c73]">
                  Need assistance? Our team is always happy to help.
                </p>
              </div>

              <ChevronRight
                size={21}
                strokeWidth={2.7}
                className="ml-auto shrink-0 text-[#a37547]"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Account;
