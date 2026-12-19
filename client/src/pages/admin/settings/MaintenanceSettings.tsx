import { useOutletContext } from 'react-router-dom';

export default function MaintenanceSettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-4 text-xs">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">Maintenance Mode Settings</h3>
      <div className="flex items-center gap-3 p-3 bg-rose-500/10 text-rose-500 rounded-xl">
        <input
          type="checkbox"
          id="maintenanceToggle"
          checked={settings.maintenance.enabled}
          onChange={(e) => handleNestedChange('maintenance', 'enabled', e.target.checked)}
          className="w-4 h-4 rounded text-rose-600"
        />
        <label htmlFor="maintenanceToggle" className="font-bold">Enable Maintenance Mode</label>
      </div>

      <div>
        <label className="font-bold text-gray-700 dark:text-gray-300">Custom Maintenance Message</label>
        <textarea
          value={settings.maintenance.customMessage}
          onChange={(e) => handleNestedChange('maintenance', 'customMessage', e.target.value)}
          className="w-full mt-1 p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white"
          rows={3}
        />
      </div>
    </div>
  );
}
