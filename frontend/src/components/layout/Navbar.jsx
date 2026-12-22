
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  UserRound,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  Star,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import MobileMenu from './MobileMenu';

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const navigate = useNavigate();
  const location = useLocation();

  const user = useSelector((state) => state.auth.user);
  const cartItems = useSelector((state) => state.cart?.items || []);
  const wishlistItems = useSelector((state) => state.wishlist?.items || []);

  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 1),
    0
  );

  const wishlistCount = wishlistItems.length;

  const links = [
    { to: '/', label: 'HOME' },
    { to: '/shop', label: 'SHOP' },
    { to: '/categories', label: 'COLLECTIONS' },
    { to: '/reviews', label: 'REVIEWS' },
    { to: '/about', label: 'OUR STORY' },
    { to: '/contact', label: 'CONTACT' },
  ];

  const handleSearch = (event) => {
    event.preventDefault();

    const search = searchTerm.trim();

    if (!search) return;

    navigate(`/shop?search=${encodeURIComponent(search)}`);

    setSearchOpen(false);
    setSearchTerm('');
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#e9e3da] bg-[#faf9f6]/95 shadow-[0_5px_25px_rgba(35,29,22,0.05)] backdrop-blur-2xl">

        {/* MAIN HEADER */}
        <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between px-5 sm:h-[86px] sm:px-8 lg:px-14">

          {/* LEFT BRAND */}
          <Link
            to="/"
            className="group flex shrink-0 flex-col"
          >
            <span className="maison-heading text-[29px] font-semibold leading-none tracking-[0.22em] text-[#191816] transition-colors duration-300 group-hover:text-[#a37547] sm:text-[35px]">
              MAISON
            </span>

            <span className="mt-2 text-[8px] font-semibold tracking-[0.42em] text-[#a37547] sm:text-[9px]">
              PREMIUM COLLECTION
            </span>
          </Link>

          {/* RIGHT NAVIGATION + ACTIONS */}
          <div className="flex items-center gap-2 sm:gap-4 lg:gap-7">

            {/* DESKTOP NAV */}
            <nav className="hidden items-center gap-5 xl:flex 2xl:gap-8">
              {links.map((item) => {
                const active =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname === item.to ||
                      location.pathname.startsWith(`${item.to}/`);

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`group relative whitespace-nowrap py-3 text-[10px] font-bold tracking-[0.16em] transition-colors duration-300 ${
                      active
                        ? 'text-[#a37547]'
                        : 'text-[#403a33] hover:text-[#a37547]'
                    }`}
                  >
                    {item.label}

                    <span
                      className={`absolute bottom-0 left-0 h-[1px] bg-[#a37547] transition-all duration-300 ${
                        active
                          ? 'w-full'
                          : 'w-0 group-hover:w-full'
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* DIVIDER */}
            <span className="hidden h-7 w-px bg-[#e5ded4] xl:block" />

            {/* SEARCH */}
            <button
              type="button"
              onClick={() => setSearchOpen((previous) => !previous)}
              aria-label="Search"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#29241f] transition duration-300 hover:bg-[#f0ebe3] hover:text-[#a37547]"
            >
              {searchOpen ? (
                <X size={20} />
              ) : (
                <Search size={20} strokeWidth={1.7} />
              )}
            </button>

            {/* ACCOUNT */}
            <Link
              to={user ? '/account' : '/login'}
              aria-label="My account"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-[#29241f] transition duration-300 hover:bg-[#f0ebe3] hover:text-[#a37547] sm:flex"
            >
              <UserRound size={20} strokeWidth={1.7} />
            </Link>

            {/* WISHLIST */}
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#29241f] transition duration-300 hover:bg-[#f0ebe3] hover:text-[#a37547]"
            >
              <Heart size={20} strokeWidth={1.7} />

              {wishlistCount > 0 && (
                <span className="absolute right-0 top-0 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[#a37547] px-1 text-[9px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* CART */}
            <Link
              to="/cart"
              aria-label="Shopping bag"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#29241f] transition duration-300 hover:bg-[#f0ebe3] hover:text-[#a37547]"
            >
              <ShoppingBag size={21} strokeWidth={1.7} />

              {cartCount > 0 && (
                <span className="absolute right-0 top-0 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[#a37547] px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* MOBILE MENU */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e5ded4] text-[#29241f] transition duration-300 hover:border-[#a37547] hover:bg-[#f0ebe3] hover:text-[#a37547] xl:hidden"
            >
              <Menu size={21} strokeWidth={1.7} />
            </button>
          </div>
        </div>

        {/* SEARCH PANEL */}
        {searchOpen && (
          <div className="animate-in fade-in slide-in-from-top-2 border-t border-[#e9e3da] bg-[#faf9f6] px-5 py-5 duration-300">
            <form
              onSubmit={handleSearch}
              className="mx-auto flex max-w-2xl items-center gap-3 border border-[#e5ded4] bg-white px-5 py-3 shadow-[0_8px_25px_rgba(35,29,22,0.05)] transition focus-within:border-[#a37547]"
            >
              <Search
                size={19}
                className="shrink-0 text-[#a37547]"
              />

              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search products and collections..."
                autoFocus
                className="w-full bg-transparent py-2 text-sm text-[#29241f] outline-none placeholder:text-[#aaa198]"
              />

              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#a37547] px-4 py-3 text-[10px] font-bold tracking-[0.14em] text-white transition duration-300 hover:bg-[#805832]"
              >
                SEARCH
                <ArrowRight size={14} />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* MOBILE NAVIGATION */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </>
  );
}

export default Navbar;
