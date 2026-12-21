
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, ArrowRight, UserRound, Mail, Phone, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

import { registerUser } from '../../store/slices/authSlice';

function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.name.trim().length < 2) {
      toast.error('Please enter your full name.');
      return;
    }

    if (form.password.length < 8) {
      toast.error('Password must contain at least 8 characters.');
      return;
    }

    try {
      const result = await dispatch(registerUser({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password,
      })).unwrap();

      toast.success(result.message || 'Account created successfully.');
      navigate('/', { replace: true });
    } catch (error) {
      toast.error(typeof error === 'string' ? error : 'Registration failed.');
    }
  };

  const fieldClass =
    'w-full border-0 border-b border-[#ded8cf] bg-transparent py-3 pl-10 pr-3 text-sm text-[#29231f] outline-none transition duration-300 placeholder:text-[#aaa198] focus:border-[#a37547]';

  return (
    <section className="relative flex min-h-[calc(100vh-75px)] w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_15%_15%,#f8e9df_0%,transparent_35%),radial-gradient(circle_at_85%_85%,#eadbd1_0%,transparent_35%),linear-gradient(135deg,#c98f7d_0%,#a87870_48%,#8c6d68_100%)] px-4 py-8 sm:px-8 lg:py-12">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full border border-white/20" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full border border-white/20" />
      <div className="pointer-events-none absolute right-[12%] top-[12%] h-24 w-24 rounded-full bg-white/10 blur-2xl" />

      {/* Register card */}
      <div className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-[28px] border border-white/50 bg-[#fbfaf8] shadow-[0_30px_90px_rgba(45,30,25,0.22)] md:grid-cols-2 md:rounded-[38px]">

        {/* Left visual panel */}
        <div className="relative hidden min-h-[700px] overflow-hidden bg-[#e9e1d8] md:block">

          <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(255,255,255,0.45),transparent_45%),linear-gradient(0deg,rgba(38,31,27,0.25),transparent_65%)]" />

          <div className="absolute -left-24 top-20 h-80 w-80 rounded-full border border-[#a37547]/25" />
          <div className="absolute -left-12 top-32 h-56 w-56 rounded-full border border-[#a37547]/20" />
          <div className="absolute bottom-[-100px] right-[-70px] h-96 w-96 rounded-full border border-[#a37547]/30" />

          <div className="absolute inset-0 flex flex-col justify-between p-12 lg:p-16">
            <div>
              <p className="font-serif text-3xl tracking-[0.18em] text-[#29231f]">
                MAISON
              </p>
              <div className="mt-4 h-px w-14 bg-[#a37547]" />
            </div>

            <div className="max-w-sm">
              <p className="mb-5 text-[10px] font-semibold tracking-[0.4em] text-[#a37547]">
                A MORE PERSONAL EXPERIENCE
              </p>

              <h2 className="font-serif text-5xl font-light leading-[1.15] text-[#29231f] lg:text-6xl">
                Your style.
                <span className="mt-2 block italic text-[#a37547]">
                  Your story.
                </span>
              </h2>

              <p className="mt-7 max-w-xs text-sm leading-8 text-[#6e6259]">
                Create your MAISON account and discover timeless essentials,
                thoughtfully selected for everyday living.
              </p>
            </div>

            <div>
              <div className="mb-5 h-px w-full bg-[#29231f]/15" />
              <p className="text-[9px] tracking-[0.3em] text-[#776c62]">
                CONSIDERED STYLE · TIMELESS DESIGN
              </p>
            </div>
          </div>
        </div>

        {/* Right form panel */}
        <div className="flex items-center justify-center px-7 py-10 sm:px-12 md:px-12 lg:px-16">
          <div className="w-full max-w-md">

            <div className="mb-9">
              <p className="mb-4 text-[10px] font-semibold tracking-[0.4em] text-[#a37547]">
                JOIN THE COLLECTION
              </p>

              <h1 className="font-serif text-4xl font-light tracking-wide text-[#29231f] sm:text-5xl">
                Create account
              </h1>

              <p className="mt-4 text-sm leading-7 text-[#8b8178]">
                Start your journey with MAISON. Create an account to enjoy a
                more personal shopping experience.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Full name */}
              <div>
                <label htmlFor="name" className="mb-1 block text-[10px] font-semibold tracking-[0.18em] text-[#62584f]">
                  FULL NAME
                </label>
                <div className="relative">
                  <UserRound className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a37547]" size={17} />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className={fieldClass}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="mb-1 block text-[10px] font-semibold tracking-[0.18em] text-[#62584f]">
                  EMAIL ADDRESS
                </label>
                <div className="relative">
                  <Mail className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a37547]" size={17} />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={fieldClass}
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="mb-1 block text-[10px] font-semibold tracking-[0.18em] text-[#62584f]">
                  PHONE NUMBER <span className="font-normal tracking-normal text-[#aaa198]">(OPTIONAL)</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a37547]" size={17} />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Your phone number"
                    className={fieldClass}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="mb-1 block text-[10px] font-semibold tracking-[0.18em] text-[#62584f]">
                  PASSWORD
                </label>
                <div className="relative">
                  <Lock className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a37547]" size={17} />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    className={`${fieldClass} pr-11`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-1 top-1/2 -translate-y-1/2 text-[#94877c] transition hover:text-[#a37547]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group mt-3 flex w-full items-center justify-center gap-4 border border-[#29231f] bg-[#29231f] px-6 py-4 text-[10px] font-semibold tracking-[0.25em] text-white shadow-[0_8px_20px_rgba(41,35,31,0.12)] transition-all duration-500 hover:-translate-y-1 hover:!border-[#a37547] hover:!bg-[#a37547] hover:!text-white hover:shadow-[0_12px_25px_rgba(163,117,71,0.25)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
                {!loading && (
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <div className="mt-9 border-t border-[#e9e3dc] pt-6 text-center">
              <p className="text-sm text-[#8b8178]">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[#29231f] underline decoration-[#a37547] underline-offset-4 transition-colors duration-300 hover:!text-[#a37547]"
                >
                  Sign in
                </Link>
              </p>
            </div>

            <p className="mt-8 text-center font-serif text-xl italic tracking-[0.2em] text-[#a37547]">
              MAISON
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Register;
