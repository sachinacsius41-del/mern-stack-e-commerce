
import { Link, NavLink } from 'react-router-dom';
import {
  X,
  ChevronRight,
  ShoppingBag,
  Heart,
  UserRound,
} from 'lucide-react';
import { useSelector } from 'react-redux';

const menuLinks = [
  { label: 'Home', path: '/' },
  { label: 'Shop All', path: '/shop' },
  { label: 'Customer Reviews', path: '/reviews' },
  { label: 'About Maison', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

function MobileMenu({ isOpen, onClose }) {
  const user = useSelector((state) => state.auth.user);

  const cartItems = useSelector(
    (state) => state.cart?.items || []
  );

  const wishlistItems = useSelector(
    (state) => state.wishlist?.items || []
  );

  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 1),
    0
  );

  if (!isOpen) return null;

  return (
    <div className="maison-mobile-menu fixed inset-0 z-[100]">

      {/* BACKDROP */}
      <button
        type="button"
        aria-label="Close menu overlay"
        onClick={onClose}
        className="maison-mobile-overlay absolute inset-0 bg-[#191816]/45 backdrop-blur-md"
      />

      {/* FLOATING MENU CARD */}
      <aside className="maison-mobile-panel absolute bottom-3 left-3 top-3 flex w-[calc(100%-24px)] max-w-[390px] flex-col overflow-hidden rounded-[24px] border border-[#a37547]/25">

        {/* TOP DECORATIVE LINE */}
        <div className="h-[3px] shrink-0 bg-gradient-to-r from-transparent via-[#a37547] to-transparent" />

        {/* MENU HEADER */}
        <div className="flex h-[100px] shrink-0 items-center justify-between border-b border-[#a37547]/15 bg-white/50 px-6">

          <Link
            to="/"
            onClick={onClose}
            className="text-center"
          >
            <span className="block font-serif text-[29px] font-semibold tracking-[0.20em] text-[#191816]">
              MAISON
            </span>

            <span className="mt-1 block text-[8px] font-medium tracking-[0.42em] text-[#a37547]">
              PREMIUM COLLECTION
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#a37547]/25 bg-white/70 text-[#29231f] shadow-sm transition-all duration-300 hover:border-[#a37547] hover:bg-[#a37547] hover:text-white"
          >
            <X size={20} strokeWidth={1.7} />
          </button>
        </div>

        {/* MENU LINKS */}
        <nav className="flex-1 overflow-y-auto px-5 py-6">

          <div className="mb-5 flex items-center gap-3 px-2">
            <span className="h-px w-6 bg-[#a37547]" />

            <p className="text-[9px] font-semibold tracking-[0.28em] text-[#a37547]">
              DISCOVER THE COLLECTION
            </p>
          </div>

          <div className="space-y-1">
            {menuLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.path}
                onClick={onClose}
                end={link.path === '/'}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-xl border px-4 py-[13px] text-[13px] font-medium tracking-[0.07em] transition-all duration-300 ${
                    isActive
                      ? 'border-[#a37547]/20 bg-[#a37547]/10 text-[#a37547] shadow-sm'
                      : 'border-transparent text-[#403a33] hover:translate-x-1 hover:border-[#a37547]/15 hover:bg-white/80 hover:text-[#a37547] hover:shadow-sm'
                  }`
                }
              >
                <span>{link.label}</span>

                <ChevronRight
                  size={16}
                  className="text-[#a37547]/45 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#a37547]"
                />
              </NavLink>
            ))}
          </div>

          {/* CUSTOMER ACCOUNT */}
          <div className="mt-7 rounded-2xl border border-[#a37547]/15 bg-white/55 p-5 shadow-[0_4px_18px_rgba(25,24,22,0.035)]">

            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-5 bg-[#a37547]" />

              <p className="text-[9px] font-semibold tracking-[0.28em] text-[#a37547]">
                YOUR MAISON
              </p>
            </div>

            <div className="space-y-5">

              {/* ACCOUNT */}
              <Link
                to={user ? '/account' : '/login'}
                onClick={onClose}
                className="flex items-center justify-between text-xs font-medium tracking-[0.10em] text-[#403a33] transition hover:text-[#a37547]"
              >
                <span className="flex items-center gap-3">
                  <UserRound
                    size={17}
                    className="text-[#a37547]"
                  />
                  MY ACCOUNT
                </span>

                <ChevronRight
                  size={15}
                  className="text-[#a37547]/50"
                />
              </Link>

              {/* WISHLIST */}
              <Link
                to="/wishlist"
                onClick={onClose}
                className="flex items-center justify-between text-xs font-medium tracking-[0.10em] text-[#403a33] transition hover:text-[#a37547]"
              >
                <span className="flex items-center gap-3">
                  <Heart
                    size={17}
                    className="text-[#a37547]"
                  />
                  MY WISHLIST ({wishlistItems.length})
                </span>

                <ChevronRight
                  size={15}
                  className="text-[#a37547]/50"
                />
              </Link>

            </div>
          </div>
        </nav>

        {/* CART FOOTER */}
        <div className="shrink-0 border-t border-[#a37547]/15 bg-white/65 p-5">

          <Link
            to="/cart"
            onClick={onClose}
            className="group flex min-h-[54px] w-full items-center justify-center gap-3 rounded-xl !bg-[#191816] px-4 py-4 text-center text-[11px] font-semibold tracking-[0.14em] !text-white shadow-[0_6px_18px_rgba(25,24,22,0.18)] transition-all duration-300 hover:!bg-[#a37547]"
          >
            <ShoppingBag
              size={17}
              className="shrink-0 !text-white"
            />

            <span className="!text-white">
              VIEW SHOPPING BAG ({cartCount})
            </span>

            <ChevronRight
              size={16}
              className="shrink-0 !text-white"
            />
          </Link>

          <p className="mt-4 text-center text-[8px] font-medium tracking-[0.22em] text-[#958879]">
            TIMELESS STYLE · PREMIUM QUALITY
          </p>
        </div>

      </aside>
    </div>
  );
}

export default MobileMenu;
