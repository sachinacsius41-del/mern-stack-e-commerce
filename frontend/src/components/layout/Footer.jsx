import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Mail, MapPin } from 'lucide-react';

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
    <div>
      <h3 className="mb-6 text-[10px] font-bold tracking-[0.2em] text-[#a37547]">
        {title}
      </h3>

      <ul className="space-y-4">
        {links.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              className="group inline-flex items-center gap-2 text-[13px] text-[#6e675e] transition-all duration-300 hover:translate-x-1 hover:text-[#a37547]"
            >
              <span>{item.label}</span>
              <ArrowUpRight
                size={12}
                className="opacity-0 transition-all duration-300 group-hover:opacity-100"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer className="relative overflow-hidden border-t border-[#e8e1d7] bg-[#f8f6f1] text-[#29241f]">

      {/* TOP BRAND AREA */}
      <div className="mx-auto max-w-[1500px] px-5 pt-16 sm:px-8 sm:pt-20 lg:px-14">
        <div className="grid gap-12 border-b border-[#e5ded4] pb-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-10">

          {/* BRAND */}
          <div>
            <Link to="/" className="group inline-block">
              <h2 className="maison-heading text-[34px] font-semibold tracking-[0.23em] text-[#191816] transition-colors duration-300 group-hover:text-[#a37547]">
                MAISON
              </h2>

              <p className="mt-2 text-[9px] font-semibold tracking-[0.42em] text-[#a37547]">
                PREMIUM COLLECTION
              </p>
            </Link>

            <p className="mt-6 max-w-[290px] text-[13px] leading-7 text-[#777067]">
              Thoughtful essentials. Timeless design. A more considered
              approach to everyday style.
            </p>

            {/* SOCIAL LINKS */}
            <div className="mt-7 flex items-center gap-3">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="rounded-full border border-[#e2d9ce] px-5 py-2.5 text-xs text-[#51483e] transition-all duration-300 hover:border-[#a37547] hover:bg-[#a37547] hover:text-white"
              >
                Instagram
              </a>

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="rounded-full border border-[#e2d9ce] px-5 py-2.5 text-xs text-[#51483e] transition-all duration-300 hover:border-[#a37547] hover:bg-[#a37547] hover:text-white"
              >
                Facebook
              </a>
            </div>
          </div>

          {/* EXPLORE */}
          <FooterLinks title="EXPLORE" links={exploreLinks} />

          {/* CUSTOMER */}
          <FooterLinks title="CUSTOMER SERVICE" links={customerLinks} />

          {/* CONTACT */}
          <div>
            <h3 className="mb-6 text-[10px] font-bold tracking-[0.2em] text-[#a37547]">
              GET IN TOUCH
            </h3>

            <p className="mb-5 max-w-[260px] text-[13px] leading-7 text-[#777067]">
              Have a question? Our team is here to help you find your perfect style.
            </p>

            <div className="space-y-4">
              <Link
                to="/contact"
                className="group flex items-center gap-3 text-[13px] text-[#6e675e] transition hover:text-[#a37547]"
              >
                <Mail size={16} className="text-[#a37547]" />
                Contact our team
                <ArrowUpRight
                  size={13}
                  className="ml-auto opacity-0 transition group-hover:opacity-100"
                />
              </Link>

              <Link
                to="/contact"
                className="group flex items-center gap-3 text-[13px] text-[#6e675e] transition hover:text-[#a37547]"
              >
                <MapPin size={16} className="text-[#a37547]" />
                Contact & Support
                <ArrowUpRight
                  size={13}
                  className="ml-auto opacity-0 transition group-hover:opacity-100"
                />
              </Link>
            </div>

            <Link
              to="/register"
              className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#a37547] px-6 py-3.5 text-[10px] font-bold tracking-[0.13em] text-white shadow-[0_5px_15px_rgba(163,117,71,0.15)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#805832] hover:shadow-[0_9px_22px_rgba(163,117,71,0.22)]"
            >
              JOIN MAISON
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* BRAND MESSAGE */}
        <div className="flex flex-col items-center justify-between gap-5 py-9 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-serif text-xl italic text-[#51483e] sm:text-2xl">
              Style that stays. Quality that speaks.
            </p>
            <p className="mt-2 text-[9px] tracking-[0.2em] text-[#a49a8d]">
              DISCOVER THE MAISON EXPERIENCE
            </p>
          </div>

          <Link
            to="/shop"
            className="group inline-flex items-center gap-2 border-b border-[#a37547] pb-2 text-[10px] font-bold tracking-[0.15em] text-[#51483e] transition hover:text-[#a37547]"
          >
            EXPLORE COLLECTION
            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="border-t border-[#e5ded4] bg-[#f1eee8]">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-5 px-5 py-6 text-center sm:px-8 md:flex-row md:items-center md:justify-between md:text-left lg:px-14">

          <p className="text-[9px] font-medium tracking-[0.12em] text-[#898176]">
            © {new Date().getFullYear()} MAISON. ALL RIGHTS RESERVED.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            {supportLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-[9px] font-semibold tracking-[0.1em] text-[#898176] transition hover:text-[#a37547]"
              >
                {item.label.toUpperCase()}
              </Link>
            ))}
          </div>

          <p className="inline-flex items-center justify-center gap-2 text-[9px] font-semibold tracking-[0.13em] text-[#898176]">
            MADE WITH INTENTION
            <ArrowUpRight size={12} className="text-[#a37547]" />
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;