import { useEffect, useState } from 'react';
import { X, Sparkles } from 'lucide-react';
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
    <div className="maison-announcement relative z-[60] overflow-hidden">
      <div className="mx-auto flex min-h-[36px] w-full max-w-[1400px] items-center gap-3 px-4 sm:px-6 lg:px-8">

        {/* LEFT DECORATIVE ICON */}
        <div className="hidden shrink-0 items-center sm:flex">
          <Sparkles
            size={15}
            strokeWidth={1.6}
            className="text-[#c49a6c]"
          />
        </div>

        {/* RUNNING ANNOUNCEMENT */}
        <div className="maison-announcement-track-wrapper min-w-0 flex-1 overflow-hidden">
          <div className="maison-announcement-track">

            <div className="maison-announcement-content">
              <span>{announcement}</span>

              <span
                className="maison-announcement-separator"
                aria-hidden="true"
              >
                ✦
              </span>
            </div>

            <div
              className="maison-announcement-content"
              aria-hidden="true"
            >
              <span>{announcement}</span>

              <span className="maison-announcement-separator">
                ✦
              </span>
            </div>

          </div>
        </div>

        {/* CLOSE BUTTON */}
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Close announcement"
          className="maison-announcement-close flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
        >
          <X size={14} strokeWidth={1.7} />
        </button>

      </div>
    </div>
  );
}

export default AnnouncementBar;