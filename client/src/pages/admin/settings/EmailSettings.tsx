import { useOutletContext } from 'react-router-dom';

export default function EmailSettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-4 text-xs">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">SMTP Mail Server Configurations</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">SMTP Host Server Address</label>
          <input
            type="text"
            value={settings.email.smtpHost}
            onChange={(e) => handleNestedChange('email', 'smtpHost', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">SMTP Port (SSL/TLS)</label>
          <input
            type="number"
            value={settings.email.smtpPort}
            onChange={(e) => handleNestedChange('email', 'smtpPort', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">SMTP User / Username</label>
          <input
            type="text"
            value={settings.email.smtpUsername}
            onChange={(e) => handleNestedChange('email', 'smtpUsername', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">SMTP Access Password</label>
          <input
            type="password"
            value={settings.email.smtpPassword}
            onChange={(e) => handleNestedChange('email', 'smtpPassword', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Default Sender Email</label>
          <input
            type="email"
            value={settings.email.senderEmail}
            onChange={(e) => handleNestedChange('email', 'senderEmail', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Default Sender Display Name</label>
          <input
            type="text"
            value={settings.email.senderName}
            onChange={(e) => handleNestedChange('email', 'senderName', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div className="md:col-span-2">
          <label className="font-bold text-gray-700 dark:text-gray-300">Reply-To Address</label>
          <input
            type="email"
            value={settings.email.replyTo}
            onChange={(e) => handleNestedChange('email', 'replyTo', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
      </div>
    </div>
  );
}
