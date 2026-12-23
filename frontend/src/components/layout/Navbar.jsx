import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  UserRound,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import MobileMenu from './MobileMenu';

const navLinks = [
  { label: 'HOME', to: '/' },
  { label: 'SHOP', to: '/shop' },
  { label: 'COLLECTIONS', to: '/categories' },
  { label: 'REVIEWS', to: '/reviews' },
  { label: 'OUR STORY', to: '/about' },
  { label: 'CONTACT', to: '/contact' },
];

const Navbar = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const user = useSelector((state) => state.auth.user);

  const cartItems = useSelector(
    (state) => state.cart?.items || []
  );

  const wishlistItems = useSelector(
    (state) => state.wishlist?.items || []
  );

  const cartCount = cartItems.reduce(
    (total, item) => total + (Number(item.quantity) || 1),
    0
  );

  const wishlistCount = wishlistItems.length;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    setSearchOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const handleSearch = (e) => {
    e.preventDefault();

    const search = searchTerm.trim();

    if (!search) return;

    navigate(`/shop?search=${encodeURIComponent(search)}`);

    setSearchTerm('');
    setSearchOpen(false);
  };

  const iconButtonClass =
    'maison-pill-icon relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#29231f] transition-all duration-300 hover:bg-[#a37547]/10 hover:text-[#a37547]';

  return (
    <>
      {/* FLOATING NAVBAR */}
      <header
        className={`
          maison-floating-navbar
          fixed left-1/2 z-50
          w-[95%] max-w-[1400px]
          -translate-x-1/2
          rounded-full
          border border-[#a37547]/15
          !bg-[#faf9f6]
          shadow-[0_8px_35px_rgba(25,24,22,0.09)]
          transition-[top] duration-300 ease-in-out
          ${
            isScrolled
              ? 'top-3'
              : 'top-[42px]'
          }
        `}
        style={{
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
        }}
      >
        <div className="relative flex h-[66px] items-center justify-between px-4 sm:h-[72px] sm:px-6 lg:px-8">

          {/* LOGO */}
          <Link
            to="/"
            className="relative z-10 flex shrink-0 items-center gap-2"
            aria-label="MAISON Home"
          >
            <span className="font-serif text-[25px] font-semibold tracking-[0.13em] text-[#191816] sm:text-[29px]">
              MAISON
            </span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-3 2xl:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3 py-2 text-[15px] font-medium tracking-[0.04em] transition-all duration-300 ${
                    isActive
                      ? 'bg-[#a37547]/10 text-[#a37547]'
                      : 'text-[#4a4640] hover:-translate-y-[1px] hover:bg-[#a37547]/10 hover:text-[#a37547]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* RIGHT ACTIONS */}
          <div className="relative z-10 ml-auto flex items-center gap-1 sm:gap-2">

            {/* SEARCH */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
              className={iconButtonClass}
              aria-label="Toggle search"
              aria-expanded={searchOpen}
            >
              {searchOpen ? (
                <X size={18} strokeWidth={1.7} />
              ) : (
                <Search size={18} strokeWidth={1.7} />
              )}
            </button>

            {/* ACCOUNT */}
            <Link
              to={user ? '/account' : '/login'}
              className={`${iconButtonClass} hidden sm:flex`}
              aria-label="Account"
            >
              <UserRound size={18} strokeWidth={1.7} />
            </Link>

            {/* WISHLIST */}
            <Link
              to="/wishlist"
              className={`${iconButtonClass} hidden sm:flex`}
              aria-label="Wishlist"
            >
              <Heart size={18} strokeWidth={1.7} />

              {wishlistCount > 0 && (
                <span className="maison-pill-count absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#a37547] px-1 text-[9px] font-semibold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* CART */}
            <Link
              to="/cart"
              className={`${iconButtonClass} hidden sm:flex`}
              aria-label="Shopping bag"
            >
              <ShoppingBag size={18} strokeWidth={1.7} />

              {cartCount > 0 && (
                <span className="maison-pill-count absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#a37547] px-1 text-[9px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* MOBILE MENU */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setSearchOpen(false);
              }}
              className={`${iconButtonClass} 2xl:hidden`}
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X size={20} strokeWidth={1.7} />
              ) : (
                <Menu size={20} strokeWidth={1.7} />
              )}
            </button>
          </div>
        </div>

        {/* SEARCH PANEL */}
        {searchOpen && (
          <div className="maison-pill-search absolute left-0 right-0 top-[calc(100%+12px)] rounded-2xl border border-[#a37547]/15 bg-[#fffdf9] p-4 shadow-[0_12px_35px_rgba(25,24,22,0.10)] sm:p-5">
            <form
              onSubmit={handleSearch}
              className="flex items-center gap-3"
            >
              <Search
                size={19}
                className="shrink-0 text-[#a37547]"
              />

              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search the collection..."
                autoFocus
                className="min-w-0 flex-1 bg-transparent text-sm text-[#29231f] outline-none placeholder:text-[#99928a]"
              />

              <button
                type="submit"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#191816] text-white transition-colors duration-300 hover:bg-[#a37547]"
                aria-label="Search products"
              >
                <ArrowRight size={17} />
              </button>
            </form>
          </div>
        )}
      </header>

{/* Dark background behind header */}
<div
  aria-hidden="true"
  className="
    pointer-events-none
    relative
    h-[90px] sm:h-[96px]
    bg-gradient-to-r
    from-[#191816]
    via-[#40362d]
    to-[#191816]
  "
/>

      {/* MOBILE MENU */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </>
  );
};

export default Navbar;