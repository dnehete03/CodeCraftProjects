import { useOutletContext } from 'react-router-dom';

export default function SecuritySettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-4 text-xs">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">Security & Session Policies</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">JWT Token Expiry (e.g. 7d, 24h)</label>
          <input
            type="text"
            value={settings.security.jwtExpiry}
            onChange={(e) => handleNestedChange('security', 'jwtExpiry', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Refresh Token Expiry (e.g. 30d)</label>
          <input
            type="text"
            value={settings.security.refreshTokenExpiry}
            onChange={(e) => handleNestedChange('security', 'refreshTokenExpiry', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Password Complexity Policy</label>
          <select
            value={settings.security.passwordPolicy}
            onChange={(e) => handleNestedChange('security', 'passwordPolicy', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-medium"
          >
            <option value="Low">Low (Min 6 chars)</option>
            <option value="Medium">Medium (Alphanumeric, Min 8 chars)</option>
            <option value="High">High (Uppercase, Special Char, Min 10 chars)</option>
          </select>
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">OTP Lifetime Expiry (Minutes)</label>
          <input
            type="number"
            value={settings.security.otpExpiryMinutes}
            onChange={(e) => handleNestedChange('security', 'otpExpiryMinutes', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Max Login Fail Attempts</label>
          <input
            type="number"
            value={settings.security.maxLoginAttempts}
            onChange={(e) => handleNestedChange('security', 'maxLoginAttempts', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Session Inactivity Timeout (Minutes)</label>
          <input
            type="number"
            value={settings.security.sessionTimeoutMinutes}
            onChange={(e) => handleNestedChange('security', 'sessionTimeoutMinutes', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
      </div>
    </div>
  );
}
