import { Bell, Menu, Search, Code2, Sun, Moon, Loader2, FolderKanban, Users, ShoppingBag, CreditCard } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useSidebar } from '../../contexts/SidebarContext';
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AdminNotificationAPI, type AdminNotificationItem } from '../../api/adminNotification.api';
import { AdminDashboardAPI, type AdminSearchResult } from '../../api/adminDashboard.api';

export default function AdminNavbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toggleSidebar, toggleMobileSidebar } = useSidebar();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Quick Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<AdminSearchResult | null>(null);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Notifications State
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    try {
      const res = await AdminNotificationAPI.getNotifications();
      if (res.success) {
        setNotifications(res.data || []);
        const unread = (res.data || []).filter((n) => !n.isRead).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      console.error('Failed to load admin notifications:', err);
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  // Quick search effect
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults(null);
      setShowSearchResults(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await AdminDashboardAPI.searchAdmin(q);
        if (res.success) {
          setSearchResults(res.data);
          setShowSearchResults(true);
        }
      } catch (err) {
        console.error('Failed to execute admin quick search:', err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await AdminNotificationAPI.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  const handleMarkAllRead = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await AdminNotificationAPI.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all notifications read:', err);
    }
  };

  const handleClearAll = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to clear all notifications?')) return;
    try {
      await AdminNotificationAPI.clearAll();
      setNotifications([]);
      setUnreadCount(0);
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

  const initials = user?.fullName
    ?.split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase() || 'A';

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsProfileOpen(false);
        setShowNotifications(false);
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleLogout = () => {
    setIsProfileOpen(false);
    logout();
    navigate('/login');
  };

  const totalResultsCount =
    (searchResults?.projects?.length || 0) +
    (searchResults?.students?.length || 0) +
    (searchResults?.orders?.length || 0) +
    (searchResults?.payments?.length || 0);

  return (
    <header className="h-16 bg-white dark:bg-[#111111] border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 sm:px-6 z-10 sticky top-0">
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
        <Link to="/admin/dashboard" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-slate-800 flex items-center justify-center text-white border border-slate-850 dark:border-slate-700 shadow-sm group-hover:scale-105 transition-transform flex-shrink-0">
            <Code2 className="w-4 h-4 text-blue-500 dark:text-blue-400" />
          </div>
          <span className="hidden sm:inline text-xl font-extrabold tracking-tight text-[#0F172A] dark:text-white font-serif">
            CodeCraft<span className="text-blue-600 dark:text-blue-500 font-semibold tracking-wide ml-0.5">Projects</span>
          </span>
        </Link>
        
        {/* Quick Search */}
        <div className="relative hidden md:block ml-2" ref={searchRef}>
          <div className="relative">
            {isSearching ? (
              <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500 animate-spin" />
            ) : (
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            )}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                if (searchQuery.trim() && searchResults) setShowSearchResults(true);
              }}
              placeholder="Quick search projects, students, orders, payments..."
              className="pl-9 pr-4 py-2 w-64 lg:w-80 bg-gray-100 dark:bg-[#1a1a1a] border-transparent rounded-lg text-sm outline-none focus:bg-white dark:focus:bg-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>

          {/* Quick Search Results Dropdown */}
          {showSearchResults && (
            <div className="absolute left-0 mt-2 w-96 max-h-[420px] overflow-y-auto bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 z-50 p-2 text-xs">
              {totalResultsCount === 0 ? (
                <div className="p-6 text-center text-gray-400">
                  <Search className="w-6 h-6 mx-auto mb-1.5 opacity-40" />
                  No results found for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Projects */}
                  {searchResults?.projects && searchResults.projects.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        <FolderKanban className="w-3 h-3 text-blue-500" /> Projects ({searchResults.projects.length})
                      </div>
                      {searchResults.projects.map((p) => (
                        <Link
                          key={p._id}
                          to="/admin/projects"
                          onClick={() => setShowSearchResults(false)}
                          className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
                        >
                          <span className="font-semibold text-gray-800 dark:text-gray-200 truncate">{p.title}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-600 font-bold ml-2">₹{p.price}</span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Students */}
                  {searchResults?.students && searchResults.students.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        <Users className="w-3 h-3 text-purple-500" /> Students ({searchResults.students.length})
                      </div>
                      {searchResults.students.map((st) => (
                        <Link
                          key={st._id}
                          to={`/admin/students/${st._id}`}
                          onClick={() => setShowSearchResults(false)}
                          className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
                        >
                          <div>
                            <div className="font-semibold text-gray-800 dark:text-gray-200">{st.fullName}</div>
                            <div className="text-[10px] text-gray-400">{st.email}</div>
                          </div>
                          <span className="text-[10px] text-gray-400 capitalize">{st.accountStatus || 'active'}</span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Orders */}
                  {searchResults?.orders && searchResults.orders.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        <ShoppingBag className="w-3 h-3 text-emerald-500" /> Orders ({searchResults.orders.length})
                      </div>
                      {searchResults.orders.map((o) => (
                        <Link
                          key={o._id}
                          to={`/admin/orders/${o._id}`}
                          onClick={() => setShowSearchResults(false)}
                          className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
                        >
                          <div>
                            <div className="font-semibold text-gray-800 dark:text-gray-200">Order #{o._id.slice(-8).toUpperCase()}</div>
                            <div className="text-[10px] text-gray-400">{o.studentId?.fullName || 'Student'}</div>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-gray-900 dark:text-white">₹{o.totalAmount}</span>
                            <div className="text-[10px] text-emerald-500">{o.paymentStatus}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Payments */}
                  {searchResults?.payments && searchResults.payments.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        <CreditCard className="w-3 h-3 text-amber-500" /> Payments ({searchResults.payments.length})
                      </div>
                      {searchResults.payments.map((pm) => (
                        <Link
                          key={pm._id}
                          to="/admin/payments"
                          onClick={() => setShowSearchResults(false)}
                          className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
                        >
                          <div>
                            <div className="font-semibold text-gray-800 dark:text-gray-200">Pay ID: {pm.razorpayPaymentId || pm._id}</div>
                            <div className="text-[10px] text-gray-400">{pm.studentId?.fullName || 'Student'}</div>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-gray-900 dark:text-white">₹{pm.amount >= 100 ? pm.amount / 100 : pm.amount}</span>
                            <div className="text-[10px] text-teal-500 font-bold">{pm.status}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-5">
        <button
          onClick={toggleTheme}
          className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Bell notification button with dropdown */}
        <div className="relative" ref={notificationsRef}>
          <button 
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors focus:outline-none cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 bg-rose-500 text-white text-[10px] font-bold px-1.5 flex items-center justify-center rounded-full ring-2 ring-white dark:ring-[#111111] animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div
              className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white dark:bg-gray-800 shadow-xl ring-1 ring-black/5 dark:ring-white/10 z-50 overflow-hidden border border-gray-100 dark:border-gray-700"
              role="menu"
              style={{ animation: 'fadeInDown 0.15s ease-out' }}
            >
              {/* Header */}
              <div className="border-b border-gray-100 dark:border-gray-700 p-4 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-gray-900 dark:text-white">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-100 dark:bg-blue-900/30 text-blue-755 dark:text-blue-400 rounded-full">
                      {unreadCount} unread
                    </span>
                  )}
                </div>
                <div className="flex gap-2.5">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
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
              <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-[350px] overflow-y-auto">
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
                        !n.isRead ? 'bg-blue-50/20 dark:bg-blue-900/5' : ''
                      }`}
                    >
                      {/* Icon prefix */}
                      <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0">
                        <Bell className="w-4 h-4" />
                      </div>

                      {/* Title & Msg */}
                      <div className="flex-1 min-w-0 pr-6">
                        <p className={`font-bold text-gray-900 dark:text-white ${!n.isRead ? 'pr-2' : ''}`}>{n.title}</p>
                        <p className="text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">{n.message}</p>
                        <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-1">
                          {new Date(n.createdAt).toLocaleDateString('en-IN', { hour: 'numeric', minute: '2-digit' })}
                        </p>
                      </div>

                      {/* Unread circle mark button */}
                      {!n.isRead && (
                        <button
                          type="button"
                          onClick={(e) => handleMarkAsRead(n._id, e)}
                          className="absolute right-4 top-4 w-2 h-2 bg-blue-600 hover:scale-125 rounded-full transition-transform cursor-pointer"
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
                  to="/admin/notifications"
                  onClick={() => setShowNotifications(false)}
                  className="block py-3 text-center text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  View All Notifications
                </Link>
              </div>
            </div>
          )}
        </div>
        
        {/* Profile section with dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-3 pl-5 border-l border-gray-200 dark:border-gray-800 focus:outline-none"
            aria-haspopup="true"
            aria-expanded={isProfileOpen}
          >
            <div className="hidden sm:block text-right">
              <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">
                {user?.fullName || 'Administrator'}
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold">
                {user?.role || 'Admin'}
              </p>
            </div>
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.fullName}
                className="w-9 h-9 rounded-full object-cover border border-blue-200 dark:border-blue-800 shadow-sm"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.onerror = null;
                  target.style.display = 'none';
                  target.parentElement?.querySelector('.avatar-fallback')?.classList.remove('hidden');
                }}
              />
            ) : null}
            <div
              className={`w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-700 dark:text-blue-400 font-bold text-sm shadow-sm ${user?.avatar ? 'hidden avatar-fallback' : ''}`}
            >
              {initials}
            </div>
          </button>

          {/* Dropdown */}
          {isProfileOpen && (
            <div
              className="absolute right-0 mt-2 w-64 rounded-xl bg-white dark:bg-gray-800 shadow-xl ring-1 ring-black/5 dark:ring-white/10 z-50 overflow-hidden"
              role="menu"
              style={{ animation: 'fadeInDown 0.15s ease-out' }}
            >
              {/* Profile header */}
              <div className="border-b border-gray-100 dark:border-gray-700 p-4">
                <div className="flex items-center gap-3">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.fullName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-700 dark:text-blue-400 font-bold text-sm">
                      {initials}
                    </div>
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {user?.fullName || 'Administrator'}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {user?.email || 'admin@codecraft.com'}
                    </span>
                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                      {user?.role || 'Admin'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Menu items */}
              <div className="py-1" role="none">
                <Link
                  to="/admin/profile"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  role="menuitem"
                >
                  <span>👤</span> My Profile
                </Link>
                <Link
                  to="/admin/settings"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  role="menuitem"
                >
                  <span>⚙️</span> Settings
                </Link>
                <Link
                  to="/admin/change-password"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  role="menuitem"
                >
                  <span>🔑</span> Change Password
                </Link>
                <Link
                  to="/admin/activity-logs"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  role="menuitem"
                >
                  <span>📜</span> Activity Logs
                </Link>
              </div>

              {/* Logout */}
              <div className="border-t border-gray-100 dark:border-gray-700 py-1">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  role="menuitem"
                >
                  <span>🚪</span> Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Inline animation keyframes */}
      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </header>
  );
}
