import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Camera,
  Trash2,
  UserRound,
  LoaderCircle,
  Upload,
  Mail,
  Phone,
  ShieldCheck,
  Save,
  Sparkles,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../store/api/apiSlice';
import { fetchCurrentUser } from '../../store/slices/authSlice';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
];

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
    .filter(
      (banner) =>
        banner?.isActive !== false && getBannerImage(banner)
    )
    .sort(
      (a, b) =>
        (Number(a.sortOrder) || 0) -
        (Number(b.sortOrder) || 0)
    );
}

function getInitials(name) {
  return (name || 'MAISON')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.message ||
    (typeof error === 'string' ? error : error?.message) ||
    fallback
  );
}

function Profile() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const [loading, setLoading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarRemoving, setAvatarRemoving] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [banner, setBanner] = useState(null);
  const [bannerFailed, setBannerFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const avatarBusy = avatarUploading || avatarRemoving;

  // Dynamic account banner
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
    document.addEventListener(
      'visibilitychange',
      handleVisibility
    );

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener(
        'visibilitychange',
        handleVisibility
      );
    };
  }, [fetchBanner]);

  // Populate account details
  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  // Local photo preview
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(selectedFile);

    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const bannerImage = getBannerImage(banner);

  const mobileImage = getBannerImage({
    image: banner?.mobileImage,
  });

  const displayedAvatar = previewUrl || user?.avatar || '';

  useEffect(() => {
    setAvatarFailed(false);
  }, [displayedAvatar]);

  useEffect(() => {
    setBannerFailed(false);
  }, [bannerImage, mobileImage]);

  const resetSelectedFile = () => {
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Please select a JPG, PNG, WEBP or AVIF image.');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error('Profile picture must be smaller than 5 MB.');
      event.target.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const uploadAvatar = async () => {
    if (!selectedFile || avatarBusy) return;

    setAvatarUploading(true);

    try {
      const formData = new FormData();
      formData.append('avatar', selectedFile);

      await api.post('/users/profile/avatar', formData);

      await dispatch(fetchCurrentUser()).unwrap();

      resetSelectedFile();

      toast.success('Profile picture updated successfully.');
    } catch (error) {
      toast.error(
        getErrorMessage(error, 'Unable to upload profile picture.')
      );
    } finally {
      setAvatarUploading(false);
    }
  };

  const removeAvatar = async () => {
    if (!user?.avatar || avatarBusy) return;

    const confirmed = window.confirm(
      'Are you sure you want to remove your profile picture?'
    );

    if (!confirmed) return;

    setAvatarRemoving(true);

    try {
      await api.delete('/users/profile/avatar');

      await dispatch(fetchCurrentUser()).unwrap();

      resetSelectedFile();

      toast.success('Profile picture removed.');
    } catch (error) {
      toast.error(
        getErrorMessage(error, 'Unable to remove profile picture.')
      );
    } finally {
      setAvatarRemoving(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();

    if (loading) return;

    const name = form.name.trim();
    const phone = form.phone.trim();

    if (!name) {
      toast.error('Please enter your full name.');
      return;
    }

    setLoading(true);

    try {
      await api.patch('/users/profile', {
        name,
        phone,
      });

      await dispatch(fetchCurrentUser()).unwrap();

      toast.success('Profile updated successfully.');
    } catch (error) {
      toast.error(
        getErrorMessage(error, 'Unable to update profile.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f5f1] px-4 pb-12 pt-28 sm:px-6 md:pb-16 lg:px-8">
      <div className="mx-auto max-w-[1200px]">

        {/* Account Banner */}
        <section className="relative isolate overflow-hidden rounded-2xl border border-[#e9e4dc] bg-[#25231f] shadow-[0_8px_30px_rgba(41,35,31,0.08)]">

          {bannerImage && !bannerFailed && (
            <picture>
              {mobileImage && (
                <source
                  media="(max-width: 767px)"
                  srcSet={mobileImage}
                />
              )}

              <img
                src={bannerImage}
                alt=""
                onError={() => setBannerFailed(true)}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </picture>
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-[#191816]/95 via-[#191816]/75 to-[#191816]/25" />

          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/15" />

          <div className="relative flex min-h-[190px] items-center px-7 py-8 sm:min-h-[210px] sm:px-10 lg:px-14">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.24em] text-[#d8b58d] sm:text-xs">
                <Sparkles size={14} />
                MAISON / MY ACCOUNT
              </div>

              <h1 className="mt-3 font-serif text-4xl font-normal leading-tight text-white sm:text-5xl">
                {banner?.title || 'My Profile'}
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-6 text-white/80 sm:text-base">
                {banner?.subtitle ||
                  'Manage your personal information and profile photo.'}
              </p>
            </div>
          </div>
        </section>

        {/* Profile Workspace */}
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[350px_minmax(0,1fr)]">

          {/* Left: Profile Photo */}
          <aside className="overflow-hidden rounded-2xl border border-[#e9e4dc] bg-white shadow-[0_8px_28px_rgba(41,35,31,0.05)]">

            <div className="h-1 bg-gradient-to-r from-[#d8b58d] via-[#a37547] to-[#d8b58d]" />

            <div className="p-6 sm:p-7">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-[#a37547]">
                PROFILE PHOTO
              </p>

              <div className="mt-6 flex flex-col items-center text-center">

                {/* Avatar */}
                <div className="relative">
                  <div className="rounded-full border border-[#d8b58d] p-1.5">
                    <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-[#f1e8dc] sm:h-32 sm:w-32">

                      {displayedAvatar && !avatarFailed ? (
                        <img
                          src={displayedAvatar}
                          alt="Your profile photo"
                          onError={() => setAvatarFailed(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#40342e] to-[#191816] font-serif text-4xl text-[#d8b58d]">
                          {user?.name ? (
                            getInitials(user.name)
                          ) : (
                            <UserRound size={40} />
                          )}
                        </div>
                      )}

                      {avatarBusy && (
                        <div className="absolute inset-0 flex items-center justify-center bg-[#191816]/60 text-white">
                          <LoaderCircle
                            size={26}
                            className="animate-spin"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={avatarBusy}
                    aria-label="Choose profile photo"
                    className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-[#a37547] text-white shadow-md transition hover:bg-[#855b38] disabled:opacity-50"
                  >
                    <Camera size={17} />
                  </button>
                </div>

                <h2 className="mt-5 break-words font-serif text-2xl text-[#191816]">
                  {user?.name || 'Your Account'}
                </h2>

                <p className="mt-1 max-w-full break-all text-sm text-[#817b73]">
                  {user?.email}
                </p>

                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#e9ddce] bg-[#f8f2ea] px-3 py-1.5 text-xs font-medium text-[#8c603b]">
                  <ShieldCheck size={14} />
                  {user?.role === 'admin'
                    ? 'Administrator'
                    : 'Customer Account'}
                </div>
              </div>

              <div className="my-6 border-t border-[#eee9e1]" />

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleFileSelect}
                disabled={avatarBusy}
                className="hidden"
              />

              {selectedFile ? (
                <div className="space-y-3">
                  <div className="rounded-xl border border-[#e9ddce] bg-[#f8f2ea] p-3">
                    <p className="text-xs font-semibold text-[#8c603b]">
                      New photo selected
                    </p>

                    <p className="mt-1 truncate text-xs text-[#817b73]">
                      {selectedFile.name}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={uploadAvatar}
                    disabled={avatarBusy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#a37547] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#855b38] disabled:opacity-60"
                  >
                    {avatarUploading ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <Upload size={17} />
                    )}

                    {avatarUploading ? 'Uploading...' : 'Save Photo'}
                  </button>

                  <button
                    type="button"
                    onClick={resetSelectedFile}
                    disabled={avatarBusy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e9e4dc] px-4 py-3 text-sm font-medium text-[#62594f] transition hover:bg-[#f7f5f1] disabled:opacity-50"
                  >
                    <X size={16} />
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={avatarBusy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#191816] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#a37547] disabled:opacity-50"
                  >
                    <Camera size={17} />
                    {user?.avatar ? 'Change Photo' : 'Choose Photo'}
                  </button>

                  {user?.avatar && (
                    <button
                      type="button"
                      onClick={removeAvatar}
                      disabled={avatarBusy}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e9e4dc] bg-white px-4 py-3 text-sm font-medium text-[#8a4b42] transition hover:border-[#cda69f] hover:bg-[#fff8f6] disabled:opacity-50"
                    >
                      {avatarRemoving ? (
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={16} />
                      )}

                      {avatarRemoving ? 'Removing...' : 'Remove Photo'}
                    </button>
                  )}
                </div>
              )}

              <p className="mt-4 text-center text-xs leading-5 text-[#91897f]">
                JPG, PNG, WEBP or AVIF
                <br />
                Maximum file size: 5 MB
              </p>
            </div>
          </aside>

          {/* Right: Account Details */}
          <section className="rounded-2xl border border-[#e9e4dc] bg-white p-6 shadow-[0_8px_28px_rgba(41,35,31,0.05)] sm:p-8 lg:p-10">

            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#e9ddce] bg-[#f8f2ea] text-[#a37547]">
                <UserRound size={23} strokeWidth={1.7} />
              </div>

              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#a37547] sm:text-xs">
                  PERSONAL INFORMATION
                </p>

                <h2 className="mt-1 font-serif text-3xl font-normal text-[#191816] sm:text-4xl">
                  Account Details
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-[#817b73]">
              Update your personal details and keep your account
              information up to date.
            </p>

            <div className="my-6 border-t border-[#eee9e1] sm:my-8" />

            <form onSubmit={submit} className="space-y-6">

              {/* Full Name */}
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-2 block text-sm font-semibold text-[#403a34]"
                >
                  Full Name
                </label>

                <div className="relative">
                  <UserRound
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#a37547]"
                  />

                  <input
                    id="profile-name"
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    value={form.name}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-[#e5ded4] bg-[#fcfbf9] py-3.5 pl-12 pr-4 text-base text-[#29231f] outline-none transition placeholder:text-[#aaa298] focus:border-[#a37547] focus:ring-4 focus:ring-[#a37547]/10"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-2 block text-sm font-semibold text-[#403a34]"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#a0968b]"
                  />

                  <input
                    id="profile-email"
                    type="email"
                    readOnly
                    value={form.email}
                    className="w-full cursor-not-allowed rounded-xl border border-[#e9e4dc] bg-[#f1efeb] py-3.5 pl-12 pr-4 text-base text-[#817b73] outline-none"
                  />
                </div>

                <p className="mt-2 text-xs leading-5 text-[#91897f]">
                  Your registered email address cannot be changed here.
                </p>
              </div>

              {/* Phone Number */}
              <div>
                <label
                  htmlFor="profile-phone"
                  className="mb-2 block text-sm font-semibold text-[#403a34]"
                >
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#a37547]"
                  />

                  <input
                    id="profile-phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        phone: event.target.value,
                      }))
                    }
                    placeholder="Enter your phone number"
                    className="w-full rounded-xl border border-[#e5ded4] bg-[#fcfbf9] py-3.5 pl-12 pr-4 text-base text-[#29231f] outline-none transition placeholder:text-[#aaa298] focus:border-[#a37547] focus:ring-4 focus:ring-[#a37547]/10"
                  />
                </div>
              </div>

              {/* Save Changes */}
              <div className="border-t border-[#eee9e1] pt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#191816] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(25,24,22,0.12)] transition hover:-translate-y-0.5 hover:bg-[#a37547] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {loading ? (
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={18} />
                  )}

                  {loading ? 'Saving Changes...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Brand Footer */}
        <div className="mt-8 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-[#d8c8b5]" />

          <p className="text-center text-[10px] font-semibold tracking-[0.2em] text-[#a37547]">
            MAISON / PREMIUM COLLECTION
          </p>

          <span className="h-px w-8 bg-[#d8c8b5]" />
        </div>
      </div>
    </main>
  );
}

export default Profile;