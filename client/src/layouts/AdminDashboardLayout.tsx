
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminNavbar from '../components/admin/AdminNavbar.tsx';
import AdminFooter from '../components/admin/AdminFooter';
import { FloatingChatWidget } from '../components/chatbot/FloatingChatWidget';

export default function AdminDashboardLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <AdminSidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <AdminNavbar />
        <main className="flex-1 overflow-y-auto flex flex-col justify-between bg-gray-50 dark:bg-[#1a1a1a]">
          <div className="w-full max-w-[1920px] mx-auto p-4 sm:p-6 lg:p-8 xl:p-10">
            <Outlet />
          </div>
          <AdminFooter />
        </main>
      </div>
      <FloatingChatWidget />
    </div>
  );
}

