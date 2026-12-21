
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  UserRound,
  Mail,
  Phone,
  Camera,
  Save,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  RefreshCw,
  ImagePlus,
} from 'lucide-react';

import api from '../../store/api/apiSlice';
import { setCredentials, clearCredentials } from '../../store/slices/authSlice';

const inputClass =
  'mt-2 w-full rounded-lg border border-[#e9e4dc] bg-[#fdfcfb] px-4 py-3 text-sm text-[#29231f] outline-none transition placeholder:text-[#aaa39a] focus:border-[#a37547] focus:ring-2 focus:ring-[#a37547]/10';

export default function AdminProfile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const user = useSelector((state) => state.auth.user);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    avatar: '',
    avatarPublicId: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.get('/auth/admin/profile');
        const profile = data?.user || data?.data?.user;

        if (!profile) {
          throw new Error('Profile information was not returned.');
        }

        setForm({
          name: profile.name || '',
          email: profile.email || '',
          phone: profile.phone || '',
          avatar: profile.avatar || '',
          avatarPublicId: profile.avatarPublicId || '',
        });

        dispatch(setCredentials(profile));
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not load admin profile.');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [dispatch]);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be 5 MB or less.');
      event.target.value = '';
      return;
    }

    setUploading(true);

    try {
      const body = new FormData();
      body.append('images', file);

      const { data } = await api.post('/uploads/images', body);
      const image = data?.images?.[0];

      if (!image?.url || !image?.publicId) {
        throw new Error('Image upload response is incomplete.');
      }

      setForm((current) => ({
        ...current,
        avatar: image.url,
        avatarPublicId: image.publicId,
      }));

      toast.success('Image uploaded. Save your profile to apply it.');
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const saveProfile = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error('Name is required.');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        avatar: form.avatar,
        avatarPublicId: form.avatarPublicId,
      };

      const { data } = await api.patch('/auth/admin/profile', payload);
      const updatedUser = data?.user || data?.data?.user;

      if (!updatedUser) {
        throw new Error('Updated profile was not returned.');
      }

      setForm({
        name: updatedUser.name || '',
        email: updatedUser.email || '',
        phone: updatedUser.phone || '',
        avatar: updatedUser.avatar || '',
        avatarPublicId: updatedUser.avatarPublicId || '',
      });

      dispatch(setCredentials(updatedUser));
      toast.success('Admin profile updated successfully.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();

    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error('Please complete all password fields.');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      toast.error('New password must contain at least 8 characters.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    setChangingPassword(true);

    try {
      const { data } = await api.patch('/auth/admin/change-password', passwordForm);

      toast.success(data?.message || 'Password changed. Please log in again.');

      dispatch(clearCredentials());
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      navigate('/admin/login', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not change password.');
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <RefreshCw className="animate-spin text-[#a37547]" size={28} />
      </div>
    );
  }

  const avatarLetter = (form.name || 'A').charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.25em] text-[#a37547]">
          Account Management
        </p>
        <h1 className="font-serif text-3xl font-semibold text-[#29231f] sm:text-4xl">
          My Profile
        </h1>
        <p className="mt-2 text-sm text-[#858078]">
          Manage your administrator information and account security.
        </p>
      </div>

      {/* Profile details */}
      <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-[#eee9e1] px-5 py-5 sm:px-6">
          <div className="rounded-lg bg-[#f5eee6] p-2.5 text-[#a37547]">
            <UserRound size={20} />
          </div>
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#29231f]">
              Personal Information
            </h2>
            <p className="mt-1 text-xs text-[#969087]">
              Your administrator account details.
            </p>
          </div>
        </div>

        <form onSubmit={saveProfile} className="space-y-6 p-5 sm:p-6">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="relative">
              {form.avatar ? (
                <img
                  src={form.avatar}
                  alt="Admin profile"
                  className="h-24 w-24 rounded-full border border-[#e8dccc] object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#e8dccc] bg-[#f5eee6] font-serif text-3xl font-semibold text-[#a37547]">
                  {avatarLetter}
                </div>
              )}

              <span className="absolute bottom-0 right-0 rounded-full border-2 border-white bg-[#a37547] p-1.5 text-white">
                <Camera size={14} />
              </span>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#29231f]">
                Profile Photograph
              </p>
              <p className="mt-1 text-xs text-[#969087]">
                JPG, PNG or WebP. Maximum size 5 MB.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#29231f] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#a37547] disabled:opacity-50"
                >
                  {uploading ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <ImagePlus size={14} />
                  )}
                  {uploading ? 'Uploading...' : 'Upload Photo'}
                </button>

                {form.avatar && (
                  <button
                    type="button"
                    onClick={() => setForm((current) => ({
                      ...current,
                      avatar: '',
                      avatarPublicId: '',
                    }))}
                    className="rounded-lg border border-[#e9e4dc] px-4 py-2.5 text-xs font-semibold text-[#777067] hover:border-rose-300 hover:text-rose-600"
                  >
                    Remove Photo
                  </button>
                )}
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={uploadAvatar}
                className="hidden"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#51483f]">
              Full Name
              <div className="relative">
                <UserRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#aaa39a]" />
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  className={`${inputClass} pl-10`}
                  placeholder="Administrator name"
                />
              </div>
            </label>

            <label className="text-xs font-semibold text-[#51483f]">
              Email Address
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#aaa39a]" />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className={`${inputClass} pl-10`}
                  placeholder="admin@example.com"
                />
              </div>
            </label>

            <label className="text-xs font-semibold text-[#51483f]">
              Phone Number
              <div className="relative">
                <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#aaa39a]" />
                <input
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  className={`${inputClass} pl-10`}
                  placeholder="+91 98765 43210"
                />
              </div>
            </label>

            <div className="flex items-end">
              <div className="flex w-full items-center gap-2 rounded-lg border border-[#e9e4dc] bg-[#f7f6f3] px-4 py-3 text-xs text-[#777067]">
                <ShieldCheck size={17} className="text-[#a37547]" />
                Administrator Account
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-[#eee9e1] pt-5">
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-lg bg-[#29231f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#a37547] disabled:opacity-50"
            >
              {saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </section>

      {/* Password security */}
      <section className="overflow-hidden rounded-xl border border-[#eae5dc] bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-[#eee9e1] px-5 py-5 sm:px-6">
          <div className="rounded-lg bg-[#f5eee6] p-2.5 text-[#a37547]">
            <LockKeyhole size={20} />
          </div>
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#29231f]">
              Change Password
            </h2>
            <p className="mt-1 text-xs text-[#969087]">
              Verify your current password before setting a new one.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-5 p-5 sm:p-6">
          {[
            { name: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
            { name: 'newPassword', label: 'New Password', placeholder: 'Minimum 8 characters' },
            { name: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Re-enter new password' },
          ].map((field) => (
            <label key={field.name} className="block text-xs font-semibold text-[#51483f]">
              {field.label}
              <div className="relative">
                <input
                  type={showPasswords ? 'text' : 'password'}
                  name={field.name}
                  value={passwordForm[field.name]}
                  onChange={(event) => setPasswordForm((current) => ({
                    ...current,
                    [field.name]: event.target.value,
                  }))}
                  autoComplete="off"
                  placeholder={field.placeholder}
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((current) => !current)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#969087] hover:text-[#a37547]"
                  aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                >
                  {showPasswords ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
          ))}

          <div className="rounded-lg bg-[#f7f6f3] p-4 text-xs leading-5 text-[#777067]">
            Your password must contain at least 8 characters. After a successful
            password change, you will be signed out and asked to log in again.
          </div>

          <div className="flex justify-end border-t border-[#eee9e1] pt-5">
            <button
              type="submit"
              disabled={changingPassword}
              className="inline-flex items-center gap-2 rounded-lg bg-[#29231f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#a37547] disabled:opacity-50"
            >
              {changingPassword ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <LockKeyhole size={16} />
              )}
              {changingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
