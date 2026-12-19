import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Trash2, CheckCircle2, AlertCircle, ShoppingBag, Loader2, Tag, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import authApi from '../../api/auth.api';

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: 'Success' | 'Error' | 'Warning' | 'Info';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  read: boolean;
  isRead: boolean;
  createdAt: string;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await authApi.get('/student/notifications').then((r) => r.data);
      if (res.success) {
        setNotifications(res.data || []);
      }
    } catch (error) {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id: string) => {
    try {
      await authApi.patch(`/student/notifications/${id}/read`);
      setNotifications(
        notifications.map((n) => (n._id === id ? { ...n, read: true, isRead: true } : n))
      );
    } catch (error) {
      toast.error('Failed to mark read');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await authApi.delete(`/student/notifications/${id}`);
      setNotifications(notifications.filter((n) => n._id !== id));
      toast.success('Notification deleted');
    } catch (error) {
      toast.error('Failed to delete notification');
    }
  };

  const handleClearAll = async () => {
    try {
      await authApi.delete('/student/notifications/delete-all');
      setNotifications([]);
      toast.success('All notifications cleared');
    } catch (error) {
      toast.error('Failed to clear notifications');
    }
  };

  const getIcon = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes('purchase') || t.includes('order'))
      return <ShoppingBag className="w-5 h-5 text-emerald-500" />;
    if (t.includes('coupon') || t.includes('discount'))
      return <Tag className="w-5 h-5 text-amber-500" />;
    if (t.includes('success'))
      return <CheckCircle2 className="w-5 h-5 text-blue-500" />;
    return <AlertCircle className="w-5 h-5 text-gray-500" />;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="glass rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Bell className="w-6 h-6 text-primary-500" /> Notifications
          </h1>
          <p className="text-gray-500 mt-1">Stay updated with your latest purchases, downloads, and security alerts.</p>
        </div>
        {notifications.length > 0 && (
          <button
            onClick={handleClearAll}
            className="flex items-center gap-2 px-4 py-2 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 font-medium rounded-xl hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors text-xs font-bold"
          >
            <Trash2 className="w-4 h-4" /> Clear All
          </button>
        )}
      </div>

      <div className="glass rounded-3xl p-6 sm:p-8 min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500 mb-4" />
            <p className="text-gray-500 text-xs">Loading notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
              <Bell className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">You're all caught up!</h3>
            <p className="text-gray-500 text-xs">You have no active notifications right now.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {notifications.map((notif) => {
                const isRead = notif.read || notif.isRead;
                return (
                  <motion.div
                    key={notif._id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`relative p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors border ${
                      isRead
                        ? 'bg-gray-50 dark:bg-gray-800/30 border-transparent'
                        : 'bg-white dark:bg-gray-800 border-primary-100 dark:border-primary-500/30 shadow-sm'
                    }`}
                  >
                    {!isRead && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-12 bg-primary-500 rounded-r-full" />
                    )}

                    <div className="flex gap-4 min-w-0">
                      <div
                        className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
                          isRead
                            ? 'bg-gray-100 dark:bg-gray-700'
                            : 'bg-primary-50 dark:bg-primary-500/10'
                        }`}
                      >
                        {getIcon(notif.title)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4
                            className={`font-bold truncate ${
                              isRead
                                ? 'text-gray-700 dark:text-gray-300'
                                : 'text-gray-900 dark:text-white'
                            }`}
                          >
                            {notif.title}
                          </h4>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              notif.priority === 'High' || notif.priority === 'Critical'
                                ? 'bg-rose-500/10 text-rose-500'
                                : 'bg-blue-500/10 text-blue-500'
                            }`}
                          >
                            {notif.priority || 'Medium'}
                          </span>
                        </div>
                        <p className="text-gray-500 text-xs mt-1 leading-relaxed">
                          {notif.message}
                        </p>
                        <span className="text-[10px] text-gray-400 font-medium mt-2 block">
                          {new Date(notif.createdAt).toLocaleDateString('en-IN')} at{' '}
                          {new Date(notif.createdAt).toLocaleTimeString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      {!isRead && (
                        <button
                          onClick={() => handleMarkRead(notif._id)}
                          className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/10 rounded-lg transition-colors"
                          title="Mark as read"
                        >
                          <Check className="w-5 h-5" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(notif._id)}
                        className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors"
                        title="Delete notification"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
