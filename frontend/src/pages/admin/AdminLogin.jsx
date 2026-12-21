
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

import api from '../../store/api/apiSlice';
import { setCredentials } from '../../store/slices/authSlice';

export default function AdminLogin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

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
          'This account does not have administrator access.',
        );
      }

      dispatch(setCredentials(user));

      toast.success('Welcome to the admin dashboard');

      navigate('/admin/dashboard', { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          'Admin login failed.',
      );
    } finally {
      setLoading(false);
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

              {/* ADMIN FORGOT PASSWORD */}
              <div className="mt-3 flex justify-end">
                <Link
                  to="/admin/forgot-password"
                  className="text-xs font-semibold text-[#a37547] transition hover:text-[#29231f]"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading}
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
