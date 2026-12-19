import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ScrollToTop from '../components/ScrollToTop';
import { FloatingChatWidget } from '../components/chatbot/FloatingChatWidget';

export default function MainLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-cc-bg text-cc-text transition-colors duration-300">
      <ScrollToTop />
      <Navbar />
      
      {/* 
        The main content area grows to push the footer down.
        pt-24 accounts for the fixed Navbar height.
      */}
      <main className="flex-grow pt-20">
        <Outlet />
      </main>

      <Footer />
      <FloatingChatWidget />
    </div>
  );
}
