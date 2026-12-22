
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import api from '../../store/api/apiSlice';

function AnnouncementBar() {
  const [announcement, setAnnouncement] = useState('');
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchAnnouncement = async () => {
      try {
        const { data } = await api.get('/settings');

        if (isMounted) {
          setAnnouncement(
            String(data?.settings?.announcementText || '').trim()
          );
        }
      } catch (error) {
        console.error('Announcement fetch failed:', error);
      }
    };

    fetchAnnouncement();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!announcement || !visible) return null;

  return (
    <div className="relative flex min-h-9 items-center justify-center bg-neutral-950 px-10 py-2 text-center text-[9px] tracking-[0.16em] text-white sm:text-[10px]">
      <p>{announcement}</p>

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
