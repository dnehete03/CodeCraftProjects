import { PieChart as PieChartIcon, FolderTree } from 'lucide-react';
import type { CategorySalesItem } from '../../../api/adminAnalytics.api';

interface CategorySalesChartProps {
  data: CategorySalesItem[] | null;
  loading: boolean;
}

export default function CategorySalesChart({ data, loading }: CategorySalesChartProps) {
  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 animate-pulse h-80 flex flex-col justify-between">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
          ))}
        </div>
      </div>
    );
  }

  const items = data || [];
  const totalRevenue = items.reduce((sum, item) => sum + item.revenue, 0);

  const colors = [
    'from-blue-500 to-indigo-600',
    'from-emerald-500 to-teal-600',
    'from-violet-500 to-purple-600',
    'from-amber-500 to-orange-600',
    'from-rose-500 to-pink-600',
    'from-cyan-500 to-blue-600',
  ];

  return (
    <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-violet-500/10 text-violet-500">
            <PieChartIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Category Wise Sales</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Revenue distribution by category</p>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
          <FolderTree className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-2" />
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">No Category Data</h3>
          <p className="text-xs text-gray-400 mt-1">Category breakdown will be generated from sales.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => {
            const percentage = totalRevenue > 0 ? Math.round((item.revenue / totalRevenue) * 100) : 0;
            const gradient = colors[idx % colors.length];

            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${gradient}`}></span>
                    <span className="text-gray-800 dark:text-gray-200">{item.categoryName}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-gray-500 dark:text-gray-400">{item.numberOfSales} Sales</span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      ₹{item.revenue.toLocaleString()} ({percentage}%)
                    </span>
                  </div>
                </div>

                <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${percentage}%` }}
                    className={`h-full bg-gradient-to-r ${gradient} rounded-full transition-all duration-500`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
