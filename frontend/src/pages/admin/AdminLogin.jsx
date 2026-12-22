
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'react-hot-toast';

import {
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

import { auth } from '../../config/firebase';
import api from '../../store/api/apiSlice';
import {
  setCredentials,
  adminGoogleLoginUser,
} from '../../store/slices/authSlice';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.27 5.64c4.25-3.93 7.52-9.73 7.52-17.29Z" />
      <path fill="#FBBC05" d="M10.54 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19Z" />
      <path fill="#34A853" d="M24 48c6.47 0 11.9-2.13 15.86-5.79l-7.27-5.64c-2.02 1.36-4.6 2.18-8.59 2.18-6.26 0-11.57-4.22-13.46-9.94l-7.98 6.19C6.51 43.62 14.62 48 24 48Z" />
    </svg>
  );
}

function getGoogleError(error) {
  if (error?.code === 'auth/popup-closed-by-user') {
    return 'Google sign-in was cancelled.';
  }

  if (error?.code === 'auth/popup-blocked') {
    return 'Please allow popups to sign in with Google.';
  }

  if (error?.code === 'auth/unauthorized-domain') {
    return 'This domain is not authorized for Google sign-in.';
  }

  if (error?.code === 'auth/network-request-failed') {
    return 'Network error. Please check your internet connection.';
  }

  return error?.message || 'Google sign-in failed.';
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const busy = loading || googleLoading;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (busy) return;

    setLoading(true);

    try {
      const { data } = await api.post('/auth/admin/login', {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      const user = data?.data?.user || data?.user;

      if (!user || user.role !== 'admin') {
        await api.post('/auth/logout').catch(() => {});

        throw new Error(
          'This account does not have administrator access.'
        );
      }

      dispatch(setCredentials(user));

      toast.success('Welcome to the admin dashboard');

      navigate('/admin/dashboard', { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          'Admin login failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (busy) return;

    try {
      setGoogleLoading(true);

      const provider = new GoogleAuthProvider();

      provider.setCustomParameters({
        prompt: 'select_account',
      });

      const credential = await signInWithPopup(auth, provider);
      const idToken = await credential.user.getIdToken();

      const result = await dispatch(
        adminGoogleLoginUser(idToken)
      ).unwrap();

      const user = result?.user || result?.data?.user || result;

      if (!user || user.role !== 'admin') {
        throw new Error(
          'This Google account does not have administrator access.'
        );
      }

      toast.success('Welcome to the admin dashboard');

      navigate('/admin/dashboard', { replace: true });
    } catch (error) {
      toast.error(
        error?.code?.startsWith('auth/')
          ? getGoogleError(error)
          : typeof error === 'string'
            ? error
            : error?.message || 'Admin Google login failed.'
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#e9e4dc] bg-[#faf9f7] py-3.5 pl-11 pr-4 text-sm text-[#29231f] outline-none transition placeholder:text-[#aaa49b] focus:border-[#a37547] focus:bg-white focus:ring-4 focus:ring-[#a37547]/10';

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#f7f6f3] px-4 py-10">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#a37547]/5 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[500px] w-[500px] rounded-full bg-[#a37547]/5 blur-3xl" />

      <div className="relative w-full max-w-md">

        {/* BRAND */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#29231f] shadow-xl shadow-[#29231f]/15">
            <span
              style={{
                color: '#ffffff',
                fontFamily: 'Georgia, serif',
                fontSize: '25px',
                letterSpacing: '2px',
              }}
            >
              M.
            </span>
          </div>

          <p className="font-serif text-3xl tracking-[0.25em] text-[#29231f]">
            MAISON
          </p>

          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-[#a37547]">
            Premium Collection
          </p>
        </div>

        {/* LOGIN CARD */}
        <div className="rounded-2xl border border-[#eae5dc] bg-white p-6 shadow-[0_15px_60px_rgba(41,35,31,0.08)] sm:p-9">

          <div className="mb-8">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7f1e9] text-[#a37547]">
              <ShieldCheck size={22} />
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#a37547]">
              Secure access
            </p>

            <h1 className="mt-2 font-serif text-3xl text-[#29231f]">
              Admin Login
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#858078]">
              Sign in to access your store management dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* EMAIL */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#39342f]">
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a39c92]"
                />

                <input
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="admin@example.com"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#39342f]">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a39c92]"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#999187] transition hover:text-[#a37547]"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <div className="mt-3 flex justify-end">
                <Link
                  to="/admin/forgot-password"
                  className="text-xs font-semibold text-[#a37547] transition hover:text-[#29231f]"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            {/* PASSWORD LOGIN */}
            <button
              type="submit"
              disabled={busy}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#29231f] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#29231f]/10 transition duration-300 hover:bg-[#a37547] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to dashboard
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          {/* DIVIDER */}
          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#eee9e1]" />
            <span className="text-[10px] font-semibold tracking-[0.15em] text-[#aaa49b]">
              OR CONTINUE WITH
            </span>
            <span className="h-px flex-1 bg-[#eee9e1]" />
          </div>

          {/* GOOGLE ADMIN LOGIN */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={busy}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#e9e4dc] bg-white px-5 py-3.5 text-sm font-semibold text-[#29231f] transition duration-300 hover:border-[#a37547] hover:bg-[#faf9f7] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {googleLoading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#a37547]/30 border-t-[#a37547]" />
            ) : (
              <GoogleIcon />
            )}

            {googleLoading
              ? 'Connecting to Google...'
              : 'Continue with Google'}
          </button>

          {/* SECURITY NOTICE */}
          <div className="mt-7 flex items-start gap-3 rounded-xl border border-[#eee9e1] bg-[#faf9f7] p-4">
            <LockKeyhole
              size={17}
              className="mt-0.5 shrink-0 text-[#a37547]"
            />

            <div>
              <p className="text-xs font-semibold text-[#39342f]">
                Protected administrator access
              </p>

              <p className="mt-1 text-xs leading-5 text-[#918b82]">
                Only authorized administrator accounts can access this dashboard.
              </p>
            </div>
          </div>

          {/* CUSTOMER LOGIN */}
          <div className="mt-7 border-t border-[#eeeae3] pt-6 text-center">
            <p className="text-sm text-[#858078]">
              Shopping with MAISON?
            </p>

            <Link
              to="/login"
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#a37547] transition hover:text-[#29231f]"
            >
              Customer login
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* FOOTER */}
        <div className="mt-7 flex items-center justify-center gap-2 text-xs text-[#a29b91]">
          <Sparkles size={13} className="text-[#a37547]" />
          <span>MAISON · Premium Store Management</span>
        </div>
      </div>
    </main>
  );
}
