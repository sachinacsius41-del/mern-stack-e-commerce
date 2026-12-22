
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Eye,
  EyeOff,
  ArrowRight,
  UserRound,
  Mail,
  Phone,
  Lock,
} from 'lucide-react';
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
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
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
      const result = await dispatch(
        registerUser({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          password: form.password,
        })
      ).unwrap();

      toast.success(result.message || 'Account created successfully.');
      navigate('/', { replace: true });
    } catch (error) {
      toast.error(
        typeof error === 'string' ? error : 'Registration failed.'
      );
    }
  };

  const fieldClass =
    'w-full border-0 border-b border-[#ded8cf] bg-transparent py-3 pl-10 pr-3 text-sm text-[#29231f] outline-none transition duration-300 placeholder:text-[#aaa198] focus:border-[#ded8cf] focus:ring-0';

  return (
    <main className="flex min-h-[80vh] w-full items-center justify-center bg-[#F7F6F3] px-4 py-10 sm:px-6">

      {/* Centered registration container */}
      <div className="w-full max-w-[600px] overflow-hidden rounded-[26px] border border-[#e9e4dc] bg-[#fbfaf8] px-6 py-9 shadow-[0_20px_60px_rgba(41,35,31,0.08)] sm:px-12 sm:py-11">

        <div className="mx-auto w-full max-w-[440px]">

          {/* Heading */}
          <div className="mb-8 text-center">
            <h1 className="font-serif text-4xl font-light tracking-wide text-[#29231f] sm:text-5xl">
              Create account
            </h1>
          </div>

          {/* Registration form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Full name */}
            <div>
              <label
                htmlFor="name"
                className="mb-1 block text-[10px] font-semibold tracking-[0.18em] text-[#62584f]"
              >
                FULL NAME
              </label>

              <div className="relative">
                <UserRound
                  className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a37547]"
                  size={17}
                />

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
              <label
                htmlFor="email"
                className="mb-1 block text-[10px] font-semibold tracking-[0.18em] text-[#62584f]"
              >
                EMAIL ADDRESS
              </label>

              <div className="relative">
                <Mail
                  className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a37547]"
                  size={17}
                />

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
              <label
                htmlFor="phone"
                className="mb-1 block text-[10px] font-semibold tracking-[0.18em] text-[#62584f]"
              >
                PHONE NUMBER{' '}
                <span className="font-normal tracking-normal text-[#aaa198]">
                  (OPTIONAL)
                </span>
              </label>

              <div className="relative">
                <Phone
                  className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a37547]"
                  size={17}
                />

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
              <label
                htmlFor="password"
                className="mb-1 block text-[10px] font-semibold tracking-[0.18em] text-[#62584f]"
              >
                PASSWORD
              </label>

              <div className="relative">
                <Lock
                  className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a37547]"
                  size={17}
                />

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
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 text-[#94877c] transition hover:text-[#a37547]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Create account */}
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

          {/* Login link */}
          <div className="mt-8 border-t border-[#e9e3dc] pt-6 text-center">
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

          {/* Brand footer */}
          <p className="mt-7 text-center font-serif text-xl italic tracking-[0.2em] text-[#a37547]">
            MAISON
          </p>

        </div>
      </div>
    </main>
  );
}

export default Register;
