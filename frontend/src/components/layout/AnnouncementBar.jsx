
import { useState } from 'react';
import { X } from 'lucide-react';

function AnnouncementBar() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="relative flex min-h-9 items-center justify-center bg-neutral-950 px-10 py-2 text-center text-[9px] tracking-[0.16em] text-white sm:text-[10px]">
      <p>
        COMPLIMENTARY SHIPPING ON ORDERS OVER ₹2,500
      </p>

      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Close announcement"
        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 transition hover:text-white"
      >
        <X size={14} />
      </button>
    </div>
  );
}

export default AnnouncementBar;
