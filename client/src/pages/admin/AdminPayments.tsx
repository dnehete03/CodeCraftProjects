import React, { useEffect, useState } from 'react';
import { 
  CreditCard, 
  Search, 
  Download, 
  Loader2, 
  AlertCircle
} from 'lucide-react';
import { AdminPaymentAPI } from '../../api/adminPayment.api';
import type { PaymentRecord } from '../../api/adminPayment.api';
import toast from 'react-hot-toast';

export const AdminPayments: React.FC = () => {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);

  // Filters state
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [minAmount, setMinAmount] = useState<number | ''>('');
  const [maxAmount, setMaxAmount] = useState<number | ''>('');

  const [refundingId, setRefundingId] = useState<string | null>(null);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await AdminPaymentAPI.getPayments({
        page,
        limit,
        search,
        status,
        dateRange,
        minAmount: minAmount !== '' ? minAmount : undefined,
        maxAmount: maxAmount !== '' ? maxAmount : undefined
      });
      if (res.success) {
        setPayments(res.payments);
        setTotal(res.total || 0);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [page, status, dateRange]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchPayments();
  };

  const handleClearFilters = () => {
    setSearch('');
    setStatus('');
    setDateRange('');
    setMinAmount('');
    setMaxAmount('');
    setPage(1);
  };

  const handleRefund = async (paymentId: string) => {
    if (!window.confirm('Are you sure you want to mark this payment as refunded? This will revoke student download access.')) return;
    setRefundingId(paymentId);
    try {
      const res = await AdminPaymentAPI.triggerRefund(paymentId);
      if (res.success) {
        toast.success('Payment successfully marked as Refunded');
        fetchPayments();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to refund payment');
    } finally {
      setRefundingId(null);
    }
  };

  const handleExportCSV = async () => {
    try {
      toast.loading('Preparing CSV export...', { id: 'csv-export' });
      const res = await AdminPaymentAPI.getPayments({
        search,
        status,
        dateRange,
        minAmount: minAmount !== '' ? minAmount : undefined,
        maxAmount: maxAmount !== '' ? maxAmount : undefined,
        exportFormat: 'csv'
      });

      if (res.success && res.payments) {
        const headers = [
          'Payment ID',
          'Order ID',
          'Student Name',
          'Student Email',
          'Amount (INR)',
          'Status',
          'Payment Method',
          'Razorpay Order ID',
          'Razorpay Payment ID',
          'Payment Date'
        ];

        const rows = res.payments.map((p) => [
          p._id,
          p.orderId?._id || 'N/A',
          p.studentId?.fullName || 'N/A',
          p.studentId?.email || 'N/A',
          p.grandTotal || (p.amount / 100),
          p.status,
          p.paymentMethod || 'Razorpay',
          p.razorpayOrderId,
          p.razorpayPaymentId || 'N/A',
          new Date(p.createdAt).toLocaleDateString()
        ]);

        const csvContent = 
          'data:text/csv;charset=utf-8,' + 
          [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `payments_export_${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success('CSV exported successfully', { id: 'csv-export' });
      }
    } catch (err: any) {
      toast.error('Failed to export CSV', { id: 'csv-export' });
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white tracking-tight">Payments Ledger</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Track and manage student checkout payments, invoices, and refunds.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleExportCSV}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-xl transition-all shadow-lg shadow-emerald-500/20 w-full sm:w-auto cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search ID, Student name, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:text-white"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-sm focus:outline-none dark:text-white"
            >
              <option value="">All Statuses</option>
              <option value="Success">Success</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
            </select>

            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-sm focus:outline-none dark:text-white"
            >
              <option value="">All Dates</option>
              <option value="today">Today</option>
              <option value="this_week">This Week</option>
              <option value="this_month">This Month</option>
            </select>
          </div>

          <div className="flex gap-2 items-center">
            <input
              type="number"
              placeholder="Min Price (₹)"
              value={minAmount}
              onChange={(e) => setMinAmount(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-sm focus:outline-none dark:text-white"
            />
            <span className="text-gray-400">to</span>
            <input
              type="number"
              placeholder="Max Price (₹)"
              value={maxAmount}
              onChange={(e) => setMaxAmount(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-sm focus:outline-none dark:text-white"
            />
          </div>
        </form>

        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={handleClearFilters}
            className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300 rounded-lg transition-all cursor-pointer"
          >
            Clear Filters
          </button>
          <button
            onClick={fetchPayments}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all shadow-md shadow-blue-500/10 cursor-pointer"
          >
            Apply Filters
          </button>
        </div>
      </div>

      {/* Table Ledger */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <p className="text-sm text-gray-500 font-medium">Fetching Payments Records...</p>
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 p-12 text-center rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-3">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto" />
          <h3 className="font-bold text-gray-900 dark:text-white">No Payments Found</h3>
          <p className="text-sm text-gray-500">Try adjusting your filters or search terms.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Payment ID</th>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Base / GST</th>
                  <th className="px-6 py-4">Total Amount</th>
                  <th className="px-6 py-4">Razorpay Keys</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
                {payments.map((p) => {
                  const basePrice = p.subtotal || (p.amount / 100) / 1.18;
                  const gst = p.gstAmount || ((p.amount / 100) - basePrice);
                  const grandTotal = p.grandTotal || (p.amount / 100);

                  return (
                    <tr key={p._id} className="hover:bg-blue-50/10 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-mono text-xs text-gray-500">#{p._id.slice(-8)}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">{new Date(p.createdAt).toLocaleString()}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900 dark:text-white">{p.studentId?.fullName || 'N/A'}</div>
                        <div className="text-xs text-gray-500">{p.studentId?.email || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-600 dark:text-gray-300">
                        <div>Base: ₹{Math.round(basePrice).toLocaleString()}</div>
                        <div>GST: ₹{Math.round(gst).toLocaleString()}</div>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">
                        ₹{Math.round(grandTotal).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-[11px] font-mono text-gray-600 dark:text-gray-400">Order: {p.razorpayOrderId}</div>
                        <div className="text-[11px] font-mono text-gray-500 mt-0.5">Pay ID: {p.razorpayPaymentId || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                          p.status === 'Success'
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                            : p.status === 'Refunded'
                            ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                            : p.status === 'Failed'
                            ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {p.status === 'Success' && (
                            <button
                              onClick={() => handleRefund(p._id)}
                              disabled={refundingId === p._id}
                              className="px-2.5 py-1 text-xs font-medium text-amber-600 hover:text-amber-700 border border-amber-200 hover:border-amber-300 rounded-lg transition-all disabled:opacity-50 cursor-pointer"
                            >
                              {refundingId === p._id ? 'Refunding...' : 'Refund'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-transparent">
              <span className="text-xs text-gray-500">Showing page {page} of {totalPages}</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage(p => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-xs font-medium rounded-lg disabled:opacity-50 transition-all cursor-pointer text-gray-700 dark:text-gray-200"
                >
                  Prev
                </button>
                <button
                  onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-xs font-medium rounded-lg disabled:opacity-50 transition-all cursor-pointer text-gray-700 dark:text-gray-200"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPayments;
