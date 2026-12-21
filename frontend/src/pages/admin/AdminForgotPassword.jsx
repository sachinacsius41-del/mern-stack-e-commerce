
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ArrowLeft, ArrowRight, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../../store/api/apiSlice';

export default function AdminForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const { data } = await api.post('/auth/admin/forgot-password', {
        email: email.trim().toLowerCase(),
      });

      toast.success(
        data?.message || 'If the email is registered, a reset link will be sent.'
      );

      setSubmitted(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to send password reset email.'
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
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#29231f] shadow-xl shadow-[#29231f]/15">
            <span className="font-serif text-[25px] tracking-[2px] text-white">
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

        <div className="rounded-2xl border border-[#eae5dc] bg-white p-6 shadow-[0_15px_60px_rgba(41,35,31,0.08)] sm:p-9">
          <div className="mb-8">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7f1e9] text-[#a37547]">
              <ShieldCheck size={22} />
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#a37547]">
              Administrator security
            </p>

            <h1 className="mt-2 font-serif text-3xl text-[#29231f]">
              Forgot Password?
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#858078]">
              Enter your administrator email address. We will send you a
              secure password reset link.
            </p>
          </div>

          {submitted ? (
            <div className="rounded-xl border border-[#eae5dc] bg-[#faf9f7] p-5 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f1e9df] text-[#a37547]">
                <Mail size={22} />
              </div>

              <h2 className="font-serif text-xl text-[#29231f]">
                Check your email
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#858078]">
                If this email belongs to an administrator account, a
                password reset link will arrive shortly.
              </p>

              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-5 text-sm font-semibold text-[#a37547] hover:text-[#29231f]"
              >
                Try another email
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#39342f]">
                  Administrator email
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a39c92]"
                  />

                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#29231f] px-5 py-4 text-sm font-semibold text-white shadow-lg transition duration-300 hover:bg-[#a37547] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Sending reset link...
                  </>
                ) : (
                  <>
                    Send reset link
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-7 border-t border-[#eeeae3] pt-6 text-center">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#a37547] transition hover:text-[#29231f]"
            >
              <ArrowLeft size={15} />
              Back to admin login
            </Link>
          </div>
        </div>

        <div className="mt-7 flex items-center justify-center gap-2 text-xs text-[#a29b91]">
          <Sparkles size={13} className="text-[#a37547]" />
          <span>MAISON · Secure Administrator Access</span>
        </div>
      </div>
    </main>
  );
}
