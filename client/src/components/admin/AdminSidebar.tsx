import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  ShoppingBag, 
  CreditCard, 
  FileText, 
  BarChart3, 
  Tag, 
  Settings, 
  ShieldCheck, 
  MessageSquare, 
  Ticket, 
  Globe, 
  LogOut,
  FolderTree,
  X,
  RotateCcw
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSidebar } from '../../contexts/SidebarContext';

export default function AdminSidebar() {
  const location = useLocation();
  const { logout } = useAuth();
  const { isCollapsed, isMobileOpen, closeMobileSidebar } = useSidebar();
  const [hoveredTooltip, setHoveredTooltip] = useState<{ text: string; top: number } | null>(null);

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Projects', path: '/admin/projects', icon: FolderTree },
    { name: 'Categories', path: '/admin/categories', icon: Tag },
    { name: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { name: 'Payments', path: '/admin/payments', icon: CreditCard },
    { name: 'Invoices', path: '/admin/invoices', icon: FileText },
    { name: 'Refunds', path: '/admin/refunds', icon: RotateCcw },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Reviews', path: '/admin/reviews', icon: MessageSquare },
    { name: 'Coupons', path: '/admin/coupons', icon: Ticket },
    { name: 'Licenses', path: '/admin/licenses', icon: ShieldCheck },
    { name: 'Website CMS', path: '/admin/website', icon: Globe },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  ];

  const bottomItems = [
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  // Handle Escape key to close mobile drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileOpen) {
        closeMobileSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, closeMobileSidebar]);

  const renderLinks = (items: any[], isMobile: boolean = false) => (
    <ul className="space-y-1">
      {items.map((item) => {
        const isActive = location.pathname.startsWith(item.path);
        const collapsedOnDesktop = !isMobile && isCollapsed;

        return (
          <li key={item.name} className="relative">
            <Link
              to={item.path}
              title={collapsedOnDesktop ? item.name : undefined}
              onClick={isMobile ? closeMobileSidebar : undefined}
              onMouseEnter={(e) => {
                if (collapsedOnDesktop) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setHoveredTooltip({ text: item.name, top: rect.top + rect.height / 2 });
                }
              }}
              onMouseLeave={() => {
                if (collapsedOnDesktop) {
                  setHoveredTooltip(null);
                }
              }}
              className={`flex items-center ${
                collapsedOnDesktop ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2'
              } rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {(!collapsedOnDesktop || isMobile) && (
                <span className="font-serif font-medium truncate tracking-tight">{item.name}</span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* ================= DESKTOP SIDEBAR ================= */}
      <aside 
        className={`${
          isCollapsed ? 'w-16' : 'w-64'
        } bg-white dark:bg-[#111111] border-r border-gray-200 dark:border-gray-800 flex-shrink-0 hidden lg:flex flex-col h-full overflow-x-hidden overflow-y-hidden shadow-lg transition-all duration-300 ease-in-out select-none`}
      >
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-2.5 hide-scrollbar flex flex-col gap-4 pt-3">
          <div>
            {!isCollapsed && (
              <p className="px-3 text-[11px] font-serif font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Management</p>
            )}
            {renderLinks(menuItems, false)}
          </div>
        </div>

        <div className="p-2.5 border-t border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-transparent flex-shrink-0">
          {!isCollapsed && (
            <p className="px-3 text-[11px] font-serif font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">System</p>
          )}
          {renderLinks(bottomItems, false)}

          <div className="relative mt-1">
            <button
              onClick={logout}
              title={isCollapsed ? "Logout System" : undefined}
              onMouseEnter={(e) => {
                if (isCollapsed) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setHoveredTooltip({ text: "Logout System", top: rect.top + rect.height / 2 });
                }
              }}
              onMouseLeave={() => {
                if (isCollapsed) {
                  setHoveredTooltip(null);
                }
              }}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2'
              } rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors font-serif font-medium`}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span>Logout System</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Floating Tooltip in Collapsed Mode */}
      {isCollapsed && hoveredTooltip && (
        <div
          style={{ top: `${hoveredTooltip.top}px` }}
          className="fixed left-[72px] -translate-y-1/2 px-3 py-1.5 bg-gray-900 text-white text-xs font-serif font-semibold rounded-lg shadow-2xl z-50 whitespace-nowrap pointer-events-none transition-opacity duration-150 animate-in fade-in"
        >
          {hoveredTooltip.text}
        </div>
      )}

      {/* ================= MOBILE DRAWER ================= */}
      {/* Backdrop */}
      {isMobileOpen && (
        <div 
          onClick={closeMobileSidebar}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
        />
      )}

      {/* Drawer */}
      <div 
        className={`fixed inset-y-0 left-0 w-64 bg-white dark:bg-[#111111] z-50 lg:hidden flex flex-col border-r border-gray-200 dark:border-gray-800 transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <span className="font-serif font-bold text-lg tracking-tight text-gray-900 dark:text-white">Admin Menu</span>
          <button 
            onClick={closeMobileSidebar} 
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors"
            aria-label="Close admin menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 hide-scrollbar flex flex-col gap-6">
          <div>
            <p className="px-3 text-[11px] font-serif font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3">Management</p>
            {renderLinks(menuItems, true)}
          </div>
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex-shrink-0">
          <p className="px-3 text-[11px] font-serif font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3">System</p>
          {renderLinks(bottomItems, true)}

          <button
            onClick={() => {
              closeMobileSidebar();
              logout();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 mt-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors font-serif font-medium"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout System</span>
          </button>
        </div>
      </div>
    </>
  );
}
