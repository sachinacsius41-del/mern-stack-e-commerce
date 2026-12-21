
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import api from '../../store/api/apiSlice';

function getBannerImage(banner) {
  const image =
    banner?.image?.url ||
    banner?.image ||
    banner?.imageUrl ||
    '';

  return typeof image === 'string' ? image.trim() : '';
}

function getBannerList(response) {
  const data = response?.data;

  const banners = Array.isArray(data?.banners)
    ? data.banners
    : Array.isArray(data?.data?.banners)
      ? data.data.banners
      : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data)
          ? data
          : [];

  return banners
    .filter((banner) => banner?.isActive !== false && getBannerImage(banner))
    .sort(
      (a, b) =>
        (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0)
    );
}

function OrderSuccess() {
  const { id } = useParams();
  const [banner, setBanner] = useState(null);

  const fetchBanner = useCallback(async () => {
    try {
      const response = await api.get('/banners', {
        params: { position: 'orders' },
      });

      const banners = getBannerList(response);
      setBanner(banners[0] || null);
    } catch (error) {
      console.error('Failed to fetch order success banner:', error);
      setBanner(null);
    }
  }, []);

  useEffect(() => {
    fetchBanner();

    const handleFocus = () => fetchBanner();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchBanner();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [fetchBanner]);

  const bannerImage = getBannerImage(banner);
  const mobileImage = getBannerImage({
    image: banner?.mobileImage,
  });

  return (
    <main className="relative min-h-[85vh] overflow-hidden bg-[#f7f5f1] px-5 py-12 md:py-20">

      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-[#e9e0d5]" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full border border-[#e9e0d5]" />

      <div className="relative mx-auto max-w-3xl">

        {/* Dynamic Orders Banner */}
        <section className="relative mb-7 min-h-[220px] overflow-hidden rounded-2xl border border-[#e9e4dc] bg-[#25231f] shadow-[0_15px_45px_rgba(41,35,31,0.08)] sm:min-h-[270px] md:min-h-[310px]">
          {bannerImage && (
            <>
              {mobileImage ? (
                <picture>
                  <source
                    media="(max-width: 767px)"
                    srcSet={mobileImage}
                  />
                  <img
                    src={bannerImage}
                    alt={banner?.title || 'MAISON order confirmation'}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </picture>
              ) : (
                <img
                  src={bannerImage}
                  alt={banner?.title || 'MAISON order confirmation'}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
            </>
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-[#191816]/90 via-[#191816]/65 to-[#191816]/20" />

          <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/20" />

          <div className="relative flex min-h-[220px] items-center px-7 py-10 sm:min-h-[270px] sm:px-12 md:min-h-[310px] md:px-14">
            <div className="max-w-xl text-white">
              <p className="text-[9px] font-semibold tracking-[0.35em] text-[#d8b58d] sm:text-[10px]">
                MAISON / ORDER CONFIRMATION
              </p>

              <h2 className="mt-4 font-serif text-3xl font-normal leading-tight sm:text-4xl md:text-5xl">
                {banner?.title || 'Thank You'}
              </h2>

              <p className="mt-3 max-w-md text-xs leading-6 text-white/75 sm:text-sm">
                {banner?.subtitle ||
                  'Your order has been received. Thank you for choosing MAISON.'}
              </p>
            </div>
          </div>
        </section>

        {/* Success content */}
        <section className="border border-[#e9e4dc] bg-white px-6 py-14 text-center shadow-[0_15px_60px_rgba(41,35,31,0.05)] sm:px-12 md:py-20">

          {/* Success icon */}
          <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-[#d9c4aa] bg-[#fcfaf7]">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#a37547] text-white shadow-lg shadow-[#a37547]/20">
              <Check size={34} strokeWidth={2} />
            </div>

            <span className="absolute -right-1 -top-1 h-5 w-5 rounded-full border-4 border-white bg-[#d8b58d]" />
          </div>

          <p className="mt-9 text-[10px] font-semibold tracking-[0.4em] text-[#a37547]">
            MAISON / ORDER CONFIRMATION
          </p>

          <h1 className="mt-5 font-serif text-4xl font-normal text-[#191816] sm:text-5xl md:text-6xl">
            Thank You
          </h1>

          <p className="mt-3 font-serif text-2xl italic text-[#a37547] sm:text-3xl">
            Your order is confirmed.
          </p>

          <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-[#817b73]">
            Thank you for choosing MAISON. Your order has been received
            successfully. We appreciate your trust and look forward to
            delivering an exceptional experience.
          </p>

          {/* Order reference */}
          {id && (
            <div className="mx-auto mt-10 max-w-md border border-[#e9e4dc] bg-[#fcfaf7] px-5 py-5">
              <div className="flex items-center justify-center gap-2 text-[#a37547]">
                <PackageCheck size={17} />
                <span className="text-[10px] font-semibold tracking-[0.2em]">
                  ORDER REFERENCE
                </span>
              </div>

              <p className="mt-3 break-all font-serif text-lg text-[#29231f]">
                {id}
              </p>

              <p className="mt-2 text-[10px] text-[#8a837a]">
                Keep this reference for your order tracking.
              </p>
            </div>
          )}

          {/* Status */}
          <div className="mx-auto mt-9 grid max-w-md grid-cols-2 gap-3">
            <div className="flex items-center justify-center gap-2 bg-[#f7f5f1] px-3 py-4">
              <ShieldCheck size={17} className="text-[#a37547]" />
              <span className="text-[9px] font-semibold tracking-wider text-[#655e56] sm:text-[10px]">
                ORDER RECEIVED
              </span>
            </div>

            <div className="flex items-center justify-center gap-2 bg-[#f7f5f1] px-3 py-4">
              <PackageCheck size={17} className="text-[#a37547]" />
              <span className="text-[9px] font-semibold tracking-wider text-[#655e56] sm:text-[10px]">
                PROCESSING NEXT
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/my-orders"
              className="inline-flex items-center justify-center gap-3 bg-[#191816] px-8 py-4 text-[10px] font-semibold tracking-[0.18em] !text-white transition duration-300 hover:bg-[#a37547] hover:!text-white"
            >
              VIEW MY ORDERS
              <ArrowRight size={15} />
            </Link>

            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-3 border border-[#dcd5cb] bg-white px-8 py-4 text-[10px] font-semibold tracking-[0.18em] text-[#29231f] transition duration-300 hover:border-[#a37547] hover:bg-[#a37547] hover:!text-white"
            >
              <ShoppingBag size={15} />
              CONTINUE SHOPPING
            </Link>
          </div>

          <div className="mt-12 border-t border-[#eee9e1] pt-7">
            <p className="font-serif text-xl tracking-[0.18em] text-[#29231f]">
              MAISON
            </p>
            <p className="mt-2 text-[9px] tracking-[0.3em] text-[#a37547]">
              THE ART OF EVERYDAY LIVING
            </p>
          </div>
        </section>

        <p className="mt-6 text-center text-[10px] tracking-wider text-[#8a837a]">
          NEED ASSISTANCE? VISIT OUR CONTACT PAGE FOR SUPPORT.
        </p>
      </div>
    </main>
  );
}

export default OrderSuccess;
