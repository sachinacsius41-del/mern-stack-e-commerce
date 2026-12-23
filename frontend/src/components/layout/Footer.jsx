
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowRight,
  Mail,
  MapPin,
} from 'lucide-react';

function Footer() {
  const exploreLinks = [
    { label: 'Home', to: '/' },
    { label: 'Shop All', to: '/shop' },
    { label: 'Collections', to: '/categories' },
    { label: 'Our Story', to: '/about' },
    { label: 'Contact Us', to: '/contact' },
  ];

  const customerLinks = [
    { label: 'My Account', to: '/account' },
    { label: 'My Orders', to: '/my-orders' },
    { label: 'Wishlist', to: '/wishlist' },
    { label: 'Shopping Bag', to: '/cart' },
  ];

  const supportLinks = [
    { label: 'Privacy Policy', to: '/privacy-policy' },
    { label: 'Terms & Conditions', to: '/terms' },
  ];

  
const FooterLinks = ({ title, links }) => (
  <div className="min-w-0">
    <h3 className="mb-6 text-[10px] font-bold tracking-[0.22em] text-[#a37547]">
      {title}
    </h3>

    <ul className="space-y-2">
      {links.map((item) => (
        <li key={item.to}>
          <Link
            to={item.to}
            className="group flex w-full items-center justify-between gap-3 rounded-md border border-transparent bg-transparent px-3 py-2.5 text-[13px] text-[#686158] transition-all duration-300 hover:translate-x-1 hover:border-[#c9a77f]/50 hover:bg-[#a37547]/[0.08] hover:text-[#a37547] hover:shadow-[0_4px_14px_rgba(163,117,71,0.10)]"
          >
            <span className="transition-transform duration-300 group-hover:translate-x-0.5">
              {item.label}
            </span>

            <ArrowUpRight
              size={13}
              className="shrink-0 text-[#a37547] opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
            />
          </Link>
        </li>
      ))}
    </ul>
  </div>
);


  return (
    <footer className="relative overflow-hidden bg-[#eeeae3] px-3 pb-3 pt-8 text-[#29241f] sm:px-5 sm:pb-5 sm:pt-12 lg:px-7 lg:pt-16">

      {/* MAIN FOOTER CARD */}
      <div className="relative mx-auto max-w-[1500px] overflow-hidden rounded-[18px] border border-white/80 bg-gradient-to-br from-[#fffefa] via-[#f9f7f2] to-[#f1ece4] shadow-[0_15px_55px_rgba(55,43,30,0.09)]">

        {/* TOP ACCENT */}
        <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-[#a37547] to-transparent" />

        {/* DECORATIVE GLOW */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-[350px] w-[350px] rounded-full bg-[#c6a47e]/10 blur-[90px]" />

        <div className="relative px-6 pb-8 pt-12 sm:px-10 sm:pb-10 sm:pt-14 lg:px-14 lg:pt-16">

          {/* MAIN CONTENT */}
          <div className="grid grid-cols-1 gap-12 border-b border-[#e5ded4] pb-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_1fr_1.05fr] lg:gap-10 lg:pb-14 xl:gap-16">

            {/* BRAND */}
            <div className="flex flex-col items-start">
              <Link to="/" className="group inline-block">
                <h2 className="maison-heading text-[35px] font-semibold tracking-[0.2em] text-[#191816] transition-colors duration-300 group-hover:text-[#a37547] sm:text-[39px]">
                  MAISON
                </h2>

                <p className="mt-1.5 text-[9px] font-bold tracking-[0.4em] text-[#a37547]">
                  PREMIUM COLLECTION
                </p>
              </Link>

              <p className="mt-6 max-w-[300px] text-[13px] leading-[2] text-[#777067]">
                Thoughtful essentials. Timeless design. A more considered
                approach to everyday style.
              </p>

              {/* SOCIAL LINKS */}
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="inline-flex min-h-10 items-center justify-center rounded-sm border border-[#ded5c9] bg-white/50 px-4 text-[9px] font-bold tracking-[0.13em] text-[#403a33] transition-all duration-300 hover:border-[#a37547] hover:bg-[#a37547] hover:text-white"
                >
                  INSTAGRAM
                </a>

                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="inline-flex min-h-10 items-center justify-center rounded-sm border border-[#ded5c9] bg-white/50 px-4 text-[9px] font-bold tracking-[0.13em] text-[#403a33] transition-all duration-300 hover:border-[#a37547] hover:bg-[#a37547] hover:text-white"
                >
                  FACEBOOK
                </a>
              </div>
            </div>

            {/* EXPLORE */}
            <FooterLinks title="EXPLORE" links={exploreLinks} />

            {/* CUSTOMER SERVICE */}
            <FooterLinks title="CUSTOMER SERVICE" links={customerLinks} />

            {/* CONTACT */}
            <div className="min-w-0">
              <h3 className="mb-6 text-[10px] font-bold tracking-[0.22em] text-[#a37547]">
                GET IN TOUCH
              </h3>

              <p className="mb-6 max-w-[270px] text-[13px] leading-[2] text-[#777067]">
                Have a question? Our team is here to help you find your
                perfect style.
              </p>

              <div className="space-y-5">
                <Link
                  to="/contact"
                  className="group flex items-center gap-3 text-[13px] text-[#686158] transition-colors duration-300 hover:text-[#a37547]"
                >
                  <Mail
                    size={16}
                    strokeWidth={1.5}
                    className="shrink-0 text-[#a37547]"
                  />

                  <span>Contact our team</span>

                  <ArrowUpRight
                    size={13}
                    className="ml-auto shrink-0 opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                  />
                </Link>

                <Link
                  to="/contact"
                  className="group flex items-center gap-3 text-[13px] text-[#686158] transition-colors duration-300 hover:text-[#a37547]"
                >
                  <MapPin
                    size={16}
                    strokeWidth={1.5}
                    className="shrink-0 text-[#a37547]"
                  />

                  <span>Contact & Support</span>

                  <ArrowUpRight
                    size={13}
                    className="ml-auto shrink-0 opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                  />
                </Link>
              </div>

              {/* JOIN BUTTON */}
              <Link
                to="/register"
                className="group mt-8 inline-flex min-h-[46px] w-full max-w-[220px] items-center justify-center gap-4 rounded-sm border border-[#191816] bg-[#191816] px-5 py-3 text-center text-[10px] font-bold tracking-[0.16em] text-white shadow-[0_5px_15px_rgba(25,24,22,0.13)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#a37547] hover:bg-[#a37547]"
              >
                <span className="text-white">JOIN MAISON</span>

                <ArrowRight
                  size={15}
                  className="shrink-0 text-white transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>

          {/* BRAND STATEMENT */}
          <div className="flex flex-col items-start justify-between gap-7 py-9 sm:flex-row sm:items-center sm:py-10">
            <div>
              <p className="font-serif text-[23px] italic leading-tight text-[#403a33] sm:text-[27px]">
                Style that stays. Quality that speaks.
              </p>

              <p className="mt-3 text-[9px] font-medium tracking-[0.24em] text-[#a49a8d]">
                DISCOVER THE MAISON EXPERIENCE
              </p>
            </div>

            <Link
              to="/shop"
              className="group inline-flex min-h-[48px] w-full items-center justify-center gap-4 rounded-sm border border-[#191816] bg-[#191816] px-7 py-3 text-[10px] font-bold tracking-[0.16em] text-white shadow-[0_5px_15px_rgba(25,24,22,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#a37547] hover:bg-[#a37547] sm:w-auto"
            >
              <span className="text-white">EXPLORE COLLECTION</span>

              <ArrowRight
                size={15}
                className="shrink-0 text-white transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="border-t border-[#e5ded4] bg-[#f0ece5]/80">
          <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-5 px-6 py-6 text-center sm:px-10 md:flex-row md:text-left lg:px-14">

            <p className="text-[9px] font-semibold tracking-[0.13em] text-[#898176]">
              © {new Date().getFullYear()} MAISON. ALL RIGHTS RESERVED.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
              {supportLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="text-[9px] font-bold tracking-[0.12em] text-[#898176] transition-colors duration-300 hover:text-[#a37547]"
                >
                  {item.label.toUpperCase()}
                </Link>
              ))}
            </div>

            <p className="inline-flex items-center justify-center gap-2 text-[9px] font-bold tracking-[0.15em] text-[#898176]">
              MADE WITH INTENTION

              <ArrowUpRight size={12} className="text-[#a37547]" />
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
