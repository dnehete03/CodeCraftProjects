
import { ShoppingCart, CheckCircle, Clock, XCircle, RotateCcw } from 'lucide-react';
import type { OrderAnalyticsData } from '../../../api/adminAnalytics.api';

interface OrderAnalyticsProps {
  data: OrderAnalyticsData | null;
  loading: boolean;
}

export default function OrderAnalytics({ data, loading }: OrderAnalyticsProps) {
  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 animate-pulse h-80 flex flex-col justify-between">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  const distribution = data?.statusDistribution || [];

  const statusConfig: Record<string, { icon: any; color: string; bg: string; border: string }> = {
    Completed: {
      icon: CheckCircle,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
    },
    'Pending / Processing': {
      icon: Clock,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
    },
    Cancelled: {
      icon: XCircle,
      color: 'text-rose-500',
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/20',
    },
    Refunded: {
      icon: RotateCcw,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/20',
    },
  };

  return (
    <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-pink-500/10 text-pink-500">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Order Analytics</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Fulfillment & status distribution</p>
          </div>
        </div>

        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
          Total: {data?.totalOrders || 0}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {distribution.map((item, idx) => {
          const cfg = statusConfig[item.status] || {
            icon: ShoppingCart,
            color: 'text-blue-500',
            bg: 'bg-blue-500/10',
            border: 'border-blue-500/20',
          };
          const IconComp = cfg.icon;

          return (
            <div
              key={idx}
              className={`p-4 rounded-xl border ${cfg.border} bg-white/40 dark:bg-gray-800/30 backdrop-blur-md flex items-center justify-between`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${cfg.bg} ${cfg.color}`}>
                  <IconComp className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {item.status}
                  </h4>
                  <div className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                    {item.count}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className={`text-sm font-extrabold ${cfg.color}`}>
                  {item.percentage}%
                </span>
                <span className="text-[10px] text-gray-400 block font-medium">of total</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
