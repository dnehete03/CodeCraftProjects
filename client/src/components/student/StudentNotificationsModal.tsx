import { useEffect, useState } from 'react';
import { Bell, CheckCheck, X, Info, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { StudentPortalAPI } from '../../api/studentPortal.api';
import type { StudentNotification } from '../../api/studentPortal.api';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function StudentNotificationsModal({ isOpen, onClose }: NotificationsModalProps) {
  const [notifications, setNotifications] = useState<StudentNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await StudentPortalAPI.getNotifications();
      if (res.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err: any) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const handleMarkRead = async (id: string) => {
    try {
      const res = await StudentPortalAPI.markNotificationRead(id);
      if (res.success) {
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.unreadCount);
      }
    } catch (err) {
      toast.error('Failed to update notification');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await StudentPortalAPI.markAllNotificationsRead();
      if (res.success) {
        setNotifications(res.data.notifications);
        setUnreadCount(0);
        toast.success('All notifications marked as read');
      }
    } catch (err) {
      toast.error('Failed to mark all as read');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 sm:p-6 bg-black/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white dark:bg-[#151518] rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden mt-12 animate-in fade-in slide-in-from-top-4 duration-200">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-900/50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">Notifications</h3>
              <p className="text-[11px] text-gray-500 font-medium">
                {unreadCount > 0 ? `${unreadCount} unread update(s)` : 'All caught up!'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark All Read</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content List */}
        <div className="max-h-[380px] overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800/60 p-2">
          {loading ? (
            <div className="p-8 text-center space-y-3">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-gray-400">Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto" />
              <p className="text-xs font-bold text-gray-700 dark:text-gray-300">No Notifications</p>
              <p className="text-[11px] text-gray-400">Order updates and downloads will appear here.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => !n.read && handleMarkRead(n._id)}
                className={`p-3 rounded-xl transition-all cursor-pointer flex items-start gap-3 ${
                  !n.read
                    ? 'bg-blue-500/5 dark:bg-blue-500/10 border-l-4 border-blue-600'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-800/40 opacity-80'
                }`}
              >
                <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5">
                  <Info className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white truncate">
                      {n.title}
                    </h4>
                    <span className="text-[10px] text-gray-400">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 line-clamp-2">
                    {n.message}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
