import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowRight,
  Mail,
  MapPin,
} from 'lucide-react';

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

const menuLinkClass = `
  group flex min-h-[32px] w-full items-center
  justify-between gap-2 rounded-md
  border border-[#e5ded4] bg-[#f5f1ea]
  px-3 py-1.5 text-[12px] font-medium text-[#686158]
  transition-all duration-300
  hover:border-[#c9a77f] hover:bg-[#eee5d9]
  hover:text-[#8d623b]
  focus-visible:outline-2 focus-visible:outline-offset-2
  focus-visible:outline-[#a37547]
`;

const headingClass = `
  mb-3 text-[10px] font-bold
  tracking-[0.22em] text-[#a37547]
`;

const FooterLinks = ({ title, links }) => (
  <div className="min-w-0">
    <h3 className={headingClass}>{title}</h3>

    <ul className="flex w-full max-w-[170px] flex-col gap-1">
      {links.map((item) => (
        <li key={item.to}>
          <Link to={item.to} className={menuLinkClass}>
            <span>{item.label}</span>

            <ArrowUpRight
              size={12}
              className="shrink-0 text-[#a37547] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
            />
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#eeeae3] px-3 pb-3 pt-8 text-[#29241f] sm:px-5 sm:pb-5 sm:pt-12 lg:px-7 lg:pt-16">
      {/* MAIN FOOTER CARD */}
      <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[18px] border border-white/80 bg-gradient-to-br from-[#fffefa] via-[#f9f7f2] to-[#f1ece4] shadow-[0_15px_55px_rgba(55,43,30,0.09)]">
        {/* TOP ACCENT */}
        <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-[#a37547] to-transparent" />

        {/* DECORATIVE GLOW */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-[350px] w-[350px] rounded-full bg-[#c6a47e]/10 blur-[90px]" />

        <div className="relative px-6 pb-8 pt-10 sm:px-10 sm:pt-12 lg:px-14 lg:pt-14">
          {/* MAIN CONTENT */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-[1.35fr_0.8fr_1fr_1.05fr] lg:gap-10 xl:gap-16">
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
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="inline-flex min-h-10 items-center justify-center rounded-sm border border-[#ded5c9] bg-white/50 px-4 text-[9px] font-bold tracking-[0.13em] text-[#403a33] transition-all duration-300 hover:border-[#a37547] hover:bg-[#a37547] hover:text-white"
                >
                  INSTAGRAM
                </a>

                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="inline-flex min-h-10 items-center justify-center rounded-sm border border-[#ded5c9] bg-white/50 px-4 text-[9px] font-bold tracking-[0.13em] text-[#403a33] transition-all duration-300 hover:border-[#a37547] hover:bg-[#a37547] hover:text-white"
                >
                  FACEBOOK
                </a>
              </div>
            </div>

            {/* EXPLORE */}
            <FooterLinks
              title="EXPLORE"
              links={exploreLinks}
            />

            {/* CUSTOMER SERVICE */}
            <FooterLinks
              title="CUSTOMER SERVICE"
              links={customerLinks}
            />

           {/* CONTACT */}
<div className="min-w-0">
  <h3 className="mb-3 text-[10px] font-bold tracking-[0.22em] text-[#a37547]">
    GET IN TOUCH
  </h3>

  <p className="mb-4 max-w-[270px] text-[13px] leading-[1.8] text-[#777067]">
    Have a question? Our team is here to help you find your
    perfect style.
  </p>

  <div className="flex w-full max-w-[190px] flex-col gap-1.5">
    <Link
      to="/contact"
      className="flex min-h-[34px] items-center gap-2 whitespace-nowrap rounded-md border border-[#e5ded4] bg-[#f5f1ea] px-3 py-1.5 text-[12px] font-medium text-[#686158] transition-colors duration-300 hover:border-[#c9a77f] hover:bg-[#eee5d9] hover:text-[#8d623b]"
    >
      <Mail
        size={14}
        strokeWidth={1.5}
        className="shrink-0 text-[#a37547]"
      />
      Contact our team
    </Link>

    <Link
      to="/contact"
      className="flex min-h-[34px] items-center gap-2 whitespace-nowrap rounded-md border border-[#e5ded4] bg-[#f5f1ea] px-3 py-1.5 text-[12px] font-medium text-[#686158] transition-colors duration-300 hover:border-[#c9a77f] hover:bg-[#eee5d9] hover:text-[#8d623b]"
    >
      <MapPin
        size={14}
        strokeWidth={1.5}
        className="shrink-0 text-[#a37547]"
      />
      Contact & Support
    </Link>

    <Link
      to="/register"
      className="group mt-2 inline-flex min-h-[38px] w-full items-center justify-center gap-3 whitespace-nowrap rounded-md border border-[#191816] bg-[#191816] px-3 py-2 text-[10px] font-bold tracking-[0.14em] text-white! shadow-[0_3px_10px_rgba(25,24,22,0.10)] transition-colors duration-300 hover:border-[#a37547] hover:bg-[#a37547] hover:text-white!"
    >
      <span className="text-white!">JOIN MAISON</span>

      <ArrowRight
        size={14}
        className="shrink-0 text-white! transition-transform duration-300 group-hover:translate-x-1"
      />
    </Link>
  </div>
</div>
          </div>
        </div>

        {/* BOTTOM BAR — NO TOP BORDER */}
        <div className="relative bg-[#f0ece5]/80">
          <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-4 px-6 py-5 text-center sm:px-10 md:flex-row md:text-left lg:px-14">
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

              <ArrowUpRight
                size={12}
                className="text-[#a37547]"
              />
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;