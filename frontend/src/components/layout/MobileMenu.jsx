import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';

import {
  X,
  ChevronRight,
  House,
  ShoppingBag,
  ShoppingCart,
  Star,
  Info,
  Mail,
  Heart,
  UserRound,
} from 'lucide-react';

const menuLinks = [
  { label: 'Home', path: '/', icon: House },
  { label: 'Shop All', path: '/shop', icon: ShoppingBag },
  { label: 'Customer Reviews', path: '/reviews', icon: Star },
  { label: 'About Maison', path: '/about', icon: Info },
  { label: 'Contact', path: '/contact', icon: Mail },
];

function MobileMenu({ isOpen, onClose }) {
  const user = useSelector((state) => state.auth?.user);
  const cartItems = useSelector((state) => state.cart?.items);
  const wishlistItems = useSelector((state) => state.wishlist?.items);

  const cartCount = (cartItems || []).reduce(
    (total, item) => total + Number(item.quantity ?? 1),
    0
  );

  const wishlistCount = wishlistItems?.length || 0;

  const links = [
    ...menuLinks,
    {
      label: 'My Account',
      path: user ? '/account' : '/login',
      icon: UserRound,
    },
    {
      label: 'My Wishlist',
      path: '/wishlist',
      icon: Heart,
      count: wishlistCount,
    },
  ];

  useEffect(() => {
    if (!isOpen) return;

    const body = document.body;
    const html = document.documentElement;

    const previousBodyOverflow = body.style.overflow;
    const previousHtmlOverflow = html.style.overflow;

    body.style.overflow = 'hidden';
    html.style.overflow = 'hidden';

    return () => {
      body.style.overflow = previousBodyOverflow;
      html.style.overflow = previousHtmlOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="maison-mobile-menu-root">
      <button
        type="button"
        aria-label="Close mobile menu"
        onClick={onClose}
        className="maison-mobile-backdrop"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className="maison-mobile-panel"
      >
        <div className="maison-mobile-line" />

        <div className="maison-mobile-header">
          <Link
            to="/"
            onClick={onClose}
            className="maison-mobile-brand"
          >
            <span className="maison-mobile-brand-name">
              MAISON
            </span>

            <span className="maison-mobile-brand-subtitle">
              PREMIUM COLLECTION
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="maison-mobile-close"
          >
            <X size={18} strokeWidth={1.7} />
          </button>
        </div>

        <nav
          aria-label="Main navigation"
          className="maison-mobile-nav"
        >
          <div className="maison-mobile-section-title">
            <span />
            DISCOVER THE COLLECTION
          </div>

          <div className="maison-mobile-links">
            {links.map(({ label, path, icon: Icon, count }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `maison-mobile-link ${isActive ? 'is-active' : ''}`
                }
              >
                <span className="maison-mobile-link-label">
                  <Icon
                    size={17}
                    strokeWidth={1.7}
                    className="maison-mobile-link-icon"
                  />

                  {label}
                </span>

                <span className="maison-mobile-link-end">
                  {count !== undefined && (
                    <span className="maison-mobile-count">
                      {count}
                    </span>
                  )}

                  <ChevronRight
                    size={14}
                    className="maison-mobile-chevron"
                  />
                </span>
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="maison-mobile-footer">
          <Link
            to="/cart"
            onClick={onClose}
            className="maison-mobile-cart"
          >
            <ShoppingCart size={16} strokeWidth={1.7} />

            <span>VIEW SHOPPING BAG ({cartCount})</span>

            <ChevronRight size={14} />
          </Link>

          <p className="maison-mobile-tagline">
            TIMELESS STYLE · PREMIUM QUALITY
          </p>
        </div>
      </aside>
    </div>,
    document.body
  );
}

export default MobileMenu;