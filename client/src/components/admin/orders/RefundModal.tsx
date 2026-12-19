import React, { useState } from 'react';
import { X, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import type { AdminOrder } from '../../../api/adminOrder.api';

interface RefundModalProps {
  isOpen: boolean;
  order: AdminOrder | null;
  loading: boolean;
  onConfirm: (refundStatus: string) => void;
  onClose: () => void;
}

export const RefundModal: React.FC<RefundModalProps> = ({
  isOpen,
  order,
  loading,
  onConfirm,
  onClose,
}) => {
  if (!isOpen || !order) return null;

  const [selectedStatus, setSelectedStatus] = useState<string>(order.refundStatus || 'Requested');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 relative animate-scaleUp">
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <RefreshCw className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Manage Order Refund</h3>
            <p className="text-xs text-gray-500 font-mono">Order #{order._id.slice(-8)}</p>
          </div>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
          Update the refund status for this order of{' '}
          <span className="font-bold text-gray-900 dark:text-white">₹{order.totalAmount?.toLocaleString('en-IN')}</span>.
        </p>

        <div className="space-y-3 mb-6">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
            Select Refund Status
          </label>
          <div className="grid grid-cols-2 gap-2">
            {['Approved', 'Rejected', 'Requested', 'Not Requested'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatus(status)}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all text-center ${
                  selectedStatus === status
                    ? status === 'Approved'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
                      : status === 'Rejected'
                      ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-600/20'
                      : 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                    : 'bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {selectedStatus === 'Approved' && (
            <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>Approving refund will automatically set Payment Status to <strong>Refunded</strong> and revoke download access.</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(selectedStatus)}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-lg shadow-purple-600/20 transition-all"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Refund Status
          </button>
        </div>
      </div>
    </div>
  );
};

export default RefundModal;
