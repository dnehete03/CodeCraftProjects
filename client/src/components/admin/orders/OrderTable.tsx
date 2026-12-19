import React from 'react';
import { Eye, Download, RefreshCw, Trash2, ShoppingBag, Calendar, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { AdminOrder } from '../../../api/adminOrder.api';
import OrderStatusBadge from './OrderStatusBadge';
import PaymentStatusBadge from './PaymentStatusBadge';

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

interface OrderTableProps {
  orders: AdminOrder[];
  loading: boolean;
  onToggleDownloadAccess: (order: AdminOrder) => void;
  onOpenRefundModal: (order: AdminOrder) => void;
  onDeleteOrder: (order: AdminOrder) => void;
}

export const OrderTable: React.FC<OrderTableProps> = ({
  orders,
  loading,
  onToggleDownloadAccess,
  onOpenRefundModal,
  onDeleteOrder,
}) => {
  const navigate = useNavigate();

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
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

  if (orders.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 p-12 text-center shadow-sm">
        <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-500 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Orders Found</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
          There are no marketplace orders matching your search or filter selection.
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
              <th className="px-6 py-4">Order ID</th>
              <th className="px-6 py-4">Student</th>
              <th className="px-6 py-4">Projects</th>
              <th className="px-6 py-4">Total Amount</th>
              <th className="px-6 py-4">Payment Status</th>
              <th className="px-6 py-4">Order Status</th>
              <th className="px-6 py-4">Method</th>
              <th className="px-6 py-4">Order Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-sm">
            {orders.map((order) => {
              const studentName = typeof order.studentId === 'object' ? order.studentId.fullName : 'Guest Student';
              const studentEmail = typeof order.studentId === 'object' ? order.studentId.email : '';
              const studentAvatar = typeof order.studentId === 'object' ? order.studentId.avatar : undefined;

              const projectTitles = order.projects?.map((p) => p.title).join(', ') || 'N/A';

              return (
                <tr
                  key={order._id}
                  className="hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors group"
                >
                  {/* Order ID */}
                  <td className="px-6 py-4 font-mono text-xs text-blue-600 dark:text-blue-400 font-semibold whitespace-nowrap">
                    #{order._id.slice(-8)}
                  </td>

                  {/* Student */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={studentAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(studentName)}`}
                        alt={studentName}
                        className="w-8 h-8 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                      />
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white text-xs">{studentName}</div>
                        <div className="text-[11px] text-gray-400">{studentEmail}</div>
                      </div>
                    </div>
                  </td>

                  {/* Projects */}
                  <td className="px-6 py-4 max-w-[200px]">
                    <div className="font-medium text-gray-800 dark:text-gray-200 truncate text-xs" title={projectTitles}>
                      {projectTitles}
                    </div>
                    <div className="text-[11px] text-gray-400">
                      {order.projects?.length || 0} {order.projects?.length === 1 ? 'Item' : 'Items'}
                    </div>
                  </td>

                  {/* Total Amount */}
                  <td className="px-6 py-4 font-bold text-gray-900 dark:text-white whitespace-nowrap">
                    ₹{order.totalAmount?.toLocaleString('en-IN') || 0}
                  </td>

                  {/* Payment Status Badge */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </td>

                  {/* Order Status Badge */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <OrderStatusBadge status={order.orderStatus} />
                  </td>

                  {/* Payment Method */}
                  <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-600 dark:text-gray-300">
                    <div className="flex items-center gap-1.5 font-medium">
                      <CreditCard className="w-3.5 h-3.5 text-gray-400" />
                      {order.paymentMethod || 'UPI'}
                    </div>
                  </td>

                  {/* Order Date */}
                  <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {formatDate(order.createdAt)}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* View Details */}
                      <button
                        onClick={() => navigate(`/admin/orders/${order._id}`)}
                        title="View Order Details"
                        className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-all"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Download Access Toggle */}
                      <button
                        onClick={() => onToggleDownloadAccess(order)}
                        title={order.downloadAccess ? 'Disable Download Access' : 'Enable Download Access'}
                        className={`p-2 rounded-xl transition-all ${
                          order.downloadAccess
                            ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30'
                            : 'text-rose-500 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30'
                        }`}
                      >
                        {order.downloadAccess ? <Download className="w-4 h-4" /> : <DownloadOffIcon className="w-4 h-4" />}
                      </button>

                      {/* Refund Action */}
                      <button
                        onClick={() => onOpenRefundModal(order)}
                        title="Manage Refund"
                        className="p-2 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 rounded-xl transition-all"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => onDeleteOrder(order)}
                        title="Delete Order"
                        className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-xl transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderTable;
