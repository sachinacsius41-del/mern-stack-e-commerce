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
    <div className="maison-announcement relative z-[60] flex min-h-[36px] items-center overflow-hidden">

      {/* TOP BRONZE LINE */}
      <div className="maison-announcement-line maison-announcement-top" />

      {/* RUNNING TEXT */}
      <div className="maison-announcement-track-wrapper flex min-w-0 flex-1 items-center overflow-hidden">
        <div className="maison-announcement-track">
          <div className="maison-announcement-content">
            <span>{announcement}</span>
            <span className="maison-announcement-separator">✦</span>
          </div>

          <div
            className="maison-announcement-content"
            aria-hidden="true"
          >
            <span>{announcement}</span>
            <span className="maison-announcement-separator">✦</span>
          </div>
        </div>
      </div>

      {/* CLOSE BUTTON */}
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Close announcement"
        className="maison-announcement-close absolute right-3 top-1/2 z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-white/60 transition-all duration-300 hover:bg-[#a37547]/20 hover:text-white"
      >
        <X size={13} strokeWidth={1.7} />
      </button>

      {/* BOTTOM BRONZE LINE */}
      <div className="maison-announcement-line maison-announcement-bottom" />
    </div>
  );
}

export default AnnouncementBar;
