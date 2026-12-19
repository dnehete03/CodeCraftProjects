import { useOutletContext } from 'react-router-dom';

export default function TaxSettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-4 text-xs">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">GST & Tax Rules</h3>
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="gstEnabled"
          checked={settings.tax.gstEnabled}
          onChange={(e) => handleNestedChange('tax', 'gstEnabled', e.target.checked)}
          className="w-4 h-4 rounded text-primary-600"
        />
        <label htmlFor="gstEnabled" className="font-bold text-gray-900 dark:text-white">Enable GST Billing Calculation (18%)</label>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">GST Rate (%)</label>
          <input
            type="number"
            value={settings.tax.gstPercentage}
            onChange={(e) => handleNestedChange('tax', 'gstPercentage', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">CGST (%)</label>
          <input
            type="number"
            value={settings.tax.cgst}
            onChange={(e) => handleNestedChange('tax', 'cgst', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">SGST (%)</label>
          <input
            type="number"
            value={settings.tax.sgst}
            onChange={(e) => handleNestedChange('tax', 'sgst', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Invoice Prefix</label>
          <input
            type="text"
            value={settings.tax.gstInvoicePrefix}
            onChange={(e) => handleNestedChange('tax', 'gstInvoicePrefix', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
          />
        </div>
      </div>
    </div>
  );
}
