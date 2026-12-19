import { useOutletContext } from 'react-router-dom';

export default function CompanySettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">Company Details & Billing Info</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Company Name</label>
          <input
            type="text"
            value={settings.company.companyName}
            onChange={(e) => handleNestedChange('company', 'companyName', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Company Email</label>
          <input
            type="email"
            value={settings.company.companyEmail}
            onChange={(e) => handleNestedChange('company', 'companyEmail', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Support Phone</label>
          <input
            type="text"
            value={settings.company.supportPhone}
            onChange={(e) => handleNestedChange('company', 'supportPhone', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">GST Number</label>
          <input
            type="text"
            value={settings.company.gstNumber}
            onChange={(e) => handleNestedChange('company', 'gstNumber', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 uppercase"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">PAN Number</label>
          <input
            type="text"
            value={settings.company.panNumber}
            onChange={(e) => handleNestedChange('company', 'panNumber', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 uppercase"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">CIN Number</label>
          <input
            type="text"
            value={settings.company.cinNumber}
            onChange={(e) => handleNestedChange('company', 'cinNumber', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 uppercase"
          />
        </div>
      </div>
    </div>
  );
}
