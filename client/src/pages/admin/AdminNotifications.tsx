import React, { useEffect, useState } from 'react';
import { 
  Bell, 
  Info, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  Loader2, 
  AlertCircle,
  User,
  ArrowUpRight
} from 'lucide-react';
import { AdminNotificationAPI } from '../../api/adminNotification.api';
import type { AdminNotificationItem } from '../../api/adminNotification.api';
import toast from 'react-hot-toast';

export const AdminNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await AdminNotificationAPI.getNotifications();
      if (res.success) {
        setNotifications(res.data || []);
      }
    } catch (err: any) {
      toast.error('Failed to load system notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'Success':
        return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'Warning':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'Error':
        return <XCircle className="w-5 h-5 text-rose-500" />;
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400';
      case 'Medium':
        return 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400';
      default:
        return 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400';
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex justify-between items-center bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
            <Bell className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">System Alerts Center</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Real-time alerts for student registration, coupons, checkout payments, and refund cycles.</p>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <p className="text-sm text-gray-500 font-medium">Fetching alerts stream...</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 p-12 text-center rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-3">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto" />
          <h3 className="font-bold text-gray-900 dark:text-white">No Notifications Available</h3>
          <p className="text-sm text-gray-500">System registers alerts dynamically when transactions occur.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div 
              key={n._id}
              className={`p-5 bg-white dark:bg-gray-800 rounded-xl border border-gray-150 dark:border-gray-700 shadow-sm transition-all hover:-translate-y-0.5 flex gap-4 items-start ${
                !n.isRead ? 'border-l-4 border-l-blue-600' : ''
              }`}
            >
              <div className="mt-0.5">{getIcon(n.type)}</div>
              
              <div className="flex-1 space-y-1">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-bold text-gray-900 dark:text-white text-sm">{n.title}</h4>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 font-bold uppercase tracking-wider rounded-full ${getPriorityBadge(n.priority)}`}>
                      {n.priority}
                    </span>
                    <span className="text-[10px] text-gray-400">{new Date(n.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-300">{n.message}</p>
                
                {n.userId && (
                  <div className="flex items-center gap-2 text-xs text-gray-400 pt-1">
                    <User className="w-3.5 h-3.5" />
                    <span>User: <strong>{n.userId.fullName}</strong> ({n.userId.email})</span>
                  </div>
                )}

                {n.actionUrl && (
                  <div className="pt-2">
                    <a 
                      href={n.actionUrl}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      View Details
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminNotifications;
