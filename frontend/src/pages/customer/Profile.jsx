
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Camera,
  Trash2,
  UserRound,
  LoaderCircle,
  Upload,
} from 'lucide-react';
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
  const [banner, setBanner] = useState(null);

  const [previewUrl, setPreviewUrl] = useState('');

  // Create and clean up local image preview.
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('');
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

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
      document.removeEventListener(
        'visibilitychange',
        handleVisibility
      );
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

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error('Please select a JPG, PNG, WEBP or AVIF image.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Profile picture must be smaller than 5 MB.');
      event.target.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const uploadAvatar = async () => {
    if (!selectedFile) {
      toast.error('Please select a profile picture first.');
      return;
    }

    setAvatarUploading(true);

    try {
      const formData = new FormData();
      formData.append('avatar', selectedFile);

      await api.post('/users/profile/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      await dispatch(fetchCurrentUser()).unwrap();

      toast.success('Profile picture updated successfully.');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error ||
        'Unable to upload profile picture.'
      );
    } finally {
      setAvatarUploading(false);
    }
  };

  const removeAvatar = async () => {
    if (!user?.avatar) return;

    const confirmed = window.confirm(
      'Are you sure you want to remove your profile picture?'
    );

    if (!confirmed) return;

    setAvatarRemoving(true);

    try {
      await api.delete('/users/profile/avatar');

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      await dispatch(fetchCurrentUser()).unwrap();

      toast.success('Profile picture removed.');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error ||
        'Unable to remove profile picture.'
      );
    } finally {
      setAvatarRemoving(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();

    setLoading(true);

    try {
      await api.patch('/users/profile', {
        name: form.name,
        phone: form.phone,
      });

      await dispatch(fetchCurrentUser()).unwrap();

      toast.success('Profile updated.');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error ||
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

  const displayedAvatar = previewUrl || user?.avatar || '';

  const initials = (user?.name || 'M')
    .trim()
    .charAt(0)
    .toUpperCase();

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

          {/* Profile Picture */}
          <div className="mb-9 border border-[#eee9e1] bg-[#faf9f7] p-5 sm:p-7">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#a37547]">
              YOUR PROFILE PHOTO
            </p>

            <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border-4 border-white bg-[#eee9e1] shadow-[0_5px_20px_rgba(41,35,31,0.12)]">
                {displayedAvatar ? (
                  <img
                    src={displayedAvatar}
                    alt="Your profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#29231f] font-serif text-4xl text-[#d8b58d]">
                    {user?.name ? initials : <UserRound size={38} />}
                  </div>
                )}

                {avatarUploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#191816]/65 text-white">
                    <LoaderCircle className="animate-spin" size={28} />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 text-center sm:text-left">
                <h3 className="font-serif text-xl text-[#29231f]">
                  {user?.name || 'Your Account'}
                </h3>

                <p className="mt-2 text-xs leading-5 text-[#817b73]">
                  Choose a clear photo to personalize your MAISON account.
                  JPG, PNG, WEBP or AVIF. Maximum 5 MB.
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleFileSelect}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={avatarUploading || avatarRemoving}
                    className="inline-flex items-center gap-2 bg-[#191816] px-5 py-3 text-[9px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#a37547] disabled:opacity-50"
                  >
                    <Camera size={15} />
                    {user?.avatar ? 'CHANGE PHOTO' : 'CHOOSE PHOTO'}
                  </button>

                  {user?.avatar && !selectedFile && (
                    <button
                      type="button"
                      onClick={removeAvatar}
                      disabled={avatarRemoving || avatarUploading}
                      className="inline-flex items-center gap-2 border border-[#e9e4dc] bg-white px-5 py-3 text-[9px] font-semibold tracking-[0.15em] text-[#8a4b42] transition hover:border-[#8a4b42] disabled:opacity-50"
                    >
                      {avatarRemoving ? (
                        <LoaderCircle size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      REMOVE
                    </button>
                  )}
                </div>
              </div>
            </div>

            {selectedFile && (
              <div className="mt-6 flex flex-col gap-3 border-t border-[#e9e4dc] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#29231f]">
                    New photo selected
                  </p>
                  <p className="mt-1 truncate text-[10px] text-[#817b73]">
                    {selectedFile.name}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                      }
                    }}
                    disabled={avatarUploading}
                    className="border border-[#e9e4dc] px-4 py-3 text-[9px] font-semibold tracking-wider text-[#817b73] transition hover:border-[#a37547]"
                  >
                    CANCEL
                  </button>

                  <button
                    type="button"
                    onClick={uploadAvatar}
                    disabled={avatarUploading}
                    className="inline-flex items-center justify-center gap-2 bg-[#a37547] px-5 py-3 text-[9px] font-semibold tracking-wider text-white transition hover:bg-[#191816] disabled:opacity-50"
                  >
                    {avatarUploading ? (
                      <LoaderCircle size={14} className="animate-spin" />
                    ) : (
                      <Upload size={14} />
                    )}
                    {avatarUploading ? 'UPLOADING...' : 'SAVE PHOTO'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Personal Details */}
          <form onSubmit={submit} className="space-y-7">
            <label className="block text-[10px] font-semibold tracking-[0.18em] text-[#817b73]">
              FULL NAME

              <input
                required
                maxLength={100}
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
