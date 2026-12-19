import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  GraduationCap,
  ShoppingBag,
  CreditCard,
  Download,
  RefreshCw,
  Clock,
  AlertCircle,
  Loader2,
  FileCode,
} from 'lucide-react';
import { AdminOrderAPI } from '../../api/adminOrder.api';
import type { AdminOrder } from '../../api/adminOrder.api';
import OrderStatusBadge from '../../components/admin/orders/OrderStatusBadge';
import PaymentStatusBadge from '../../components/admin/orders/PaymentStatusBadge';
import RefundModal from '../../components/admin/orders/RefundModal';

const DownloadOffIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
    <line x1="2" x2="22" y1="2" y2="22" />
  </svg>
);

export const OrderDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Status updating states
  const [updatingOrderStatus, setUpdatingOrderStatus] = useState(false);
  const [updatingPaymentStatus, setUpdatingPaymentStatus] = useState(false);
  const [updatingDownload, setUpdatingDownload] = useState(false);

  // Refund Modal State
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [refundLoading, setRefundLoading] = useState(false);

  const fetchOrderDetails = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await AdminOrderAPI.getOrderById(id);
      if (res.success && res.data) {
        setOrder(res.data);
      }
    } catch (err: any) {
      console.error('Failed to load order details:', err);
      setError(err.response?.data?.message || 'Failed to load order details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const handleUpdateOrderStatus = async (newStatus: string) => {
    if (!order) return;
    setUpdatingOrderStatus(true);
    try {
      const res = await AdminOrderAPI.updateOrderStatus(order._id, newStatus);
      if (res.success) setOrder(res.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update order status');
    } finally {
      setUpdatingOrderStatus(false);
    }
  };

  const handleUpdatePaymentStatus = async (newPaymentStatus: string) => {
    if (!order) return;
    setUpdatingPaymentStatus(true);
    try {
      const res = await AdminOrderAPI.updatePaymentStatus(order._id, newPaymentStatus);
      if (res.success) setOrder(res.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update payment status');
    } finally {
      setUpdatingPaymentStatus(false);
    }
  };

  const handleToggleDownloadAccess = async () => {
    if (!order) return;
    setUpdatingDownload(true);
    try {
      const res = await AdminOrderAPI.updateDownloadAccess(order._id, !order.downloadAccess);
      if (res.success) setOrder(res.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to toggle download access');
    } finally {
      setUpdatingDownload(false);
    }
  };

  const handleConfirmRefund = async (refundStatus: string) => {
    if (!order) return;
    setRefundLoading(true);
    try {
      const res = await AdminOrderAPI.updateRefundStatus(order._id, refundStatus);
      if (res.success) setOrder(res.data);
      setRefundModalOpen(false);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update refund status');
    } finally {
      setRefundLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
        <p className="text-sm text-gray-500 font-medium">Loading Order Details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto my-12 bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 text-center shadow-lg">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Order Not Found</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-6">
          {error || 'The requested order details could not be found.'}
        </p>
        <button
          onClick={() => navigate('/admin/orders')}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-medium text-sm rounded-xl transition-all shadow-lg shadow-purple-500/20"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Orders
        </button>
      </div>
    );
  }

  const student = typeof order.studentId === 'object' ? order.studentId : null;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/orders')}
            className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-xl transition-all"
            title="Back to Orders List"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                Order #{order._id.slice(-8)}
              </h1>
              <OrderStatusBadge status={order.orderStatus} />
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Placed on {new Date(order.createdAt).toLocaleString()} • Transaction: {order.transactionId || 'N/A'}
            </p>
          </div>
        </div>

        {/* Quick Access Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleDownloadAccess}
            disabled={updatingDownload}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl transition-all shadow-md ${
              order.downloadAccess
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
                : 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20'
            }`}
          >
            {updatingDownload ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : order.downloadAccess ? (
              <Download className="w-4 h-4" />
            ) : (
              <DownloadOffIcon className="w-4 h-4" />
            )}
            {order.downloadAccess ? 'Download Allowed' : 'Download Blocked'}
          </button>

          <button
            onClick={() => setRefundModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-purple-600/20"
          >
            <RefreshCw className="w-4 h-4" />
            Manage Refund
          </button>
        </div>
      </div>

      {/* Grid Layout: Customer Info, Payment Info, Status Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Customer Info Card */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
            <User className="w-5 h-5 text-blue-500" />
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Customer Information</h3>
          </div>
          {student ? (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <img
                  src={student.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.fullName)}`}
                  alt={student.fullName}
                  className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">{student.fullName}</h4>
                  <span className="text-xs text-gray-400 font-mono">ID: #{student._id}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span className="truncate">{student.email}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span>{student.phone || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <GraduationCap className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span className="truncate">{student.college || 'N/A'}</span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Student information unavailable.</p>
          )}
        </div>

        {/* Payment Info Card */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
            <CreditCard className="w-5 h-5 text-emerald-500" />
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Payment Details</h3>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400 font-medium">Transaction ID</span>
              <span className="font-mono text-xs font-semibold text-gray-800 dark:text-gray-200">
                {order.transactionId || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400 font-medium">Payment Method</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200">{order.paymentMethod || 'UPI'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400 font-medium">Payment Status</span>
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400 font-medium">Refund Status</span>
              <span className="text-xs font-semibold px-2.5 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full">
                {order.refundStatus || 'Not Requested'}
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-gray-700">
              <span className="text-sm font-bold text-gray-900 dark:text-white">Total Amount</span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                ₹{order.totalAmount?.toLocaleString('en-IN') || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Admin Controls Card */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
            <Clock className="w-5 h-5 text-purple-500" />
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Status Management</h3>
          </div>
          <div className="space-y-4">
            {/* Update Order Status */}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                Order Status
              </label>
              <select
                value={order.orderStatus}
                onChange={(e) => handleUpdateOrderStatus(e.target.value)}
                disabled={updatingOrderStatus}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-gray-900 dark:text-white"
              >
                <option value="Processing">Processing</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {/* Update Payment Status */}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                Payment Status
              </label>
              <select
                value={order.paymentStatus}
                onChange={(e) => handleUpdatePaymentStatus(e.target.value)}
                disabled={updatingPaymentStatus}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-gray-900 dark:text-white"
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Failed">Failed</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Projects Purchased Table */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-500" />
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Projects Purchased</h3>
          </div>
          <span className="text-xs font-semibold text-gray-500 bg-gray-100 dark:bg-gray-700 px-2.5 py-1 rounded-full">
            {order.projects?.length || 0} Items
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/80 dark:bg-gray-900/50 border-b border-gray-200/80 dark:border-gray-700/80 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3.5">Project Title</th>
                <th className="px-6 py-3.5">Price</th>
                <th className="px-6 py-3.5">Download Package</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-sm">
              {order.projects?.map((item, idx) => (
                <tr key={idx} className="hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center">
                      <FileCode className="w-4 h-4" />
                    </div>
                    <span>{item.title}</span>
                  </td>
                  <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">
                    ₹{item.price?.toLocaleString('en-IN') || 0}
                  </td>
                  <td className="px-6 py-4">
                    {order.downloadAccess ? (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                        <Download className="w-3.5 h-3.5" />
                        Available for Download
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-rose-500 font-medium">
                        <DownloadOffIcon className="w-3.5 h-3.5" />
                        Access Restricted
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refund Modal */}
      <RefundModal
        isOpen={refundModalOpen}
        order={order}
        loading={refundLoading}
        onConfirm={handleConfirmRefund}
        onClose={() => setRefundModalOpen(false)}
      />
    </div>
  );
};

export default OrderDetails;
