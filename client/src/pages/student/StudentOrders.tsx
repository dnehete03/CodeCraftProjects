import { useEffect, useState } from 'react';
import { ShoppingBag, Search, CreditCard, FileText, Eye, ChevronLeft, ChevronRight, CheckCircle2, Clock, XCircle, Filter } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { StudentPortalAPI } from '../../api/studentPortal.api';
import type { StudentOrderItem } from '../../api/studentPortal.api';

export default function StudentOrders() {
  const [orders, setOrders] = useState<StudentOrderItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedOrder, setSelectedOrder] = useState<StudentOrderItem | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 6;

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await StudentPortalAPI.getOrders();
      if (res.success) {
        setOrders(res.data || []);
      }
    } catch (err: any) {
      toast.error('Failed to load order history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleDownloadInvoice = (item: StudentOrderItem) => {
    toast.success(`Generating Invoice PDF for ${item.orderId}...`);
    // Create printable receipt content or window popup
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(`
        <html>
          <head>
            <title>Invoice - ${item.orderId}</title>
            <style>
              body { font-family: sans-serif; padding: 40px; color: #111; }
              .header { display: flex; justify-content: space-between; border-bottom: 2px solid #eee; padding-bottom: 20px; }
              .details { margin: 20px 0; font-size: 14px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { padding: 12px; border-bottom: 1px solid #eee; text-align: left; }
              th { background: #f9f9f9; }
              .total { font-weight: bold; font-size: 18px; text-align: right; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div className="header">
              <h2>CodeCraft Projects - Invoice</h2>
              <div>Order ID: ${item.orderId}<br>Date: ${new Date(item.orderDate).toLocaleDateString()}</div>
            </div>
            <div className="details">
              <p><strong>Payment Method:</strong> ${item.paymentMethod}</p>
              <p><strong>Payment Status:</strong> ${item.paymentStatus}</p>
            </div>
            <table>
              <thead>
                <tr><th>Project Item</th><th style="text-align:right">Price</th></tr>
              </thead>
              <tbody>
                ${item.items.map(p => `<tr><td>${p.title}</td><td style="text-align:right">₹${p.price.toLocaleString()}</td></tr>`).join('')}
              </tbody>
            </table>
            <div className="total">Total Paid: ₹${item.amount.toLocaleString()}</div>
            <script>window.print();</script>
          </body>
        </html>
      `);
      win.document.close();
    }
  };

  const filtered = orders.filter((item) => {
    const matchesSearch =
      item.orderId.toLowerCase().includes(search.toLowerCase()) ||
      item.items.some((i) => i.title.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus =
      statusFilter === 'ALL' ||
      item.paymentStatus.toUpperCase() === statusFilter.toUpperCase() ||
      item.orderStatus.toUpperCase() === statusFilter.toUpperCase();

    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const paginatedItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getStatusBadge = (status: string) => {
    const s = status.toUpperCase();
    if (s === 'COMPLETED' || s === 'PAID') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
          <CheckCircle2 className="w-3 h-3" /> Completed
        </span>
      );
    }
    if (s === 'PENDING' || s === 'PROCESSING') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 font-semibold text-[11px]">
          <Clock className="w-3 h-3" /> Pending
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 font-semibold text-[11px]">
        <XCircle className="w-3 h-3" /> Failed
      </span>
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-500">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-black text-gray-900 dark:text-white tracking-tight">
              My Orders
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              View your complete order history, payment status, and download invoices
            </p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by Order ID or Project..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400 hidden sm:block" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="COMPLETED">Completed</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
          <div className="space-y-4 animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 dark:bg-gray-800 rounded-xl" />
            ))}
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl space-y-4 max-w-md mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Orders Found</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Your order history is empty or matches no filters.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Order Date</th>
                  <th className="px-6 py-4">Items Purchased</th>
                  <th className="px-6 py-4">Payment Method</th>
                  <th className="px-6 py-4">Payment Status</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Invoice</th>
                  <th className="px-6 py-4">Order Status</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-900 dark:text-gray-100">
                {paginatedItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-purple-600 dark:text-purple-400">
                      {item.orderId}
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                      {new Date(item.orderDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <div className="space-y-0.5">
                        {item.items.slice(0, 2).map((p, i) => (
                          <div key={i} className="font-semibold text-gray-900 dark:text-white truncate">
                            • {p.title}
                          </div>
                        ))}
                        {item.items.length > 2 && (
                          <span className="text-[10px] text-gray-400">
                            +{item.items.length - 2} more items
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 font-medium text-gray-700 dark:text-gray-300">
                        <CreditCard className="w-3.5 h-3.5 text-gray-400" />
                        {item.paymentMethod || 'UPI'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(item.paymentStatus)}
                    </td>
                    <td className="px-6 py-4 font-black text-gray-900 dark:text-white">
                      ₹{item.amount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDownloadInvoice(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium text-[11px] transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-purple-500" />
                        Invoice
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(item.orderStatus)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => setSelectedOrder(item)}
                        className="p-2 rounded-xl bg-purple-50 hover:bg-purple-100 dark:bg-purple-900/30 dark:hover:bg-purple-900/50 text-purple-600 dark:text-purple-300 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-800">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Page {currentPage} of {totalPages} ({filtered.length} orders)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Order Breakdown</h3>
                <p className="text-xs text-purple-600 dark:text-purple-400 font-mono">{selectedOrder.orderId}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-400">Order Date:</span>
                  <span className="font-semibold">{new Date(selectedOrder.orderDate).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Payment Method:</span>
                  <span className="font-semibold">{selectedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Payment Status:</span>
                  <span className="font-semibold">{selectedOrder.paymentStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Download Access:</span>
                  <span className={`font-semibold ${selectedOrder.downloadAccess ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {selectedOrder.downloadAccess ? 'Granted' : 'Revoked'}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Items Purchased ({selectedOrder.items.length})
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 text-xs">
                      <span className="font-semibold text-gray-900 dark:text-white">{item.title}</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{item.price.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-gray-800 text-sm">
                <span className="font-bold text-gray-900 dark:text-white">Total Amount Paid</span>
                <span className="font-black text-lg text-purple-600 dark:text-purple-400">₹{selectedOrder.amount.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleDownloadInvoice(selectedOrder);
                  setSelectedOrder(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-md"
              >
                <FileText className="w-4 h-4" /> Printable Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
