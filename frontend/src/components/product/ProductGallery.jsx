
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';

const DEMO_IMAGES = [
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=85',
];

function ProductGallery({ images = [], productName = 'Product' }) {
  const normalizedImages = images
    .map((image) => {
      if (typeof image === 'string') return image;
      return image?.url || image?.secure_url || '';
    })
    .filter(Boolean);

  // Demo images are used only when the product has no uploaded images.
  const gallery = normalizedImages.length ? normalizedImages : DEMO_IMAGES;

  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState([]);

  useEffect(() => {
    setActiveIndex(0);
    setFailedImages([]);
  }, [productName, images]);

  const previousImage = () => {
    setActiveIndex((index) =>
      index === 0 ? gallery.length - 1 : index - 1,
    );
  };

  const nextImage = () => {
    setActiveIndex((index) =>
      index === gallery.length - 1 ? 0 : index + 1,
    );
  };

  const markImageFailed = (index) => {
    setFailedImages((current) =>
      current.includes(index) ? current : [...current, index],
    );
  };

  return (
    <div className="min-w-0">
      <div className="group relative aspect-[4/5] overflow-hidden rounded-sm bg-[#f2f0ec]">
        {!failedImages.includes(activeIndex) ? (
          <img
            key={gallery[activeIndex]}
            src={gallery[activeIndex]}
            alt={`${productName} - Image ${activeIndex + 1}`}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.025]"
            onError={() => markImageFailed(activeIndex)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#f7f5f1] to-[#e9e3da] text-[#a37547]">
            <ImageIcon size={38} strokeWidth={1} />
            <span className="text-[10px] tracking-[0.3em]">MAISON</span>
            <span className="text-xs text-[#948c82]">Product image unavailable</span>
          </div>
        )}

        {gallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={previousImage}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#191816] opacity-100 shadow-md transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              onClick={nextImage}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#191816] opacity-100 shadow-md transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        <span className="absolute bottom-4 right-4 bg-white/90 px-3 py-1.5 text-[10px] tracking-widest text-[#55504a]">
          {activeIndex + 1} / {gallery.length}
        </span>
      </div>

      {gallery.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {gallery.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View image ${index + 1}`}
              className={`aspect-square overflow-hidden rounded-sm border transition ${
                activeIndex === index
                  ? 'border-[#a37547]'
                  : 'border-transparent hover:border-[#c9b9a7]'
              }`}
            >
              {!failedImages.includes(index) ? (
                <img
                  src={image}
                  alt={`${productName} thumbnail ${index + 1}`}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  onError={() => markImageFailed(index)}
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-[#f2f0ec] text-[#a37547]">
                  <ImageIcon size={20} />
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {!normalizedImages.length && (
        <p className="mt-3 text-[10px] text-[#a39a8e]">
          Demo preview images · Upload product photos from the admin panel to replace them.
        </p>
      )}
    </div>
  );
}

export default ProductGallery;
