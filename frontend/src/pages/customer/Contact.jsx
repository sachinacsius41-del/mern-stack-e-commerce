import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Headphones,
  Mail,
  MessageCircle,
  Send,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';

import api from '../../store/api/apiSlice';

const initialForm = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

const supportCards = [
  {
    icon: Mail,
    title: 'Email Support',
    description: 'Send us your questions using the contact form.',
  },
  {
    icon: MessageCircle,
    title: 'Personal Assistance',
    description: 'Need help choosing something? We are here to assist.',
  },
  {
    icon: Sparkles,
    title: 'The Maison Promise',
    description: 'Thoughtful service at every step of your experience.',
  },
];

const getBannerList = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.banners)) return data.banners;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.banners)) return data.data.banners;

  return [];
};

const getBannerImage = (image) => {
  if (!image) return '';
  if (typeof image === 'string') return image;

  return image.url || image.secure_url || image.imageUrl || '';
};

const containerClass =
  'mx-auto w-full max-w-[1450px] px-4 sm:px-6 lg:px-8';

const fieldClass = `
  maison-contact-field
  block w-full min-w-0 rounded-lg
  border border-[#e4ddd3]
  bg-[#fcfbf9] px-3
  text-[13px] text-[#25231f]
  placeholder:text-[#a49d94]
`;

const labelClass = `
  mb-1.5 block
  text-[10px] font-semibold
  tracking-[0.12em] text-[#514a42]
`;

