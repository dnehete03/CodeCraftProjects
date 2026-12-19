import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

interface CouponStatusBadgeProps {
  status: string;
}

export const CouponStatusBadge: React.FC<CouponStatusBadgeProps> = ({ status }) => {
  const normalized = (status || '').toLowerCase();

  if (normalized === 'active') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Active
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600">
      <XCircle className="w-3.5 h-3.5 text-gray-400" />
      Inactive
    </span>
  );
};

export default CouponStatusBadge;
