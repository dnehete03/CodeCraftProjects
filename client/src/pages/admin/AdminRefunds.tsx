import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Search, Check, X, Eye, FileText, User, CreditCard, Clock, MessageSquare, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { RefundAPI } from '../../api/refund.api';
import type { Refund } from '../../api/refund.api';

export default function AdminRefunds() {
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Selected for detail modal
  const [selectedRefund, setSelectedRefund] = useState<Refund | null>(null);

  // Remarks state for actions
  const [actionRefundId, setActionRefundId] = useState<string | null>(null);
  const [actionType, setActionType] = useState<'Approve' | 'Reject' | null>(null);
  const [remarksText, setRemarksText] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchRefunds();
  }, [search, statusFilter]);

  const fetchRefunds = async () => {
    try {
      setLoading(true);
      const res = await RefundAPI.getAdminRefunds(search, statusFilter);
      if (res.success) {
        setRefunds(res.data);
      }
    } catch (error) {
      toast.error('Failed to load refund requests');
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async (id: string) => {
    try {
      const res = await RefundAPI.processRefund(id);
      if (res.success) {
        toast.success('Refund status updated to Processing');
        fetchRefunds();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const submitAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionRefundId || !actionType) return;

    try {
      setProcessing(true);
      let res;
      if (actionType === 'Approve') {
        res = await RefundAPI.approveRefund(actionRefundId, remarksText);
      } else {
        res = await RefundAPI.rejectRefund(actionRefundId, remarksText);
      }

      if (res.success) {
        toast.success(`Refund successfully ${actionType}d.`);
        setActionRefundId(null);
        setActionType(null);
        setRemarksText('');
        fetchRefunds();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Execution failed');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      case 'Processing':
        return 'bg-blue-500/10 text-blue-500 border border-blue-500/20';
      case 'Approved':
      case 'Completed':
        return 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
      case 'Rejected':
        return 'bg-rose-500/10 text-rose-500 border border-rose-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 border border-gray-500/20';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary-500/10 text-primary-500">
            <RefreshCw className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-black text-gray-900 dark:text-white tracking-tight">
              Refund & Cancellation Management
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Review cancellation requests and trigger Razorpay Refund API
            </p>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-3.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Payment ID, Reason..."
            className="w-full rounded-xl border border-gray-250 dark:border-gray-800 bg-white dark:bg-gray-900 pl-11 pr-4 py-3 text-sm focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-gray-250 dark:border-gray-800 bg-white dark:bg-gray-900 py-3 px-4 text-sm focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
          <option value="Completed">Completed</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {/* Main Grid/Table */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 rounded-2xl bg-gray-100 dark:bg-gray-850 animate-pulse" />
          ))}
        </div>
      ) : refunds.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl space-y-4 max-w-md mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-primary-500/10 text-primary-500 flex items-center justify-center mx-auto">
            <RefreshCw className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Requests</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              No refund requests match your filters.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto glass rounded-2xl border border-gray-200 dark:border-gray-800">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 text-xs font-bold uppercase text-gray-500 dark:text-gray-400">
                <th className="py-4 px-6">Refund ID</th>
                <th className="py-4 px-6">Student</th>
                <th className="py-4 px-6">Payment ID</th>
                <th className="py-4 px-6 text-right">Amount</th>
                <th className="py-4 px-6 text-center">Status</th>
                <th className="py-4 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 dark:divide-gray-800 text-sm">
              {refunds.map((ref) => (
                <tr key={ref._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/20 transition-colors">
                  <td className="py-4 px-6 font-mono font-bold text-primary-600 dark:text-primary-400">
                    {ref.refundId || ref._id.substring(0, 10).toUpperCase()}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-900 dark:text-white">
                        {typeof ref.studentId === 'object' ? ref.studentId?.fullName : 'Student'}
                      </span>
                      <span className="text-xs text-gray-400">
                        {typeof ref.studentId === 'object' ? ref.studentId?.email : ''}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-mono text-xs text-gray-500">
                    {ref.paymentId}
                  </td>
                  <td className="py-4 px-6 text-right font-extrabold text-gray-900 dark:text-white">
                    ₹{ref.refundAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(ref.refundStatus)}`}>
                      {ref.refundStatus}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setSelectedRefund(ref)}
                        className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-primary-500/10 hover:text-primary-500 transition-all"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {ref.refundStatus === 'Pending' && (
                        <>
                          <button
                            onClick={() => handleProcess(ref._id)}
                            className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-blue-500/10 hover:text-blue-500 transition-all"
                            title="Process"
                          >
                            <Clock className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {(ref.refundStatus === 'Pending' || ref.refundStatus === 'Processing') && (
                        <>
                          <button
                            onClick={() => {
                              setActionRefundId(ref._id);
                              setActionType('Approve');
                            }}
                            className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-emerald-500/10 hover:text-emerald-500 transition-all"
                            title="Approve"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setActionRefundId(ref._id);
                              setActionType('Reject');
                            }}
                            className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-rose-500/10 hover:text-rose-500 transition-all"
                            title="Reject"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Remarks Confirmation Modal */}
      <AnimatePresence>
        {actionType && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-gray-250 dark:border-gray-800"
            >
              <div className="p-6 border-b border-gray-100 dark:border-gray-850">
                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <AlertTriangle className={actionType === 'Approve' ? 'text-emerald-500' : 'text-rose-500'} />
                  {actionType} Refund Request
                </h3>
              </div>
              <form onSubmit={submitAction} className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Admin Remarks
                  </label>
                  <textarea
                    value={remarksText}
                    onChange={(e) => setRemarksText(e.target.value)}
                    required
                    rows={3}
                    placeholder="Enter remarks/reason for approval or rejection..."
                    className="w-full rounded-xl border border-gray-255 dark:border-gray-800 bg-transparent py-3 px-4 text-sm focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 dark:border-gray-850">
                  <button
                    type="button"
                    onClick={() => {
                      setActionType(null);
                      setActionRefundId(null);
                    }}
                    className="py-2.5 px-4 rounded-xl border border-gray-200 dark:border-gray-800 text-xs font-bold text-gray-700 dark:text-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={processing}
                    className={`py-2.5 px-5 rounded-xl text-white text-xs font-bold shadow-md transition-all active:scale-95 disabled:opacity-50 ${
                      actionType === 'Approve' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/20'
                    }`}
                  >
                    {processing ? 'Processing...' : `Confirm ${actionType}`}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Details Preview Modal */}
      <AnimatePresence>
        {selectedRefund && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col max-h-[90vh]"
            >
              <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-850 bg-gray-50 dark:bg-gray-900/50">
                <span className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-primary-500" />
                  Refund Detailed Sheet
                </span>
                <button
                  onClick={() => setSelectedRefund(null)}
                  className="p-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors text-gray-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
                {/* Status Badges */}
                <div className="flex justify-between items-center bg-gray-55/50 dark:bg-gray-850/50 p-4 rounded-2xl">
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">Status</p>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold mt-1 ${getStatusColor(selectedRefund.refundStatus)}`}>
                      {selectedRefund.refundStatus}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-400 font-bold uppercase">Refund Amount</p>
                    <p className="text-lg font-black text-gray-900 dark:text-white mt-1">
                      ₹{selectedRefund.refundAmount.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Section Sheets */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Student */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                      <User className="w-4 h-4 text-primary-500" /> Student Information
                    </h4>
                    <div className="p-3 bg-gray-50/50 dark:bg-gray-850/20 rounded-xl space-y-1.5">
                      <p>Name: <strong>{typeof selectedRefund.studentId === 'object' ? selectedRefund.studentId.fullName : ''}</strong></p>
                      <p>Email: {typeof selectedRefund.studentId === 'object' ? selectedRefund.studentId.email : ''}</p>
                    </div>
                  </div>

                  {/* Payment */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-primary-500" /> Payment & Razorpay
                    </h4>
                    <div className="p-3 bg-gray-50/50 dark:bg-gray-850/20 rounded-xl space-y-1.5">
                      <p>Payment ID: <strong>{selectedRefund.paymentId}</strong></p>
                      {selectedRefund.refundId && <p>Razorpay Refund ID: <strong>{selectedRefund.refundId}</strong></p>}
                    </div>
                  </div>
                </div>

                {/* Reason & Remarks */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <h4 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-primary-500" /> Refund Reason
                    </h4>
                    <p className="p-4 bg-gray-50/50 dark:bg-gray-850/20 rounded-2xl italic">
                      "{selectedRefund.refundReason}"
                    </p>
                  </div>

                  {selectedRefund.adminRemarks && (
                    <div className="space-y-1.5">
                      <h4 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-primary-500" /> Admin Remarks
                      </h4>
                      <p className="p-4 bg-emerald-500/5 border border-emerald-500/10 text-emerald-600 dark:text-emerald-450 rounded-2xl">
                        {selectedRefund.adminRemarks}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
