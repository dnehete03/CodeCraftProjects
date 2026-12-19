import { useOutletContext } from 'react-router-dom';

export default function CouponSettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-4 text-xs">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">Global Discount & Coupon Rules</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Max Discount Limit (₹)</label>
          <input
            type="number"
            value={settings.coupons.maxDiscountAmount}
            onChange={(e) => handleNestedChange('coupons', 'maxDiscountAmount', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Minimum Order Amount for Coupons (₹)</label>
          <input
            type="number"
            value={settings.coupons.minOrderAmount}
            onChange={(e) => handleNestedChange('coupons', 'minOrderAmount', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Default Coupon Expiry Duration (Days)</label>
          <input
            type="number"
            value={settings.coupons.couponExpiryDays}
            onChange={(e) => handleNestedChange('coupons', 'couponExpiryDays', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Maximum Coupon Usage Limit Per Student</label>
          <input
            type="number"
            value={settings.coupons.maxUsagePerUser}
            onChange={(e) => handleNestedChange('coupons', 'maxUsagePerUser', Number(e.target.value))}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
          />
        </div>
      </div>
    </div>
  );
}
