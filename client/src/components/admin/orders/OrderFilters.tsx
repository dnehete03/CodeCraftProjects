import React from 'react';
import { Search, Filter, Calendar, X } from 'lucide-react';

interface OrderFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  paymentStatus: string;
  onPaymentStatusChange: (value: string) => void;
  orderStatus: string;
  onOrderStatusChange: (value: string) => void;
  dateRange: string;
  onDateRangeChange: (value: string) => void;
  onReset: () => void;
}

export const OrderFilters: React.FC<OrderFiltersProps> = ({
  search,
  onSearchChange,
  paymentStatus,
  onPaymentStatusChange,
  orderStatus,
  onOrderStatusChange,
  dateRange,
  onDateRangeChange,
  onReset,
}) => {
  const hasActiveFilters = search || paymentStatus || orderStatus || dateRange;

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-4 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex flex-col lg:flex-row gap-4 justify-between items-center mb-6">
      {/* Search Bar */}
      <div className="relative w-full lg:w-80">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search Order ID, Name, or Email..."
          className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-gray-900 dark:text-gray-100 placeholder-gray-400"
        />
        {search && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Select Filters */}
      <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
        {/* Payment Status */}
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="text-xs font-semibold text-gray-500 uppercase">Payment:</span>
          <select
            value={paymentStatus}
            onChange={(e) => onPaymentStatusChange(e.target.value)}
            className="bg-transparent text-gray-800 dark:text-gray-200 font-medium focus:outline-none cursor-pointer text-xs"
          >
            <option value="">All Payment</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>

        {/* Order Status */}
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="text-xs font-semibold text-gray-500 uppercase">Status:</span>
          <select
            value={orderStatus}
            onChange={(e) => onOrderStatusChange(e.target.value)}
            className="bg-transparent text-gray-800 dark:text-gray-200 font-medium focus:outline-none cursor-pointer text-xs"
          >
            <option value="">All Order Status</option>
            <option value="Processing">Processing</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Date Filter */}
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="text-xs font-semibold text-gray-500 uppercase">Date:</span>
          <select
            value={dateRange}
            onChange={(e) => onDateRangeChange(e.target.value)}
            className="bg-transparent text-gray-800 dark:text-gray-200 font-medium focus:outline-none cursor-pointer text-xs"
          >
            <option value="">All Time</option>
            <option value="today">Today</option>
            <option value="this_week">This Week</option>
            <option value="this_month">This Month</option>
          </select>
        </div>

        {/* Reset Button */}
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="px-3.5 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
};

export default OrderFilters;
