
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import authService from '../../services/authService';

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!token) {
      toast.error('Password reset token is missing.');
      return;
    }

    if (password.length < 8) {
      toast.error('Password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const result = await authService.resetPassword(token, password);
      toast.success(result.message || 'Password reset successfully.');
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Reset link is invalid or expired.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full max-w-md rounded-sm border border-neutral-200 bg-white p-7 shadow-sm sm:p-10">
      <div className="mb-8 text-center">
        <p className="mb-3 text-[10px] tracking-[0.35em] text-neutral-500">
          ACCOUNT SECURITY
        </p>
        <h1 className="text-3xl font-light">Reset password</h1>
        <p className="mt-3 text-sm text-neutral-500">
          Choose a new password for your account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="password" className="mb-2 block text-xs font-medium">
            New password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full border border-neutral-300 px-4 py-3 pr-12 text-sm outline-none focus:border-black"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-xs font-medium"
          >
            Confirm new password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Enter password again"
              className="w-full border border-neutral-300 px-4 py-3 pr-12 text-sm outline-none focus:border-black"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500"
              aria-label="Toggle confirm password visibility"
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-neutral-950 px-5 py-4 text-xs tracking-[0.2em] text-white transition hover:bg-neutral-700 disabled:opacity-60"
        >
          {loading ? 'UPDATING...' : 'UPDATE PASSWORD'}
        </button>
      </form>

      <div className="mt-7 text-center">
        <Link
          to="/login"
          className="text-sm text-neutral-600 underline underline-offset-4 hover:text-black"
        >
          Back to sign in
        </Link>
      </div>
    </section>
  );
}

export default ResetPassword;
