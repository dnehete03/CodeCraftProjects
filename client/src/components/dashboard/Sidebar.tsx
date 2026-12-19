import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Heart, 
  Download, 
  ShoppingBag, 
  UserCircle, 
  Settings, 
  HelpCircle, 
  Shield, 
  LogOut, 
  Search, 
  Package, 
  X, 
  ShoppingCart, 
  CreditCard, 
  Bell, 
  Bot 
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSidebar } from '../../contexts/SidebarContext';

export default function Sidebar() {
  const location = useLocation();
  const { logout } = useAuth();
  const { isCollapsed, isMobileOpen, closeMobileSidebar } = useSidebar();
  const [hoveredTooltip, setHoveredTooltip] = useState<{ text: string; top: number } | null>(null);

  const sections = [
    {
      title: '', // No title for Dashboard
      items: [
        { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard }
      ]
    },
    {
      title: 'Marketplace',
      items: [
        { name: 'Browse Projects', path: '/student/projects', icon: Search }
      ]
    },
    {
      title: 'Library',
      items: [
        { name: 'My Purchases', path: '/student/purchases', icon: Package },
        { name: 'Downloads', path: '/student/downloads', icon: Download },
        { name: 'AI Mock Interview', path: '/student/interview', icon: Bot }
      ]
    },
    {
      title: 'Shopping',
      items: [
        { name: 'Wishlist', path: '/student/wishlist', icon: Heart },
        { name: 'Cart', path: '/student/cart', icon: ShoppingCart },
        { name: 'Orders', path: '/student/orders', icon: ShoppingBag }
      ]
    },
    {
      title: 'Account',
      items: [
        { name: 'Profile', path: '/student/profile', icon: UserCircle },
        { name: 'Payment History', path: '/student/invoices', icon: CreditCard },
        { name: 'Notifications', path: '/student/notifications', icon: Bell },
        { name: 'Security', path: '/student/security', icon: Shield },
        { name: 'Settings', path: '/student/settings', icon: Settings },
        { name: 'Support', path: '/student/support', icon: HelpCircle }
      ]
    }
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
        const isActive = location.pathname === item.path;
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
                  ? 'bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 font-medium' 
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
        } bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex-shrink-0 hidden lg:flex flex-col h-full overflow-x-hidden overflow-y-hidden transition-all duration-300 ease-in-out select-none`}
      >
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-2.5 hide-scrollbar flex flex-col gap-2.5 pt-3">
          {sections.map((section, idx) => (
            <div key={idx} className={section.title ? "mt-1" : ""}>
              {section.title && !isCollapsed && (
                <p className="px-3 text-[10px] font-serif font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">{section.title}</p>
              )}
              {renderLinks(section.items, false)}
            </div>
          ))}
        </div>

        <div className="p-2.5 border-t border-gray-200 dark:border-gray-800 flex-shrink-0">
          <div className="relative">
            <button
              onClick={logout}
              title={isCollapsed ? "Logout" : undefined}
              onMouseEnter={(e) => {
                if (isCollapsed) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setHoveredTooltip({ text: "Logout", top: rect.top + rect.height / 2 });
                }
              }}
              onMouseLeave={() => {
                if (isCollapsed) {
                  setHoveredTooltip(null);
                }
              }}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2'
              } rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all duration-200 font-serif font-medium`}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span className="font-medium">Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Floating Tooltip in Collapsed Mode (Outside scroll container to prevent horizontal overflow and clipping) */}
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
        className={`fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-900 z-50 lg:hidden flex flex-col border-r border-gray-200 dark:border-gray-800 transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <span className="font-serif font-bold text-lg tracking-tight text-gray-900 dark:text-white">Menu</span>
          <button 
            onClick={closeMobileSidebar} 
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 hide-scrollbar flex flex-col gap-4">
          {sections.map((section, idx) => (
            <div key={idx} className={section.title ? "mt-2" : ""}>
              {section.title && (
                <p className="px-3 text-[10px] font-serif font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5">{section.title}</p>
              )}
              {renderLinks(section.items, true)}
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex-shrink-0">
          <button
            onClick={() => {
              closeMobileSidebar();
              logout();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 mt-1 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors font-serif font-medium"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}
