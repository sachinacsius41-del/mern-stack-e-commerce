import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowRight,
  Mail,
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
  { label: 'My Addresses', to: '/addresses' },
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

const socialLinkClass = `
  inline-flex min-h-[34px] items-center justify-center
  gap-2 whitespace-nowrap rounded-md
  border border-[#e5ded4] bg-[#f5f1ea]
  px-3 py-1.5 text-[12px] font-medium text-[#686158]
  transition-colors duration-300
  hover:border-[#c9a77f] hover:bg-[#eee5d9]
  hover:text-[#8d623b]
`;

function InstagramIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle
        cx="17.5"
        cy="6.5"
        r="1"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function FooterLinks({ title, links }) {
  return (
    <div className="min-w-0">
      <h3 className={headingClass}>
        {title}
      </h3>

      <ul className="flex w-full max-w-[170px] flex-col gap-1">
        {links.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              className={menuLinkClass}
            >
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
}

function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#eeeae3] px-3 pb-3 pt-8 text-[#29241f] sm:px-5 sm:pb-5 sm:pt-12 lg:px-7 lg:pt-16">

      {/* MAIN FOOTER CARD */}
      <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[18px] border border-white/80 bg-gradient-to-br from-[#fffefa] via-[#f9f7f2] to-[#f1ece4] shadow-[0_15px_55px_rgba(55,43,30,0.09)]">

        {/* TOP ACCENT */}
        <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-[#a37547] to-transparent" />

        {/* DECORATIVE GLOW */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-[350px] w-[350px] rounded-full bg-[#c6a47e]/10 blur-[90px]" />

        {/* MAIN CONTENT */}
        <div className="relative px-6 pb-8 pt-10 md:px-6 md:pt-12 lg:px-14 lg:pt-14">

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-[1.35fr_0.8fr_1fr_1.05fr] md:gap-4 lg:gap-10 xl:gap-16">

            {/* BRAND */}
            <div className="col-span-2 flex min-w-0 flex-col items-start md:col-span-1">
              <Link
                to="/"
                className="group inline-block"
                aria-label="Maison home"
              >
                <h2 className="maison-heading text-[35px] font-semibold tracking-[0.2em] text-[#191816] transition-colors duration-300 group-hover:text-[#a37547] sm:text-[39px]">
                  MAISON
                </h2>

                <p className="mt-1.5 text-[9px] font-bold tracking-[0.4em] text-[#a37547]">
                  PREMIUM COLLECTION
                </p>
              </Link>

              <p className="mt-6 max-w-[300px] text-[13px] leading-[2] text-[#777067]">
                Thoughtful essentials. Timeless design. A more
                considered approach to everyday style.
              </p>

              {/* SOCIAL LINKS */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className={socialLinkClass}
                >
                  <InstagramIcon />
                  <span>Instagram</span>
                </a>

                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className={socialLinkClass}
                >
                  <FacebookIcon />
                  <span>Facebook</span>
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

            {/* GET IN TOUCH */}
            <div className="col-span-2 flex min-w-0 flex-col items-center text-center md:col-span-1 md:items-start md:text-left">

              <h3 className={headingClass}>
                GET IN TOUCH
              </h3>

              <p className="mb-4 max-w-[270px] text-[13px] leading-[1.8] text-[#777067]">
                Have a question? Our team is here to help
                you find your perfect style.
              </p>

              <div className="flex w-full max-w-[190px] flex-col gap-1.5">

                {/* CONTACT BUTTON */}
                <Link
                  to="/contact"
                  className="flex min-h-[34px] items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#e5ded4] bg-[#f5f1ea] px-3 py-1.5 text-[12px] font-medium text-[#686158] transition-colors duration-300 hover:border-[#c9a77f] hover:bg-[#eee5d9] hover:text-[#8d623b] md:justify-start"
                >
                  <Mail
                    size={14}
                    strokeWidth={1.5}
                    className="shrink-0 text-[#a37547]"
                  />

                  Contact our team
                </Link>

                {/* JOIN MAISON BUTTON */}
                <Link
                  to="/register"
                  className="group mt-2 inline-flex min-h-[38px] w-full items-center justify-center gap-3 whitespace-nowrap rounded-md border border-[#191816] bg-[#191816] px-3 py-2 text-[10px] font-bold tracking-[0.14em] text-white! shadow-[0_3px_10px_rgba(25,24,22,0.10)] transition-colors duration-300 hover:border-[#a37547] hover:bg-[#a37547] hover:text-white!"
                >
                  <span className="text-white!">
                    JOIN MAISON
                  </span>

                  <ArrowRight
                    size={14}
                    className="shrink-0 text-white! transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>

              </div>
            </div>

          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="relative bg-[#f0ece5]/80">
          <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-4 px-6 py-5 text-center md:flex-row md:text-left lg:px-14">

            {/* COPYRIGHT */}
            <p className="text-[9px] font-semibold tracking-[0.13em] text-[#898176]">
              © {new Date().getFullYear()} MAISON. ALL RIGHTS RESERVED.
            </p>

            {/* SUPPORT LINKS */}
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

            {/* BRAND SIGNATURE */}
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