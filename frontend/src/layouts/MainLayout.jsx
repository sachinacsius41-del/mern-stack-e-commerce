import { Outlet } from 'react-router-dom';
import AnnouncementBar from '../components/layout/AnnouncementBar';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import CustomerChatWidget from '../components/chat/CustomerChatWidget';

function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f5f1]">
      <AnnouncementBar />
      <Navbar />

      <main className="maison-page flex-1">
        <div className="maison-page-enter min-h-full">
          <Outlet />
        </div>
      </main>

      <Footer />

      <CustomerChatWidget />
    </div>
  );
}

export default MainLayout;