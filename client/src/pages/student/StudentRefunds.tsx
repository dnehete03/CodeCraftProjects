import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, X, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { RefundAPI } from '../../api/refund.api';
import type { Refund } from '../../api/refund.api';
import { StudentDashboardAPI } from '../../api/studentDashboard.api';

export default function StudentRefunds() {
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [loading, setLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [refundReason, setRefundReason] = useState('');

  useEffect(() => {
    fetchRefunds();
    fetchRecentOrders();
  }, []);

  const fetchRefunds = async () => {
    try {
      setLoading(true);
      const res = await RefundAPI.getStudentRefunds();
      if (res.success) {
        setRefunds(res.data);
      }
    } catch (error) {
      toast.error('Failed to load refunds');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentOrders = async () => {
    try {
      const res = await StudentDashboardAPI.getRecentPurchases();
      if (res.success) {
        setRecentOrders(res.data || []);
      }
    } catch (err) {
      console.warn('Failed to load orders for refund select box');
    }
  };

  const handleRequestRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderId || !refundReason.trim()) {
      toast.error('Please select an order and state a reason.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await RefundAPI.requestRefund(selectedOrderId, refundReason);
      if (res.success) {
        toast.success('Refund request submitted successfully.');
        setShowRequestModal(false);
        setRefundReason('');
        setSelectedOrderId('');
        fetchRefunds();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Refund request failed. Downloaded projects are ineligible.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-500/10 text-amber-500';
      case 'Processing':
        return 'bg-blue-500/10 text-blue-500';
      case 'Approved':
      case 'Completed':
        return 'bg-emerald-500/10 text-emerald-500';
      case 'Rejected':
        return 'bg-rose-500/10 text-rose-500';
      default:
        return 'bg-gray-500/10 text-gray-500';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 dark:border-gray-800 pb-5 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500">
            <RefreshCw className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-black text-gray-900 dark:text-white tracking-tight">
              My Refund Requests
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Manage order cancellations and track refund speeds
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowRequestModal(true)}
          className="inline-flex items-center gap-1.5 py-2.5 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-lg shadow-rose-500/20 transition-all active:scale-95 shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          Request Refund
        </button>
      </div>

      {/* Rules Notice */}
      <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 text-xs text-amber-600 dark:text-amber-400 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Refund Policy Rules:</span> Refunds are only eligible for Paid orders where no download has been performed yet. Once a project zip file is downloaded, the license is activated and access cannot be refunded.
        </div>
      </div>

      {/* Main Table */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 rounded-2xl bg-gray-155 dark:bg-gray-850 animate-pulse" />
          ))}
        </div>
      ) : refunds.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl space-y-4 max-w-md mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
            <RefreshCw className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Refund Requests</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              You haven't requested any order cancellations.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto glass rounded-2xl border border-gray-200 dark:border-gray-800">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 text-xs font-bold uppercase text-gray-500 dark:text-gray-400">
                <th className="py-4 px-6">Refund ID</th>
                <th className="py-4 px-6">Order ID</th>
                <th className="py-4 px-6">Requested Date</th>
                <th className="py-4 px-6">Reason</th>
                <th className="py-4 px-6 text-right">Amount</th>
                <th className="py-4 px-6 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 dark:divide-gray-800 text-sm">
              {refunds.map((ref) => (
                <tr key={ref._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/20 transition-colors">
                  <td className="py-4 px-6 font-mono font-bold text-gray-900 dark:text-white">
                    {ref.refundId || ref._id.substring(0, 10).toUpperCase()}
                  </td>
                  <td className="py-4 px-6 font-mono text-xs text-gray-400">
                    {typeof ref.orderId === 'object' ? ref.orderId?._id : ref.orderId}
                  </td>
                  <td className="py-4 px-6 text-gray-500">
                    {new Date(ref.requestedAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-4 px-6 text-gray-600 dark:text-gray-300 max-w-xs truncate">
                    {ref.refundReason}
                  </td>
                  <td className="py-4 px-6 text-right font-extrabold text-gray-900 dark:text-white">
                    ₹{ref.refundAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(ref.refundStatus)}`}>
                      {ref.refundStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Request Refund Modal */}
      <AnimatePresence>
        {showRequestModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-gray-250 dark:border-gray-800"
            >
              {/* Header */}
              <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-850">
                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-rose-500" />
                  Cancel Order & Request Refund
                </h3>
                <button
                  onClick={() => setShowRequestModal(false)}
                  className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleRequestRefund} className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Select Purchased Order
                  </label>
                  <select
                    value={selectedOrderId}
                    onChange={(e) => setSelectedOrderId(e.target.value)}
                    required
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-transparent py-3 px-4 text-sm focus:ring-rose-500 focus:border-rose-500"
                  >
                    <option value="">-- Choose Order --</option>
                    {recentOrders.map((ord: any) => (
                      <option key={ord.orderId} value={ord.orderId}>
                        {ord.title} (₹{ord.price})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Reason for Cancellation
                  </label>
                  <textarea
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    required
                    rows={3}
                    placeholder="Describe why you want a cancellation and refund..."
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-transparent py-3 px-4 text-sm focus:ring-rose-500 focus:border-rose-500"
                  />
                </div>

                {/* Footer Actions */}
                <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 dark:border-gray-850">
                  <button
                    type="button"
                    onClick={() => setShowRequestModal(false)}
                    className="py-2.5 px-4 rounded-xl border border-gray-200 dark:border-gray-800 text-xs font-bold text-gray-700 dark:text-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="py-2.5 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-500/20 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Submit Request'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
