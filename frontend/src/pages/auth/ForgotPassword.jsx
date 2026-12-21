
import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import authService from '../../services/authService';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!email.trim()) {
      toast.error('Please enter your email address.');
      return;
    }

    setLoading(true);

    try {
      const result = await authService.forgotPassword(email.trim().toLowerCase());
      setSubmitted(true);
      toast.success(result.message || 'If your account exists, a reset link will be sent.');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to process your request.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full max-w-md rounded-sm border border-neutral-200 bg-white p-7 shadow-sm sm:p-10">
      <div className="mb-8 text-center">
        <p className="mb-3 text-[10px] tracking-[0.35em] text-neutral-500">
          ACCOUNT RECOVERY
        </p>
        <h1 className="text-3xl font-light">Forgot password?</h1>
        <p className="mt-3 text-sm leading-6 text-neutral-500">
          Enter the email address associated with your account.
        </p>
      </div>

      {submitted ? (
        <div className="border border-neutral-200 bg-neutral-50 p-5 text-center">
          <p className="text-sm leading-6 text-neutral-700">
            If an account exists for this email, a password reset link will be sent.
            Please check your inbox.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-xs font-medium">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="w-full border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-neutral-950 px-5 py-4 text-xs tracking-[0.2em] text-white transition hover:bg-neutral-700 disabled:opacity-60"
          >
            {loading ? 'SENDING...' : 'SEND RESET LINK'}
          </button>
        </form>
      )}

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

export default ForgotPassword;
