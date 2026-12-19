import { Outlet } from 'react-router-dom';
import Sidebar from '../components/dashboard/Sidebar';
import DashboardNavbar from '../components/dashboard/DashboardNavbar';
import StudentFooter from '../components/dashboard/StudentFooter';
import { FloatingChatWidget } from '../components/chatbot/FloatingChatWidget';

export default function DashboardLayout() {
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <DashboardNavbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-y-auto">
          <main className="flex-1 w-full max-w-[1920px] mx-auto p-4 sm:p-6 lg:p-8 xl:p-10">
            <Outlet />
          </main>
          <StudentFooter />
        </div>
      </div>
      <FloatingChatWidget />
    </div>
  );
}

