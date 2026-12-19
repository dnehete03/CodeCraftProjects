import { useOutletContext } from 'react-router-dom';

export default function RefundSettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-4 text-xs">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">Refund & Cancellation Rules</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Refund Eligibility Window (Days)</label>
          <input
            type="number"
            value={settings.refunds.refundWindowDays}
            onChange={(e) => handleNestedChange('refunds', 'refundWindowDays', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Refund Percentage (%)</label>
          <input
            type="number"
            value={settings.refunds.refundPercentage}
            onChange={(e) => handleNestedChange('refunds', 'refundPercentage', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
      </div>

      <div className="space-y-2 pt-2">
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700/50 rounded-xl">
          <div>
            <span className="font-bold text-gray-800 dark:text-gray-200 block">Require Manual Approval</span>
            <span className="text-[10px] text-gray-400">All refunds will need Admin review before processing</span>
          </div>
          <input
            type="checkbox"
            checked={settings.refunds.manualApprovalRequired}
            onChange={(e) => handleNestedChange('refunds', 'manualApprovalRequired', e.target.checked)}
            className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
          />
        </div>

        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700/50 rounded-xl">
          <div>
            <span className="font-bold text-gray-800 dark:text-gray-200 block">Enable Auto-Refund</span>
            <span className="text-[10px] text-gray-400">Instantly reverse payment if customer cancels within 1 hour</span>
          </div>
          <input
            type="checkbox"
            checked={settings.refunds.autoRefund}
            onChange={(e) => handleNestedChange('refunds', 'autoRefund', e.target.checked)}
            className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
          />
        </div>
      </div>
    </div>
  );
}
