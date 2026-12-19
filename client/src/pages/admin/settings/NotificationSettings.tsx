import { useOutletContext } from 'react-router-dom';

export default function NotificationSettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-4 text-xs">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">Global Notification Triggers</h3>
      <div className="space-y-3 font-semibold text-gray-800 dark:text-gray-200">
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700/50 rounded-xl">
          <span>Enable Email Notifications</span>
          <input
            type="checkbox"
            checked={settings.notifications.emailNotifications}
            onChange={(e) => handleNestedChange('notifications', 'emailNotifications', e.target.checked)}
            className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
          />
        </div>

        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700/50 rounded-xl">
          <span>Enable Push Web Notifications</span>
          <input
            type="checkbox"
            checked={settings.notifications.pushNotifications}
            onChange={(e) => handleNestedChange('notifications', 'pushNotifications', e.target.checked)}
            className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
          />
        </div>

        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700/50 rounded-xl">
          <span>Enable Direct SMS Notifications</span>
          <input
            type="checkbox"
            checked={settings.notifications.smsNotifications}
            onChange={(e) => handleNestedChange('notifications', 'smsNotifications', e.target.checked)}
            className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
          />
        </div>

        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700/50 rounded-xl">
          <span>Receive System Administration Alerts</span>
          <input
            type="checkbox"
            checked={settings.notifications.adminAlerts}
            onChange={(e) => handleNestedChange('notifications', 'adminAlerts', e.target.checked)}
            className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
          />
        </div>

        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700/50 rounded-xl">
          <span>Notify Students on Order Processed</span>
          <input
            type="checkbox"
            checked={settings.notifications.studentAlerts}
            onChange={(e) => handleNestedChange('notifications', 'studentAlerts', e.target.checked)}
            className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
          />
        </div>
      </div>
    </div>
  );
}
