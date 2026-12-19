import React, { useEffect, useState } from 'react';
import { 
  FileText, 
  Search, 
  Download, 
  Loader2, 
  AlertCircle,
  Mail
} from 'lucide-react';
import { AdminInvoiceAPI } from '../../api/adminInvoice.api';
import type { Invoice } from '../../api/invoice.api';
import { InvoiceAPI } from '../../api/invoice.api';
import toast from 'react-hot-toast';

export const AdminInvoices: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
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

  const [mailingId, setMailingId] = useState<string | null>(null);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await AdminInvoiceAPI.getInvoices({
        page,
        limit,
        search,
        status,
        dateRange,
        minAmount: minAmount !== '' ? minAmount : undefined,
        maxAmount: maxAmount !== '' ? maxAmount : undefined
      });
      if (res.success) {
        setInvoices(res.invoices);
        setTotal(res.total || 0);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [page, status, dateRange]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchInvoices();
  };

  const handleClearFilters = () => {
    setSearch('');
    setStatus('');
    setDateRange('');
    setMinAmount('');
    setMaxAmount('');
    setPage(1);
  };

  const handleEmailInvoice = async (invoiceId: string) => {
    setMailingId(invoiceId);
    try {
      const res = await AdminInvoiceAPI.emailInvoice(invoiceId);
      if (res.success) {
        toast.success('Invoice email queued and sent successfully');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send invoice email');
    } finally {
      setMailingId(null);
    }
  };

  const handleDownloadInvoice = (invoiceId: string) => {
    // Open pdf download path in a new window
    const url = InvoiceAPI.downloadInvoiceUrl(invoiceId);
    window.open(url, '_blank');
  };

  const handleExportCSV = async () => {
    try {
      toast.loading('Preparing CSV export...', { id: 'csv-export' });
      const res = await AdminInvoiceAPI.getInvoices({
        search,
        status,
        dateRange,
        minAmount: minAmount !== '' ? minAmount : undefined,
        maxAmount: maxAmount !== '' ? maxAmount : undefined,
        exportFormat: 'csv'
      });

      if (res.success && res.invoices) {
        const headers = [
          'Invoice Number',
          'Order ID',
          'Payment ID',
          'Student Name',
          'Student Email',
          'Subtotal (INR)',
          'GST Amount (INR)',
          'Discount (INR)',
          'Grand Total (INR)',
          'Invoice Status',
          'Invoice Date'
        ];

        const rows = res.invoices.map((inv) => [
          inv.invoiceNumber,
          inv.orderId,
          inv.paymentId,
          typeof inv.studentId === 'object' ? inv.studentId.fullName : 'N/A',
          typeof inv.studentId === 'object' ? inv.studentId.email : 'N/A',
          inv.subtotal,
          inv.gstAmount,
          inv.discount || 0,
          inv.totalAmount,
          inv.invoiceStatus,
          new Date(inv.createdAt).toLocaleDateString()
        ]);

        const csvContent = 
          'data:text/csv;charset=utf-8,' + 
          [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `invoices_export_${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success('Invoices CSV exported successfully', { id: 'csv-export' });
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
          <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white tracking-tight">Billing Invoices</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Generate, view, and re-send PDF invoice receipts for academic project transactions.</p>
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
              placeholder="Search Invoice #, Order ID..."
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
              <option value="Paid">Paid</option>
              <option value="Unpaid">Unpaid</option>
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
            onClick={fetchInvoices}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all shadow-md shadow-blue-500/10 cursor-pointer"
          >
            Apply Filters
          </button>
        </div>
      </div>

      {/* Invoices Table */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <p className="text-sm text-gray-500 font-medium">Fetching Invoices records...</p>
        </div>
      ) : invoices.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 p-12 text-center rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-3">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto" />
          <h3 className="font-bold text-gray-900 dark:text-white">No Invoices Found</h3>
          <p className="text-sm text-gray-500">Try adjusting search query or filters.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Invoice # / Date</th>
                  <th className="px-6 py-4">Order Details</th>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Financials</th>
                  <th className="px-6 py-4">Grand Total</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
                {invoices.map((inv) => {
                  const studentName = typeof inv.studentId === 'object' ? inv.studentId.fullName : 'N/A';
                  const studentEmail = typeof inv.studentId === 'object' ? inv.studentId.email : 'N/A';

                  return (
                    <tr key={inv._id} className="hover:bg-indigo-50/10 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900 dark:text-white">{inv.invoiceNumber}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">{new Date(inv.createdAt).toLocaleString()}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs text-gray-600 dark:text-gray-300">Order ID:</div>
                        <div className="font-mono text-[11px] text-gray-500">{inv.orderId}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900 dark:text-white">{studentName}</div>
                        <div className="text-xs text-gray-500">{studentEmail}</div>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-600 dark:text-gray-300">
                        <div>Subtotal: ₹{inv.subtotal?.toLocaleString('en-IN')}</div>
                        <div>GST (18%): ₹{inv.gstAmount?.toLocaleString('en-IN')}</div>
                        <div>Discount: ₹{inv.discount?.toLocaleString('en-IN') || '0'}</div>
                      </td>
                      <td className="px-6 py-4 font-extrabold text-gray-900 dark:text-white">
                        ₹{inv.totalAmount?.toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                          inv.invoiceStatus === 'Paid'
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                            : inv.invoiceStatus === 'Refunded'
                            ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                            : 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400'
                        }`}>
                          {inv.invoiceStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEmailInvoice(inv._id)}
                            disabled={mailingId === inv._id}
                            className="p-2 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-all cursor-pointer"
                            title="Resend email invoice PDF"
                          >
                            <Mail className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDownloadInvoice(inv._id)}
                            className="p-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-all cursor-pointer"
                            title="Download Invoice PDF"
                          >
                            <Download className="w-4 h-4" />
                          </button>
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

export default AdminInvoices;
