
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import toast from 'react-hot-toast';

import { auth } from '../../config/firebase';
import {
  loginUser,
  googleLoginUser,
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
  const code = error?.code;

  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in was cancelled.';
  }

  if (code === 'auth/popup-blocked') {
    return 'Your browser blocked the Google sign-in popup. Please allow popups.';
  }

  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not authorized for Google sign-in.';
  }

  if (code === 'auth/network-request-failed') {
    return 'Network error. Please check your internet connection.';
  }

  return error?.message || 'Google sign-in failed. Please try again.';
}

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const busy = loading || googleLoading;

  const redirectUser = (user) => {
    const intendedPath = location.state?.from?.pathname;

    if (intendedPath) {
      navigate(intendedPath, { replace: true });
    } else if (user?.role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (busy) return;

    if (!email.trim() || !password.trim()) {
      toast.error('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);

      const result = await dispatch(
        loginUser({
          email: email.trim().toLowerCase(),
          password,
        })
      ).unwrap();

      const user = result?.user || result?.data?.user || result;

      toast.success('Welcome back to MAISON!');
      redirectUser(user);
    } catch (error) {
      toast.error(
        typeof error === 'string'
          ? error
          : error?.message || 'Login failed. Please try again.'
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
        googleLoginUser(idToken)
      ).unwrap();

      const user = result?.user || result?.data?.user || result;

      if (user?.role !== 'customer') {
        throw new Error(
          'Please use the administrator login page for admin accounts.'
        );
      }

      toast.success('Welcome to MAISON!');
      redirectUser(user);
    } catch (error) {
      toast.error(
        error?.code?.startsWith('auth/')
          ? getGoogleError(error)
          : typeof error === 'string'
            ? error
            : error?.message || 'Google sign-in failed.'
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <main className="maison-reference-login maison-login-centered">

      <div className="maison-reference-frame maison-login-frame">

        <section className="maison-reference-form-side maison-login-form-side">

          <div className="maison-reference-form-content">

           
            <div className="maison-reference-heading">
              <h1>Hello Again!</h1>
             
            </div>

            <form
              className="maison-reference-form"
              onSubmit={handleSubmit}
            >
              <div className="maison-reference-field">
                <label htmlFor="maison-email">
                  Email Address
                </label>

                <input
                  id="maison-email"
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="maison-reference-field">
                <label htmlFor="maison-password">
                  Password
                </label>

                <div className="maison-reference-password">
                  <input
                    id="maison-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div className="maison-reference-recovery">
                <Link to="/forgot-password">
                  Recovery Password
                </Link>
              </div>

              <button
                type="submit"
                className="maison-reference-submit"
                disabled={busy}
              >
                {loading ? 'Signing In...' : 'Sign In'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <div className="maison-reference-divider">
              <span />
              <p>OR CONTINUE WITH</p>
              <span />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={busy}
              className="maison-google-login"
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

            <div className="maison-reference-register">
              <p>Don't have an account?</p>

              <Link to="/register">
                Create Account <ArrowRight size={14} />
              </Link>
            </div>

            <div className="maison-reference-security">
              <ShieldCheck size={15} />
              <span>Secure sign in · Your privacy matters</span>
            </div>

          </div>
        </section>

      </div>
    </main>
  );
}

export default Login;
