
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
    <main className="maison-reference-login">

      <div className="maison-reference-frame">

        {/* LEFT LOGIN SECTION */}
        <section className="maison-reference-form-side">

          <div className="maison-reference-form-content">

            <Link to="/" className="maison-reference-logo">
              MAISON
              <span>PREMIUM COLLECTION</span>
            </Link>

            <div className="maison-reference-heading">
              <h1>Hello Again!</h1>
              <p>Welcome back. Your style journey continues here.</p>
            </div>

            <form
              className="maison-reference-form"
              onSubmit={handleSubmit}
            >
              <div className="maison-reference-field">
                <label htmlFor="maison-email">Email Address</label>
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
                <label htmlFor="maison-password">Password</label>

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

            {/* DIVIDER */}
            <div className="maison-reference-divider">
              <span />
              <p>OR CONTINUE WITH</p>
              <span />
            </div>

            {/* GOOGLE LOGIN */}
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

              {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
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

        {/* RIGHT ILLUSTRATION SECTION */}
        <section className="maison-reference-art-side">

          <svg
            className="maison-reference-art"
            viewBox="0 0 800 1000"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Dreamy sunset landscape with a whale"
          >
            <defs>
              <linearGradient id="maisonSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#86516d" />
                <stop offset="30%" stopColor="#f3a77e" />
                <stop offset="62%" stopColor="#f7d3a6" />
                <stop offset="100%" stopColor="#d6b8d8" />
              </linearGradient>

              <linearGradient id="maisonWater" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a99ad8" />
                <stop offset="55%" stopColor="#c9b5e3" />
                <stop offset="100%" stopColor="#514b78" />
              </linearGradient>

              <linearGradient id="maisonWhale" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#b9addf" />
                <stop offset="45%" stopColor="#8279b6" />
                <stop offset="100%" stopColor="#292d49" />
              </linearGradient>

              <linearGradient id="maisonWhaleLight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#eee2f3" />
                <stop offset="100%" stopColor="#a99bd2" />
              </linearGradient>
            </defs>

            <rect width="800" height="1000" fill="url(#maisonSky)" />

            <circle cx="120" cy="310" r="95" fill="#fff4cf" opacity=".9" />
            <circle cx="120" cy="310" r="125" fill="#fff0c4" opacity=".12" />

            <path
              d="M0 590 L120 550 L220 575 L350 500 L465 545 L590 470 L800 540 L800 700 L0 700Z"
              fill="#41435f"
            />
            <path
              d="M0 620 L160 570 L290 610 L440 550 L560 600 L710 535 L800 575 L800 720 L0 720Z"
              fill="#6c628b"
            />
            <path
              d="M0 650 Q120 610 240 650 T470 625 T800 630 L800 790 L0 790Z"
              fill="#e4b9bc"
            />

            <path
              d="M0 670 Q170 640 310 680 T800 660 L800 1000 L0 1000Z"
              fill="url(#maisonWater)"
            />

            <path
              d="M0 725 Q160 700 300 735 T800 710"
              fill="none"
              stroke="#f4d2d7"
              strokeWidth="7"
              opacity=".65"
            />

            <path
              d="M0 820 Q180 780 330 830 T800 800"
              fill="none"
              stroke="#e7d0ed"
              strokeWidth="5"
              opacity=".5"
            />

            {[
              [285, 730, 0.7],
              [365, 760, 0.9],
              [455, 725, 0.65],
              [560, 755, 0.85],
            ].map(([x, y, scale], index) => (
              <g
                key={index}
                transform={`translate(${x} ${y}) scale(${scale})`}
                stroke="#282b42"
                fill="none"
                strokeWidth="5"
              >
                <path d="M0 0 L0 -120 M0 -50 L-25 -80 M0 -65 L22 -95 M0 -85 L-12 -110" />
                <path d="M-25 -80 L-34 -94 M22 -95 L32 -110" strokeWidth="3" />
              </g>
            ))}

            <path
              d="M210 555 C280 505 430 485 565 490 C660 495 735 475 800 455 L800 840 C745 810 690 775 640 740 C590 705 550 675 490 665 C420 650 355 680 300 655 C250 635 205 600 210 555Z"
              fill="url(#maisonWhale)"
            />

            <path
              d="M210 555 C310 510 450 500 580 505 C675 505 745 485 800 465 L800 555 C690 580 580 570 475 580 C365 590 280 600 210 555Z"
              fill="url(#maisonWhaleLight)"
            />

            <path
              d="M450 650 C495 655 555 700 600 755 C630 795 665 850 720 900 C650 880 585 840 535 795 C495 760 455 715 450 650Z"
              fill="#292d49"
            />

            <path
              d="M785 470 C755 420 735 395 700 375 C745 385 775 405 800 425 L800 475Z"
              fill="#292d49"
            />

            <path
              d="M0 890 Q170 825 310 875 T580 870 L800 820 L800 1000 L0 1000Z"
              fill="#34334f"
              opacity=".8"
            />

            {[
              [170, 900, 1.1],
              [285, 965, 1.35],
              [600, 910, 1.1],
            ].map(([x, y, scale], index) => (
              <g
                key={`front-${index}`}
                transform={`translate(${x} ${y}) scale(${scale})`}
                stroke="#171e30"
                fill="none"
                strokeWidth="6"
              >
                <path d="M0 0 L0 -170 M0 -30 L-34 -75 M0 -65 L34 -110 M0 -95 L-24 -135 M0 -120 L22 -155" />
                <path d="M-34 -75 L-45 -90 M34 -110 L45 -125" strokeWidth="3" />
              </g>
            ))}
          </svg>

          <div className="maison-reference-art-caption">
            <span>THE MAISON EXPERIENCE</span>
            <h2>
              Finally, all your
              <br />
              style in one place.
            </h2>
            <p>Discover a world of timeless everyday elegance.</p>
          </div>

          <div className="maison-reference-art-footer">
            <span>MAISON</span>
            <span>LIVE BEAUTIFULLY</span>
          </div>

        </section>

      </div>
    </main>
  );
}

export default Login;
