import { useOutletContext } from 'react-router-dom';

export default function DownloadSettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-4 text-xs">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">Project Download & Licensing Configurations</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Max Download Limit (Count)</label>
          <input
            type="number"
            value={settings.downloads.downloadLimit}
            onChange={(e) => handleNestedChange('downloads', 'downloadLimit', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">License Expiry Duration (Days)</label>
          <input
            type="number"
            value={settings.downloads.licenseExpiryDays}
            onChange={(e) => handleNestedChange('downloads', 'licenseExpiryDays', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Secure Link Life (Minutes)</label>
          <input
            type="number"
            value={settings.downloads.secureUrlExpiryMinutes}
            onChange={(e) => handleNestedChange('downloads', 'secureUrlExpiryMinutes', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
      </div>
    </div>
  );
}
