import { useOutletContext } from 'react-router-dom';

export default function PaymentSettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-4 text-xs">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">Payment Gateways & Methods</h3>
      <div className="space-y-2">
        {Object.keys(settings.payment).map((key) => (
          <div key={key} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-750 rounded-xl">
            <span className="font-bold capitalize text-gray-800 dark:text-gray-200">{key === 'upi' ? 'UPI Direct' : key}</span>
            <input
              type="checkbox"
              checked={settings.payment[key]}
              onChange={(e) => handleNestedChange('payment', key, e.target.checked)}
              className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
