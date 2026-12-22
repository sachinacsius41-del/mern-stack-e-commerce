
import { Link, NavLink } from 'react-router-dom';
import {
  X,
  ChevronRight,
  ShoppingBag,
  Heart,
  UserRound,
  Star,
} from 'lucide-react';
import { useSelector } from 'react-redux';

const menuLinks = [
  { label: 'Home', path: '/' },
  { label: 'Shop All', path: '/shop' },
  { label: 'Men', path: '/shop?category=mens-clothing' },
  { label: 'Women', path: '/shop?category=womens-clothing' },
  { label: 'Accessories', path: '/shop?category=accessories' },
  { label: 'Collections', path: '/categories' },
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
    <div className="fixed inset-0 z-[100] xl:hidden">

      {/* OVERLAY */}
      <button
        type="button"
        aria-label="Close menu overlay"
        onClick={onClose}
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
      />

      {/* MENU PANEL */}
      <aside className="absolute inset-y-0 left-0 flex w-[88%] max-w-[410px] flex-col overflow-hidden bg-[#171714] text-white shadow-2xl">

        {/* MENU HEADER */}
        <div className="flex h-[90px] shrink-0 items-center justify-between border-b border-white/10 px-6">
          <Link
            to="/"
            onClick={onClose}
            className="text-center"
          >
            <span className="block font-serif text-[29px] font-semibold tracking-[0.24em]">
              MAISON
            </span>

            <span className="mt-1 block text-[8px] tracking-[0.48em] text-[#c49a6c]">
              PREMIUM COLLECTION
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10"
          >
            <X size={21} />
          </button>
        </div>

        {/* MENU LINKS */}
        <nav className="flex-1 overflow-y-auto px-7 py-7">
          <p className="mb-5 text-[9px] font-semibold tracking-[0.3em] text-[#c49a6c]">
            DISCOVER THE COLLECTION
          </p>

          <div className="divide-y divide-white/10">
            {menuLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.path}
                onClick={onClose}
                end={link.path === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between py-[17px] text-[13px] tracking-[0.08em] transition ${
                    isActive
                      ? 'text-[#d5ae81]'
                      : 'text-white/85 hover:text-[#d5ae81]'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  {link.path === '/reviews' && (
                    <Star
                      size={15}
                      className="text-[#c49a6c]"
                    />
                  )}

                  {link.label}
                </span>

                <ChevronRight
                  size={16}
                  className="text-white/35"
                />
              </NavLink>
            ))}
          </div>

          {/* CUSTOMER ACCOUNT */}
          <div className="mt-9 border-t border-white/10 pt-7">
            <p className="mb-5 text-[9px] font-semibold tracking-[0.3em] text-[#c49a6c]">
              YOUR MAISON
            </p>

            <div className="space-y-5">
              <Link
                to={user ? '/account' : '/login'}
                onClick={onClose}
                className="flex items-center gap-3 text-xs tracking-[0.12em] text-white/75 transition hover:text-white"
              >
                <UserRound size={17} />
                MY ACCOUNT
              </Link>

              <Link
                to="/wishlist"
                onClick={onClose}
                className="flex items-center gap-3 text-xs tracking-[0.12em] text-white/75 transition hover:text-white"
              >
                <Heart size={17} />
                MY WISHLIST ({wishlistItems.length})
              </Link>
            </div>
          </div>
        </nav>

        {/* CART BUTTON */}
        <div className="shrink-0 border-t border-white/10 p-6">
          <Link
            to="/cart"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-3 bg-[#c49a6c] py-4 text-[10px] font-bold tracking-[0.2em] text-[#171714] transition hover:bg-[#d8b58f]"
          >
            <ShoppingBag size={16} />
            VIEW SHOPPING BAG ({cartCount})
          </Link>
        </div>
      </aside>
    </div>
  );
}

export default MobileMenu;
