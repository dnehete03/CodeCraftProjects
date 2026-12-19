import React, { useState, useEffect } from 'react';
import { ShoppingCart, RefreshCw, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { AdminOrderAPI } from '../../api/adminOrder.api';
import type { AdminOrder } from '../../api/adminOrder.api';
import OrderFilters from '../../components/admin/orders/OrderFilters';
import OrderTable from '../../components/admin/orders/OrderTable';
import RefundModal from '../../components/admin/orders/RefundModal';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [orderStatus, setOrderStatus] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Refund Modal State
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AdminOrderAPI.getOrders({
        page,
        limit,
        search,
        paymentStatus,
        orderStatus,
        dateRange,
      });
      if (res.success) {
        setOrders(res.orders);
        setTotal(res.total);
      }
    } catch (err: any) {
      console.error('Failed to fetch orders:', err);
      setError(err.response?.data?.message || 'Failed to load order list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, search, paymentStatus, orderStatus, dateRange]);

  const handleResetFilters = () => {
    setSearch('');
    setPaymentStatus('');
    setOrderStatus('');
    setDateRange('');
    setPage(1);
  };

  const handleToggleDownloadAccess = async (order: AdminOrder) => {
    try {
      const updatedAccess = !order.downloadAccess;
      await AdminOrderAPI.updateDownloadAccess(order._id, updatedAccess);
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to toggle download access.');
    }
  };

  const handleOpenRefundModal = (order: AdminOrder) => {
    setSelectedOrder(order);
    setRefundModalOpen(true);
  };

  const handleConfirmRefund = async (refundStatus: string) => {
    if (!selectedOrder) return;
    setActionLoading(true);
    try {
      await AdminOrderAPI.updateRefundStatus(selectedOrder._id, refundStatus);
      setRefundModalOpen(false);
      setSelectedOrder(null);
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update refund status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteOrder = async (order: AdminOrder) => {
    if (!window.confirm(`Are you sure you want to delete order #${order._id.slice(-8)}?`)) return;
    try {
      await AdminOrderAPI.deleteOrder(order._id);
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete order.');
    }
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white tracking-tight">
              Order Management
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Manage marketplace orders, payment statuses, refunds, and download permissions.
            </p>
          </div>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50 p-4 rounded-2xl flex items-center gap-3 text-rose-700 dark:text-rose-400 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Bar */}
      <OrderFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        paymentStatus={paymentStatus}
        onPaymentStatusChange={(val) => {
          setPaymentStatus(val);
          setPage(1);
        }}
        orderStatus={orderStatus}
        onOrderStatusChange={(val) => {
          setOrderStatus(val);
          setPage(1);
        }}
        dateRange={dateRange}
        onDateRangeChange={(val) => {
          setDateRange(val);
          setPage(1);
        }}
        onReset={handleResetFilters}
      />

      {/* Orders Table */}
      <OrderTable
        orders={orders}
        loading={loading}
        onToggleDownloadAccess={handleToggleDownloadAccess}
        onOpenRefundModal={handleOpenRefundModal}
        onDeleteOrder={handleDeleteOrder}
      />

      {/* Pagination Controls */}
      {!loading && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md px-6 py-4 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
            Showing Page <span className="font-bold text-gray-900 dark:text-white">{page}</span> of{' '}
            <span className="font-bold text-gray-900 dark:text-white">{totalPages}</span> ({total} total orders)
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="p-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {[...Array(totalPages)].map((_, idx) => {
              const pageNum = idx + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                    page === pageNum
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                      : 'text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="p-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Refund Modal */}
      <RefundModal
        isOpen={refundModalOpen}
        order={selectedOrder}
        loading={actionLoading}
        onConfirm={handleConfirmRefund}
        onClose={() => {
          if (!actionLoading) {
            setRefundModalOpen(false);
            setSelectedOrder(null);
          }
        }}
      />
    </div>
  );
};

export default AdminOrders;
