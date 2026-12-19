import { useOutletContext } from 'react-router-dom';

export default function FileSettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-4 text-xs">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">File Storage & Upload Configurations</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Max Image Size (MB)</label>
          <input
            type="number"
            value={settings.fileSettings.maxImageSizeMB}
            onChange={(e) => handleNestedChange('fileSettings', 'maxImageSizeMB', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Max ZIP Size (MB)</label>
          <input
            type="number"
            value={settings.fileSettings.maxZipSizeMB}
            onChange={(e) => handleNestedChange('fileSettings', 'maxZipSizeMB', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Storage Provider Type</label>
          <select
            value={settings.fileSettings.storageType}
            onChange={(e) => handleNestedChange('fileSettings', 'storageType', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-medium"
          >
            <option value="Local">Local Disk Storage</option>
            <option value="AWS-S3">Amazon Web Services S3 Bucket</option>
            <option value="Cloudinary">Cloudinary Asset Manager</option>
            <option value="Google-Cloud">Google Cloud Storage</option>
          </select>
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Allowed File Extensions (comma separated)</label>
          <input
            type="text"
            value={settings.fileSettings.allowedFileTypes.join(', ')}
            onChange={(e) => {
              const types = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
              handleNestedChange('fileSettings', 'allowedFileTypes', types);
            }}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
      </div>
    </div>
  );
}