function Contact() {
  const [form, setForm] = useState(initialForm);
  const [submitStatus, setSubmitStatus] = useState('idle');
  const [banner, setBanner] = useState(null);
  const [failedBannerImage, setFailedBannerImage] = useState('');

  const successTimer = useRef(null);
  const submittingRef = useRef(false);
  const pageRef = useRef(null);

  const loading = submitStatus === 'sending';
  const success = submitStatus === 'success';

  const loadBanner = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'contact' },
      });

      const banners = getBannerList(response)
        .filter(
          (item) =>
            item.isActive !== false &&
            getBannerImage(item.image || item.imageUrl)
        )
        .sort(
          (a, b) =>
            Number(a.sortOrder || 0) - Number(b.sortOrder || 0)
        );

      setBanner(banners[0] || null);
    } catch (error) {
      console.error('Unable to load contact banner:', error);
      setBanner(null);
    }
  }, []);

  useEffect(() => {
    loadBanner();

    const handleFocus = () => loadBanner();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadBanner();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [loadBanner]);

  useEffect(() => {
    const elements = pageRef.current?.querySelectorAll(
      '.maison-contact-reveal'
    );

    if (!elements) return;

    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      elements.forEach((element) => {
        element.classList.add('is-visible');
      });

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    elements.forEach((element) => {
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (successTimer.current) {
        clearTimeout(successTimer.current);
      }
    };
  }, []);

  const change = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (submitStatus === 'success') {
      setSubmitStatus('idle');
    }
  };

  const submit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };

    if (Object.values(payload).some((value) => !value)) {
      toast.error('Please complete all required fields.');
      return;
    }

    if (successTimer.current) {
      clearTimeout(successTimer.current);
    }

    submittingRef.current = true;
    setSubmitStatus('sending');

    try {
      const response = await api.post('/contact', payload);

      setForm(initialForm);
      setSubmitStatus('success');

      toast.success(
        response.data?.message ||
          'Your message has been sent successfully.'
      );

      successTimer.current = setTimeout(() => {
        setSubmitStatus('idle');
      }, 3000);
    } catch (error) {
      setSubmitStatus('idle');

      toast.error(
        error.response?.data?.message ||
          'Unable to send your message. Please try again.'
      );
    } finally {
      submittingRef.current = false;
    }
  };

  const bannerImage = getBannerImage(
    banner?.image || banner?.imageUrl
  );

  const mobileBannerImage = getBannerImage(
    banner?.mobileImage
  );

  return (
    <main
      ref={pageRef}
      className="maison-contact-page overflow-hidden bg-[#faf9f6] text-[#25231f]"
    >
      <style>{`
        .maison-contact-reveal {
          opacity: 0;
          transform: translateY(18px);
          transition:
            opacity 650ms ease,
            transform 650ms cubic-bezier(.2,.7,.2,1);
        }

        .maison-contact-reveal.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .maison-contact-delay {
          transition-delay: 100ms;
        }

        .maison-contact-field {
          outline: none;
          transition:
            border-color 250ms ease,
            background-color 250ms ease,
            box-shadow 250ms ease;
        }

        .maison-contact-field:hover {
          border-color: #c9b49c;
        }

        .maison-contact-field:focus {
          border-color: #a37547;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(163,117,71,.11);
        }

        .maison-contact-field:disabled {
          opacity: .7;
          cursor: not-allowed;
        }

        .maison-contact-card {
          transition:
            transform 300ms ease,
            border-color 300ms ease,
            box-shadow 300ms ease;
        }

        .maison-contact-card:hover {
          transform: translateY(-2px);
          border-color: #c9a77f;
          box-shadow: 0 8px 20px rgba(55,43,30,.07);
        }

        .maison-send-button {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          background: #191816;
          color: #ffffff;
          transition:
            background-color 300ms ease,
            transform 300ms ease,
            box-shadow 300ms ease;
        }

        .maison-send-button::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(
            110deg,
            #8d623b,
            #b88b5d
          );
          transform: translateY(102%);
          transition: transform 350ms cubic-bezier(.2,.7,.2,1);
        }

        .maison-send-button:hover:not(:disabled)::before {
          transform: translateY(0);
        }

        .maison-send-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(163,117,71,.22);
        }

        .maison-send-button:active:not(:disabled) {
          transform: scale(.985);
        }

        .maison-send-button:focus-visible {
          outline: 2px solid #a37547;
          outline-offset: 4px;
        }

        .maison-send-button:disabled {
          cursor: wait;
        }

        .maison-send-button.is-success {
          background: #45664e;
          cursor: default;
        }

        .maison-button-arrow {
          transition: transform 300ms ease;
        }

        .maison-send-button:hover .maison-button-arrow {
          transform: translateX(5px);
        }

        .maison-success-icon {
          animation: maisonSuccessPop 400ms cubic-bezier(.2,.8,.2,1);
        }

        @keyframes maisonSuccessPop {
          0% {
            opacity: 0;
            transform: scale(.4);
          }
          70% {
            transform: scale(1.15);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        .maison-collection-link {
          background: #191816;
          color: #ffffff;
          transition:
            transform 300ms ease,
            background-color 300ms ease,
            box-shadow 300ms ease;
        }

        .maison-collection-link:hover {
          background: #a37547;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(163,117,71,.2);
        }

        @media (prefers-reduced-motion: reduce) {
          .maison-contact-reveal,
          .maison-contact-field,
          .maison-contact-card,
          .maison-send-button,
          .maison-send-button::before,
          .maison-button-arrow,
          .maison-collection-link {
            transition: none !important;
          }

          .maison-contact-reveal {
            opacity: 1 !important;
            transform: none !important;
          }

          .maison-success-icon {
            animation: none !important;
          }
        }
      `}</style>

      {/* HERO BANNER */}
      <section className={`${containerClass} pt-5 sm:pt-7`}>
        <div className="relative flex min-h-[240px] w-full items-center overflow-hidden rounded-[20px] border border-[#e4ddd3] bg-[#29241f] shadow-[0_12px_35px_rgba(37,35,31,.10)] sm:min-h-[280px] lg:min-h-[320px]">

          {bannerImage && failedBannerImage !== bannerImage && (
            <picture className="absolute inset-0 block">
              {mobileBannerImage && (
                <source
                  media="(max-width: 640px)"
                  srcSet={mobileBannerImage}
                />
              )}

              <img
                src={bannerImage}
                alt={banner?.title || 'Maison contact banner'}
                className="h-full w-full object-cover object-center"
                onError={() => setFailedBannerImage(bannerImage)}
              />
            </picture>
          )}

          {/* Overlay */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#191816]/90 via-[#191816]/65 to-[#191816]/25" />

          <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-white/20 sm:inset-5" />

          {/* Hero Content */}
          <div className="relative z-10 max-w-3xl px-8 py-12 text-white sm:px-14 lg:px-16">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-[#c49a70]" />

              <p className="text-[10px] font-semibold tracking-[0.3em] text-[#e5c5a3]">
                MAISON CONCIERGE
              </p>
            </div>

            <h1 className="maison-heading text-4xl font-light leading-tight sm:text-5xl lg:text-6xl">
              {banner?.title || 'Get in touch.'}
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-white/85 sm:text-base sm:leading-7">
              {banner?.subtitle ||
                'Questions, feedback or personal assistance? Our team is here to make your MAISON experience special.'}
            </p>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section
        id="contact-form"
        className={`${containerClass} py-8 md:py-10`}
      >
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-6">

          {/* LEFT: CUSTOMER CARE */}
          <div className="maison-contact-reveal flex min-w-0 flex-col rounded-[20px] border border-[#e4ddd3] bg-[#f7f3ed] p-5 shadow-[0_6px_24px_rgba(55,43,30,.04)] sm:p-6 lg:p-7">

            {/* Customer Care Badge */}
            <div className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-[#e4d7c7] bg-[#f0e7db] px-3 py-1.5 text-[#8d623b]">
              <Headphones size={14} strokeWidth={1.6} />

              <span className="text-[10px] font-semibold tracking-[0.14em]">
                CUSTOMER CARE
              </span>
            </div>

            {/* Heading */}
            <h2 className="maison-heading text-[30px] font-light leading-[1.15] sm:text-[36px] xl:text-[40px]">
              Thoughtful service,

              <span className="block italic text-[#a37547]">
                personal attention.
              </span>
            </h2>

            <p className="mt-3 text-[13px] leading-6 text-[#777067]">
              Whether you have a question about our collection,
              need assistance with an order, or simply want to
              share feedback, we would love to hear from you.
            </p>

            {/* Support Cards */}
            <div className="mt-5 space-y-2.5">
              {supportCards.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="maison-contact-card flex items-center gap-3 rounded-xl border border-[#e7e1d8] bg-white p-3.5 shadow-[0_2px_8px_rgba(37,35,31,.025)]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#e7d9c8] bg-[#f5efe7] text-[#a37547]">
                    <Icon size={18} strokeWidth={1.5} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-[13px] font-semibold text-[#29241f]">
                      {title}
                    </h3>

                    <p className="mt-0.5 text-[12px] leading-5 text-[#777067]">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Assistance */}
            <div className="mt-auto pt-5">
              <Link
                to="/my-orders"
                className="group flex min-h-[44px] items-center justify-between gap-3 rounded-xl border border-[#dfd0be] bg-white px-4 py-2.5 text-[#765433] transition-all duration-300 hover:border-[#a37547] hover:bg-[#faf6ef]"
              >
                <span className="flex items-center gap-2.5 text-[13px] font-medium">
                  <ShoppingBag size={17} strokeWidth={1.5} />
                  View My Orders
                </span>

                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>

          {/* RIGHT: COMPACT CONTACT FORM */}
          <div className="maison-contact-reveal maison-contact-delay flex min-w-0 flex-col">

            <div className="relative flex flex-1 flex-col overflow-hidden rounded-[20px] border border-[#e4ddd3] bg-white shadow-[0_8px_30px_rgba(55,43,30,.05)]">

              {/* Bronze Accent */}
              <div className="h-[3px] shrink-0 bg-gradient-to-r from-transparent via-[#a37547] to-transparent" />

              <div className="flex flex-1 flex-col p-5 sm:p-6 lg:p-7">

                {/* Form Header */}
                <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#eee8df] pb-4">
                  <div>
                    <p className="mb-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#a37547]">
                      CONTACT FORM
                    </p>

                    <h2 className="maison-heading text-[28px] font-light leading-tight sm:text-[32px]">
                      Send us a message
                    </h2>

                    <p className="mt-1.5 text-[12px] leading-5 text-[#827a70]">
                      Complete the details below and our team
                      will be in touch.
                    </p>
                  </div>

                  <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e7d9c8] bg-[#f5efe7] text-[#a37547] sm:flex">
                    <Send size={18} strokeWidth={1.5} />
                  </div>
                </div>

                {/* Contact Form */}
                <form
                  onSubmit={submit}
                  className="flex flex-1 flex-col"
                  aria-busy={loading}
                >
                  <div className="space-y-3.5">

                    {/* Name and Email */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                      <div className="min-w-0">
                        <label
                          htmlFor="contact-name"
                          className={labelClass}
                        >
                          YOUR NAME <span className="text-[#a37547]">*</span>
                        </label>

                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          required
                          autoComplete="name"
                          maxLength={100}
                          value={form.name}
                          onChange={change}
                          disabled={loading}
                          placeholder="Enter your name"
                          className={`${fieldClass} h-[42px] py-2`}
                        />
                      </div>

                      <div className="min-w-0">
                        <label
                          htmlFor="contact-email"
                          className={labelClass}
                        >
                          EMAIL ADDRESS <span className="text-[#a37547]">*</span>
                        </label>

                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          required
                          autoComplete="email"
                          maxLength={150}
                          value={form.email}
                          onChange={change}
                          disabled={loading}
                          placeholder="Enter your email"
                          className={`${fieldClass} h-[42px] py-2`}
                        />
                      </div>
                    </div>

                    {/* Subject */}
                    <div>
                      <label
                        htmlFor="contact-subject"
                        className={labelClass}
                      >
                        SUBJECT <span className="text-[#a37547]">*</span>
                      </label>

                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        required
                        maxLength={150}
                        value={form.subject}
                        onChange={change}
                        disabled={loading}
                        placeholder="What can we help you with?"
                        className={`${fieldClass} h-[42px] py-2`}
                      />
                    </div>

                    {/* Compact Message Field */}
                    <div>
                      <label
                        htmlFor="contact-message"
                        className={labelClass}
                      >
                        YOUR MESSAGE <span className="text-[#a37547]">*</span>
                      </label>

                      <textarea
                        id="contact-message"
                        name="message"
                        required
                        rows={3}
                        maxLength={3000}
                        value={form.message}
                        onChange={change}
                        disabled={loading}
                        placeholder="Tell us how we can help..."
                        className={`${fieldClass} h-[80px] min-h-[80px] resize-y py-2.5 leading-5`}
                      />

                      <div className="mt-1 flex justify-end">
                        <span className="text-[10px] tabular-nums text-[#928a80]">
                          {form.message.length} / 3000
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Submit Area */}
                  <div className="mt-auto pt-4">
                    <button
                      type="submit"
                      disabled={loading || success}
                      className={`
                        maison-send-button
                        ${success ? 'is-success' : ''}
                        flex min-h-[44px] w-full
                        items-center justify-center gap-2.5
                        rounded-xl px-5 py-3
                        text-[11px] font-semibold
                        tracking-[0.16em]
                      `}
                    >
                      {loading ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          SENDING MESSAGE...
                        </>
                      ) : success ? (
                        <>
                          <Check
                            size={18}
                            className="maison-success-icon"
                          />
                          MESSAGE SENT
                        </>
                      ) : (
                        <>
                          SEND MESSAGE
                          <ArrowRight
                            size={16}
                            className="maison-button-arrow"
                          />
                        </>
                      )}
                    </button>

                    <span
                      role="status"
                      aria-live="polite"
                      className="sr-only"
                    >
                      {loading
                        ? 'Sending your message.'
                        : success
                          ? 'Your message has been sent successfully.'
                          : ''}
                    </span>

                    <p className="mt-2.5 text-center text-[11px] leading-5 text-[#928a80]">
                      Thank you for reaching out to MAISON.
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM COLLECTION CTA */}
      <section className={`${containerClass} pb-6 sm:pb-8`}>
        <div className="relative overflow-hidden rounded-[20px] border border-[#e3d9cc] bg-[#eeeae3] px-6 py-9 text-center sm:py-10">

          <div className="pointer-events-none absolute -right-20 -top-28 h-56 w-56 rounded-full border border-[#a37547]/20" />

          <div className="pointer-events-none absolute -bottom-28 -left-20 h-56 w-56 rounded-full border border-[#a37547]/20" />

          <div className="maison-contact-reveal relative z-10 mx-auto max-w-2xl">
            <p className="mb-2 text-[10px] font-semibold tracking-[0.24em] text-[#a37547]">
              DISCOVER MAISON
            </p>

            <h2 className="maison-heading text-[30px] font-light leading-tight sm:text-[38px]">
              Find something{' '}

              <span className="italic text-[#a37547]">
                you'll love.
              </span>
            </h2>

            <p className="mx-auto mt-2.5 max-w-lg text-[13px] leading-6 text-[#777067]">
              Explore thoughtful essentials and timeless designs
              from the MAISON premium collection.
            </p>

            <Link
              to="/shop"
              className="maison-collection-link group mt-4 inline-flex min-h-[42px] items-center justify-center gap-2.5 rounded-lg px-5 py-2.5 text-[10px] font-semibold tracking-[0.16em]"
            >
              EXPLORE THE COLLECTION

              <ArrowUpRight
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Contact;