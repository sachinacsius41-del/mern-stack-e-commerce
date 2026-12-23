
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  MessageCircle,
  Send,
  Sparkles,
} from 'lucide-react';
import api from '../../store/api/apiSlice';

const initialForm = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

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

function Contact() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState(null);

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
          (a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0)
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
    const elements = document.querySelectorAll('.contact-reveal');

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) =>
        element.classList.add('contact-visible')
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('contact-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -35px 0px' }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const change = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const response = await api.post('/contact', form);

      toast.success(
        response.data.message ||
          'Your message has been sent successfully.'
      );

      setForm(initialForm);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to send your message. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const bannerImage = getBannerImage(
    banner?.image || banner?.imageUrl
  );

  const mobileBannerImage = getBannerImage(
    banner?.mobileImage
  );

  return (
    <main className="overflow-hidden bg-[#faf9f6] text-[#25231f]">
      <style>{`
        .contact-reveal {
          opacity: 0;
          transform: translateY(30px);
          transition: opacity 800ms ease,
            transform 800ms cubic-bezier(.2,.7,.2,1);
        }

        .contact-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .contact-delay-1 { transition-delay: 120ms; }
        .contact-delay-2 { transition-delay: 240ms; }

        .contact-field {
          border: 1px solid #e7e1d8;
          background: #fff;
          transition: border-color 250ms ease,
            box-shadow 250ms ease,
            background-color 250ms ease;
        }

        .contact-field:focus {
          border-color: #a37547;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(163,117,71,.09);
          outline: none;
        }

        .contact-field::placeholder {
          color: #a8a29a;
        }

        .contact-submit {
          background: #25231f;
          color: white;
          transition: background-color 300ms ease,
            transform 300ms ease,
            box-shadow 300ms ease;
        }

        .contact-submit:hover:not(:disabled) {
          background: #a37547;
          transform: translateY(-3px);
          box-shadow: 0 12px 25px rgba(163,117,71,.23);
        }

        .contact-submit:disabled {
          cursor: not-allowed;
          opacity: .65;
        }

        .contact-info-card {
          transition: transform 300ms ease,
            border-color 300ms ease,
            box-shadow 300ms ease;
        }

        .contact-info-card:hover {
          transform: translateY(-5px);
          border-color: #c5a17e;
          box-shadow: 0 12px 30px rgba(37,35,31,.05);
        }

        .contact-bottom-button {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          overflow: hidden;
          isolation: isolate;
          background: #25231f !important;
          color: #ffffff !important;
          border: 1px solid #25231f;
          transition: all 350ms ease !important;
        }

        .contact-bottom-button::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          background: #a37547;
          transform: translateY(101%);
          transition: transform 350ms cubic-bezier(.2,.7,.2,1);
        }

        .contact-bottom-button:hover {
          color: #ffffff !important;
          border-color: #a37547 !important;
          transform: translateY(-4px);
          box-shadow: 0 14px 30px rgba(163,117,71,.28);
        }

        .contact-bottom-button:hover::before {
          transform: translateY(0);
        }

        .contact-bottom-button svg {
          transition: transform 350ms ease;
        }

        .contact-bottom-button:hover svg {
          transform: translate(4px, -4px);
        }

        .contact-bottom-button:focus-visible {
          outline: 2px solid #a37547;
          outline-offset: 5px;
        }

        @media (prefers-reduced-motion: reduce) {
          .contact-reveal,
          .contact-field,
          .contact-submit,
          .contact-info-card,
          .contact-bottom-button {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* DYNAMIC CONTACT BANNER */}
      <section className="px-5 pt-8 sm:px-8 sm:pt-10 lg:px-12">
        <div
          className="relative mx-auto flex min-h-[340px] max-w-[1420px] items-center overflow-hidden rounded-2xl border border-[#e9e4dc] bg-[#25231f] shadow-[0_18px_55px_rgba(37,35,31,0.10)] sm:min-h-[410px] lg:min-h-[470px]"
        >
          {bannerImage && (
            <picture className="absolute inset-0 block">
              {mobileBannerImage && (
                <source
                  media="(max-width: 640px)"
                  srcSet={mobileBannerImage}
                />
              )}

              <img
                src={bannerImage}
                alt={banner?.title || 'MAISON contact banner'}
                className="h-full w-full object-cover object-center"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </picture>
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />

          <div className="pointer-events-none absolute inset-4 rounded-xl border border-white/20 sm:inset-6" />

          <div className="contact-reveal relative z-10 w-full max-w-3xl px-8 py-20 text-white sm:px-12 lg:px-16">
            <p className="mb-6 text-[10px] font-medium tracking-[0.4em] text-white/75">
              {banner?.subtitle
                ? 'THE MAISON EXPERIENCE'
                : 'WE WOULD LOVE TO HEAR FROM YOU'}
            </p>

            <h1 className="font-serif text-5xl font-light leading-tight sm:text-6xl lg:text-7xl">
              {banner?.title || 'Get in touch.'}
            </h1>

            <div className="my-7 h-px w-16 bg-[#c49a70]" />

            <p className="max-w-xl text-sm leading-8 text-white/85 sm:text-base">
              {banner?.subtitle ||
                "Questions, feedback or simply want to say hello? We're here to make your MAISON experience special."}
            </p>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="px-6 py-20 text-center md:py-28">
        <div className="contact-reveal mx-auto max-w-3xl">
          <p className="mb-5 text-[10px] font-medium tracking-[0.4em] text-[#a37547]">
            THE MAISON EXPERIENCE
          </p>

          <h2 className="font-serif text-4xl font-light leading-tight md:text-6xl">
            Every conversation
            <span className="block italic text-[#a37547]">
              starts somewhere.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-neutral-500">
            Whether you need help with an order, have a question about our
            collection or want to share your thoughts, send us a message.
            We'd be happy to hear from you.
          </p>
        </div>
      </section>

      {/* CONTACT CONTENT */}
      <section
        id="contact-form"
        className="mx-auto grid max-w-[1350px] gap-12 px-6 pb-28 md:grid-cols-[0.8fr_1.2fr] md:gap-16 md:px-12"
      >
        {/* LEFT SIDE */}
        <div className="contact-reveal">
          <p className="mb-5 text-[10px] font-medium tracking-[0.4em] text-[#a37547]">
            LET'S CONNECT
          </p>

          <h2 className="font-serif text-4xl font-light leading-tight md:text-6xl">
            We're always
            <span className="block italic text-[#a37547]">
              happy to help.
            </span>
          </h2>

          <p className="mt-7 max-w-md text-sm leading-8 text-neutral-500">
            Your experience matters to us. Reach out through the contact form
            and our team will get back to you.
          </p>

          <div className="mt-12 space-y-5">
            <div className="contact-info-card flex items-start gap-5 border border-[#e7e1d8] bg-white p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#f3eee7] text-[#a37547]">
                <Mail size={21} strokeWidth={1.4} />
              </div>

              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em]">
                  EMAIL SUPPORT
                </p>
                <p className="mt-2 text-sm leading-6 text-neutral-500">
                  Send us your questions using the contact form.
                </p>
              </div>
            </div>

            <div className="contact-info-card flex items-start gap-5 border border-[#e7e1d8] bg-white p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#f3eee7] text-[#a37547]">
                <MessageCircle size={21} strokeWidth={1.4} />
              </div>

              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em]">
                  PERSONAL ASSISTANCE
                </p>
                <p className="mt-2 text-sm leading-6 text-neutral-500">
                  Need help choosing something? We're happy to assist.
                </p>
              </div>
            </div>

            <div className="contact-info-card flex items-start gap-5 border border-[#e7e1d8] bg-white p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#f3eee7] text-[#a37547]">
                <Sparkles size={21} strokeWidth={1.4} />
              </div>

              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em]">
                  THE MAISON PROMISE
                </p>
                <p className="mt-2 text-sm leading-6 text-neutral-500">
                  Thoughtful service, just like every detail of our collection.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-[#ded9d0] pt-7">
            <p className="font-serif text-3xl italic text-[#a37547]">MAISON</p>
            <p className="mt-2 text-[9px] tracking-[0.3em] text-neutral-400">
              PREMIUM COLLECTION
            </p>
          </div>
        </div>

        {/* CONTACT FORM */}
        <div className="contact-reveal contact-delay-1">
          <div className="border border-[#e8e2d9] bg-white p-6 shadow-[0_15px_55px_rgba(37,35,31,0.045)] md:p-11">
            <div className="mb-9 flex items-start justify-between gap-4">
              <div>
                <p className="mb-3 text-[10px] font-medium tracking-[0.35em] text-[#a37547]">
                  CONTACT FORM
                </p>

                <h2 className="font-serif text-3xl font-light md:text-4xl">
                  Send us a message
                </h2>

                <p className="mt-3 text-xs leading-6 text-neutral-400">
                  Fill in the details below and we'll be in touch.
                </p>
              </div>

              <div className="hidden h-12 w-12 shrink-0 items-center justify-center bg-[#f3eee7] text-[#a37547] sm:flex">
                <Send size={20} strokeWidth={1.3} />
              </div>
            </div>

            <form onSubmit={submit} className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-[10px] font-semibold tracking-[0.16em] text-[#55514b]"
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
                    placeholder="Enter your name"
                    className="contact-field w-full px-4 py-4 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block text-[10px] font-semibold tracking-[0.16em] text-[#55514b]"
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
                    placeholder="you@example.com"
                    className="contact-field w-full px-4 py-4 text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block text-[10px] font-semibold tracking-[0.16em] text-[#55514b]"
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
                  placeholder="What can we help you with?"
                  className="contact-field w-full px-4 py-4 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block text-[10px] font-semibold tracking-[0.16em] text-[#55514b]"
                >
                  YOUR MESSAGE <span className="text-[#a37547]">*</span>
                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={6}
                  maxLength={3000}
                  value={form.message}
                  onChange={change}
                  placeholder="Tell us how we can help..."
                  className="contact-field w-full resize-y px-4 py-4 text-sm leading-7"
                />

                <p className="mt-2 text-right text-[10px] text-neutral-400">
                  {form.message.length}/3000 characters
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="contact-submit group flex w-full items-center justify-center gap-4 px-7 py-5 text-[10px] font-semibold tracking-[0.25em]"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    SENDING YOUR MESSAGE...
                  </>
                ) : (
                  <>
                    SEND MESSAGE
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>

              <p className="text-center text-[10px] leading-6 text-neutral-400">
                Thank you for reaching out to MAISON. We appreciate your
                interest.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="relative overflow-hidden bg-[#eeeae3] px-6 py-24 text-center md:py-32">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-[#a37547]/15" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-[#a37547]/15" />

        <div className="contact-reveal relative z-10 mx-auto max-w-3xl">
          <p className="mb-6 text-[10px] font-semibold tracking-[0.45em] text-[#a37547]">
            DISCOVER MAISON
          </p>

          <h2 className="font-serif text-4xl font-light leading-tight text-[#25231f] md:text-6xl">
            Find something
            <span className="mt-2 block italic text-[#a37547]">
              you'll love.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-lg text-sm leading-8 text-[#77716a]">
            Discover timeless essentials, thoughtful details and a
            collection designed to become part of your everyday style.
          </p>

          <Link
  to="/shop"
  className="contact-bottom-button mt-10 inline-flex min-h-[54px] w-full max-w-[310px] items-center justify-center gap-4 rounded-sm !bg-black px-6 py-4 text-center text-[10px] font-semibold tracking-[0.18em] !text-white shadow-md transition-all duration-300 hover:!bg-[#a37547] sm:w-auto sm:min-w-[280px] sm:px-10"
>
  <span className="!text-white">EXPLORE THE COLLECTION</span>
  <ArrowUpRight
    size={17}
    strokeWidth={1.7}
    className="shrink-0 !text-white"
  />
</Link>
          <div className="mx-auto mt-12 h-px w-14 bg-[#a37547]/50" />

          <p className="mt-7 font-serif text-2xl italic tracking-wide text-[#a37547]">
            MAISON
          </p>

          <p className="mt-2 text-[9px] tracking-[0.35em] text-[#928a80]">
            PREMIUM COLLECTION
          </p>
        </div>
      </section>
    </main>
  );
}

export default Contact;
