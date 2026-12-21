
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../../store/api/apiSlice';
import { fetchCurrentUser } from '../../store/slices/authSlice';

function getBannerImage(banner) {
  const image =
    banner?.image?.url ||
    banner?.image ||
    banner?.imageUrl ||
    '';

  return typeof image === 'string' ? image.trim() : '';
}

function getBannerList(response) {
  const data = response?.data;

  const banners = Array.isArray(data?.banners)
    ? data.banners
    : Array.isArray(data?.data?.banners)
      ? data.data.banners
      : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data)
          ? data
          : [];

  return banners
    .filter((banner) => banner?.isActive !== false && getBannerImage(banner))
    .sort(
      (a, b) =>
        (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0)
    );
}

function Profile() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState(null);

  // Fetch Account Page banner
  const fetchBanner = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'account' },
      });

      const banners = getBannerList(response);
      setBanner(banners[0] || null);
    } catch (error) {
      console.error('Failed to fetch profile banner:', error);
      setBanner(null);
    }
  }, []);

  useEffect(() => {
    fetchBanner();

    const handleFocus = () => fetchBanner();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchBanner();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [fetchBanner]);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const submit = async (event) => {
    event.preventDefault();

    setLoading(true);

    try {
      await api.patch('/users/profile', {
        name: form.name,
        phone: form.phone,
      });

      await dispatch(fetchCurrentUser());
      toast.success('Profile updated.');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to update profile.'
      );
    } finally {
      setLoading(false);
    }
  };

  const bannerImage = getBannerImage(banner);
  const mobileImage = getBannerImage({
    image: banner?.mobileImage,
  });

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-5 py-10 sm:px-8 md:py-14">

      <div className="mx-auto max-w-[1100px]">

        {/* Dynamic Account Banner */}
        <section className="relative mb-8 min-h-[220px] overflow-hidden rounded-2xl border border-[#e9e4dc] bg-[#25231f] shadow-[0_15px_45px_rgba(41,35,31,0.08)] sm:min-h-[270px] md:min-h-[310px]">
          {bannerImage && (
            <>
              {mobileImage ? (
                <picture>
                  <source
                    media="(max-width: 767px)"
                    srcSet={mobileImage}
                  />
                  <img
                    src={bannerImage}
                    alt={banner?.title || 'MAISON account'}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </picture>
              ) : (
                <img
                  src={bannerImage}
                  alt={banner?.title || 'MAISON account'}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
            </>
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-[#191816]/90 via-[#191816]/65 to-[#191816]/20" />

          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/20" />

          <div className="relative flex min-h-[220px] items-center px-7 py-10 sm:min-h-[270px] sm:px-12 md:min-h-[310px] md:px-14">
            <div className="max-w-xl text-white">
              <p className="text-[9px] font-semibold tracking-[0.35em] text-[#d8b58d] sm:text-[10px]">
                MAISON / YOUR ACCOUNT
              </p>

              <h1 className="mt-4 font-serif text-3xl font-normal leading-tight sm:text-4xl md:text-5xl">
                {banner?.title || 'My Profile'}
              </h1>

              <p className="mt-3 max-w-md text-xs leading-6 text-white/75 sm:text-sm">
                {banner?.subtitle ||
                  'Manage your personal information and account details.'}
              </p>
            </div>
          </div>
        </section>

        {/* Profile Form */}
        <section className="mx-auto max-w-2xl border border-[#e9e4dc] bg-white p-6 shadow-[0_10px_35px_rgba(41,35,31,0.04)] sm:p-10">

          <div className="mb-8 border-b border-[#eee9e1] pb-6">
            <p className="text-[10px] font-semibold tracking-[0.3em] text-[#a37547]">
              PERSONAL INFORMATION
            </p>

            <h2 className="mt-3 font-serif text-3xl font-normal text-[#191816]">
              Account Details
            </h2>

            <p className="mt-2 text-sm text-[#817b73]">
              Update your information below.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-7">

            <label className="block text-[10px] font-semibold tracking-[0.18em] text-[#817b73]">
              FULL NAME

              <input
                required
                value={form.name}
                onChange={(event) =>
                  setForm({
                    ...form,
                    name: event.target.value,
                  })
                }
                className="mt-3 w-full border-b border-[#e9e4dc] bg-transparent py-3 text-sm text-[#29231f] outline-none transition focus:border-[#a37547]"
              />
            </label>

            <label className="block text-[10px] font-semibold tracking-[0.18em] text-[#817b73]">
              EMAIL ADDRESS

              <input
                disabled
                value={form.email}
                className="mt-3 w-full border-b border-[#e9e4dc] bg-[#faf9f7] py-3 text-sm text-[#8a837a]"
              />

              <span className="mt-2 block text-[10px] font-normal tracking-normal text-[#a39c93]">
                Email address cannot be changed here.
              </span>
            </label>

            <label className="block text-[10px] font-semibold tracking-[0.18em] text-[#817b73]">
              PHONE NUMBER

              <input
                type="tel"
                value={form.phone}
                onChange={(event) =>
                  setForm({
                    ...form,
                    phone: event.target.value,
                  })
                }
                className="mt-3 w-full border-b border-[#e9e4dc] bg-transparent py-3 text-sm text-[#29231f] outline-none transition focus:border-[#a37547]"
              />
            </label>

            <div className="pt-3">
              <button
                type="submit"
                disabled={loading}
                className="bg-[#191816] px-9 py-4 text-[10px] font-semibold tracking-[0.2em] text-white transition duration-300 hover:bg-[#a37547] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? 'SAVING...' : 'SAVE CHANGES'}
              </button>
            </div>

          </form>
        </section>

        <p className="mt-7 text-center text-[9px] tracking-[0.25em] text-[#a37547]">
          MAISON / THE ART OF EVERYDAY LIVING
        </p>

      </div>
    </main>
  );
}

export default Profile;
