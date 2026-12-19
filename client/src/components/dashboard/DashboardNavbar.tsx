import { Bell, Search, Menu, UserCircle, Settings, LogOut, Code2, Sun, Moon, Heart, ShoppingCart } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useSidebar } from '../../contexts/SidebarContext';
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { StudentPortalAPI, type StudentNotification } from '../../api/studentPortal.api';
import { getImageUrl } from '../../utils/imageUrl';

export default function DashboardNavbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toggleSidebar, toggleMobileSidebar } = useSidebar();
  const { cartCount } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  // Student Notifications State
  const [notifications, setNotifications] = useState<StudentNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    try {
      const res = await StudentPortalAPI.getNotifications();
      if (res.success && res.data) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await StudentPortalAPI.markNotificationRead(id);
      if (res.success && res.data) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };

  const handleMarkAllRead = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await StudentPortalAPI.markAllNotificationsRead();
      if (res.success && res.data) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  const handleClearAll = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to clear all notifications?')) return;
    try {
      const res = await StudentPortalAPI.clearAllNotifications();
      if (res.success && res.data) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      console.error('Failed to clear notifications:', err);
    }
  };

  const handleSidebarToggle = () => {
    if (window.innerWidth >= 1024) {
      toggleSidebar();
    } else {
      toggleMobileSidebar();
    }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setShowDropdown(false);
        setShowNotifications(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-10 sticky top-0">

      <div className="flex items-center gap-3 sm:gap-4">
        {/* ☰ Sidebar Toggle */}
        <button
          onClick={handleSidebarToggle}
          className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors focus:outline-none"
          title="Toggle Sidebar"
          aria-label="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Company Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-slate-800 flex items-center justify-center text-white border border-slate-850 dark:border-slate-700 shadow-sm group-hover:scale-105 transition-transform flex-shrink-0">
            <Code2 className="w-4 h-4 text-blue-500 dark:text-blue-400" />
          </div>
          <span className="hidden sm:inline text-xl font-extrabold tracking-tight text-[#0F172A] dark:text-white font-serif">
            CodeCraft<span className="text-blue-600 dark:text-blue-500 font-semibold tracking-wide ml-0.5">Projects</span>
          </span>
        </Link>

        <div className="relative hidden md:block ml-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search projects..."
            className="pl-9 pr-4 py-2 w-56 lg:w-64 bg-gray-100 dark:bg-gray-800 border-transparent rounded-full text-sm outline-none focus:bg-white dark:focus:bg-gray-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Day/Night Theme Toggle Icon */}
        <button
          onClick={toggleTheme}
          className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Wishlist Icon */}
        <Link 
          to="/student/wishlist"
          className="relative p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
        >
          <Heart className="w-5 h-5" />
          {wishlist?.projects?.length ? (
            <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-rose-500 rounded-full text-white text-[9px] flex items-center justify-center font-bold shadow-sm">
              {wishlist.projects.length}
            </span>
          ) : null}
        </Link>

        {/* Cart Icon */}
        <Link 
          to="/student/cart"
          className="relative p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
        >
          <ShoppingCart className="w-5 h-5" />
          {cartCount > 0 ? (
            <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-primary-500 rounded-full text-white text-[9px] flex items-center justify-center font-bold shadow-sm">
              {cartCount}
            </span>
          ) : null}
        </Link>

        {/* Notifications Icon with Dropdown */}
        <div className="relative" ref={notificationsRef}>
          <button 
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors focus:outline-none cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 bg-rose-500 text-white text-[10px] font-bold px-1.5 flex items-center justify-center rounded-full ring-2 ring-white dark:ring-gray-900 animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-gray-850 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-1 overflow-hidden z-50"
              >
                {/* Header */}
                <div className="border-b border-gray-100 dark:border-gray-700 p-4 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-gray-900 dark:text-white font-semibold">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 text-[10px] bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 font-bold rounded-full">
                        {unreadCount} unread
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2.5">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-semibold text-primary-600 hover:underline dark:text-primary-400 cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAll}
                        className="text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400 cursor-pointer"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                </div>

                {/* Latest 5 List */}
                <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-[300px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-400 dark:text-gray-550 flex flex-col items-center gap-2">
                      <Bell className="w-8 h-8 opacity-40" />
                      <span className="text-xs">No notifications yet.</span>
                    </div>
                  ) : (
                    notifications.slice(0, 5).map((n) => (
                      <div 
                        key={n._id} 
                        className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors flex gap-3 text-xs relative ${
                          !n.read ? 'bg-primary-50/10 dark:bg-primary-500/5' : ''
                        }`}
                      >
                        {/* Icon prefix */}
                        <div className="w-8 h-8 rounded-lg bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 flex items-center justify-center flex-shrink-0">
                          <Bell className="w-4 h-4" />
                        </div>

                        {/* Title & Msg */}
                        <div className="flex-1 min-w-0 pr-6">
                          <p className={`font-semibold text-gray-900 dark:text-white ${!n.read ? 'pr-2' : ''}`}>{n.title}</p>
                          <p className="text-gray-550 dark:text-gray-400 mt-0.5 leading-relaxed">{n.message}</p>
                          <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">
                            {new Date(n.createdAt).toLocaleDateString('en-IN', { hour: 'numeric', minute: '2-digit' })}
                          </p>
                        </div>

                        {/* Unread dot indicator button */}
                        {!n.read && (
                          <button
                            type="button"
                            onClick={(e) => handleMarkAsRead(n._id, e)}
                            className="absolute right-4 top-4 w-2 h-2 bg-primary-600 hover:scale-125 rounded-full transition-transform cursor-pointer"
                            title="Mark as read"
                          />
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* View All Footer */}
                <div className="border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                  <Link
                    to="/student/notifications"
                    onClick={() => setShowNotifications(false)}
                    className="block py-2.5 text-center text-[11px] font-bold text-primary-600 dark:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    View All Notifications
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-700 relative" ref={dropdownRef}>
          <div className="hidden sm:block text-right">
            <p className="text-sm font-semibold text-gray-900 dark:text-white leading-tight">
              {user?.fullName || 'Student'}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {user?.role || 'Student'}
            </p>
          </div>
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-sm shadow-sm cursor-pointer hover:shadow-md transition-shadow focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 overflow-hidden"
          >
            {user?.avatar && !user.avatar.includes('ui-avatars.com') ? (
              <img 
                key={user.avatar}
                src={getImageUrl(user.avatar)} 
                alt="Avatar" 
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                className="w-full h-full object-cover rounded-full" 
              />
            ) : (
              user?.fullName?.charAt(0).toUpperCase() || 'S'
            )}
          </button>

          {/* Dropdown Menu */}
          <AnimatePresence>
            {showDropdown && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 top-14 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-1 overflow-hidden z-50"
              >
                <Link 
                  to="/student/profile" 
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <UserCircle className="w-4 h-4" /> Profile
                </Link>
                <Link 
                  to="/student/settings" 
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <Settings className="w-4 h-4" /> Settings
                </Link>
                <div className="h-px bg-gray-100 dark:bg-gray-700 my-1" />
                <button 
                  onClick={() => {
                    setShowDropdown(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
