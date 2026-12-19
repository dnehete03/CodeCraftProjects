import { Outlet } from 'react-router-dom';
import ScrollToTop from '../components/ScrollToTop';

/**
 * LoginLayout — Dedicated full-screen container for authentication pages.
 * Does NOT render Navbar or Footer.
 */
export default function LoginLayout() {
  return (
    <div className="min-h-screen relative bg-[#060913] text-gray-100">
      <ScrollToTop />
      <main className="min-h-screen relative z-10">
        <Outlet />
      </main>
    </div>
  );
}

