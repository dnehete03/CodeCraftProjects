import React from 'react';
import { Tag, Edit, Trash2, Calendar, Power } from 'lucide-react';
import type { AdminCoupon } from '../../../api/adminCoupon.api';
import CouponStatusBadge from './CouponStatusBadge';

interface CouponTableProps {
  coupons: AdminCoupon[];
  loading: boolean;
  onEdit: (coupon: AdminCoupon) => void;
  onToggleStatus: (coupon: AdminCoupon) => void;
  onDelete: (coupon: AdminCoupon) => void;
}

export const CouponTable: React.FC<CouponTableProps> = ({
  coupons,
  loading,
  onEdit,
  onToggleStatus,
  onDelete,
}) => {
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm overflow-hidden p-6 space-y-4 animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 bg-gray-100 dark:bg-gray-700/50 rounded-xl w-full" />
        ))}
      </div>
    );
  }

  if (coupons.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 p-12 text-center shadow-sm">
        <div className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 flex items-center justify-center mx-auto mb-4">
          <Tag className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Coupons Found</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
          Create promotional coupons to offer discounts on marketplace projects.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm overflow-hidden backdrop-blur-md">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/80 dark:bg-gray-900/50 border-b border-gray-200/80 dark:border-gray-700/80 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <th className="px-6 py-4">Code</th>
              <th className="px-6 py-4">Discount</th>
              <th className="px-6 py-4">Usage Limit</th>
              <th className="px-6 py-4">Expiry Date</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Created Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-sm">
            {coupons.map((coupon) => (
              <tr
                key={coupon._id}
                className="hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-colors group"
              >
                {/* Code */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 font-mono font-bold text-xs rounded-lg border border-indigo-200 dark:border-indigo-800">
                      {coupon.code}
                    </span>
                  </div>
                  {coupon.description && (
                    <div className="text-[11px] text-gray-400 mt-1 max-w-xs truncate">{coupon.description}</div>
                  )}
                </td>

                {/* Discount */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="font-bold text-gray-900 dark:text-white text-sm">
                    {coupon.discountType === 'percentage'
                      ? `${coupon.discountValue}% OFF`
                      : `₹${coupon.discountValue} OFF`}
                  </div>
                  <div className="text-[11px] text-gray-400">
                    Min order: ₹{coupon.minimumPurchaseAmount || 0}
                  </div>
                </td>

                {/* Usage */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                    {coupon.usedCount} / {coupon.usageLimit}
                  </div>
                  <div className="w-24 bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-full rounded-full"
                      style={{
                        width: `${Math.min((coupon.usedCount / (coupon.usageLimit || 1)) * 100, 100)}%`,
                      }}
                    />
                  </div>
                </td>

                {/* Expiry Date */}
                <td className="px-6 py-4 text-xs text-gray-600 dark:text-gray-300 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    {formatDate(coupon.expiryDate)}
                  </div>
                </td>

                {/* Status */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <CouponStatusBadge status={coupon.status} />
                </td>

                {/* Created Date */}
                <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                  {formatDate(coupon.createdAt)}
                </td>

                {/* Actions */}
                <td className="px-6 py-4 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    {/* Edit */}
                    <button
                      onClick={() => onEdit(coupon)}
                      title="Edit Coupon"
                      className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-xl transition-all"
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    {/* Enable/Disable */}
                    <button
                      onClick={() => onToggleStatus(coupon)}
                      title={coupon.status === 'active' ? 'Disable Coupon' : 'Enable Coupon'}
                      className={`p-2 rounded-xl transition-all ${
                        coupon.status === 'active'
                          ? 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30'
                          : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30'
                      }`}
                    >
                      <Power className="w-4 h-4" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => onDelete(coupon)}
                      title="Delete Coupon"
                      className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CouponTable;
