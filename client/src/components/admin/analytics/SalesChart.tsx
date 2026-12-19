import { useState } from 'react';
import { BarChart3, ShoppingBag } from 'lucide-react';
import type { MonthlySalesItem } from '../../../api/adminAnalytics.api';

interface SalesChartProps {
  data: MonthlySalesItem[] | null;
  loading: boolean;
}

export default function SalesChart({ data, loading }: SalesChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 animate-pulse h-80 flex flex-col justify-between">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
        <div className="h-44 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
      </div>
    );
  }

  const items = data || [];
  const maxOrders = Math.max(...items.map((i) => i.ordersCount), 5);


  return (
    <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Monthly Sales Graph</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Order count volume (Last 12 Months)</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-blue-500"></span>
            <span className="text-gray-600 dark:text-gray-300">Orders Count</span>
          </div>
        </div>
      </div>

      {items.length === 0 || items.every((i) => i.ordersCount === 0) ? (
        <div className="h-48 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
          <ShoppingBag className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-2" />
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">No Sales Recorded</h3>
          <p className="text-xs text-gray-400 mt-1">Monthly order volumes will be shown here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Bar Chart Container */}
          <div className="h-44 flex items-end justify-between gap-2 pt-6 pb-2 px-2 border-b border-gray-200 dark:border-gray-800">
            {items.map((item, idx) => {
              const heightPercent = Math.max((item.ordersCount / maxOrders) * 100, 6);
              const isHovered = hoveredIndex === idx;

              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center group relative h-full justify-end"
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {/* Hover Tooltip */}
                  {isHovered && (
                    <div className="absolute -top-12 z-20 pointer-events-none bg-gray-900 text-white text-[11px] py-1 px-2.5 rounded-lg shadow-lg whitespace-nowrap border border-gray-700">
                      <div className="font-bold text-blue-400">{item.month} {item.year}</div>
                      <div>{item.ordersCount} Orders (₹{item.revenue.toLocaleString()})</div>
                    </div>
                  )}

                  {/* Bar */}
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={`w-full max-w-[28px] rounded-t-lg transition-all duration-300 ${
                      isHovered
                        ? 'bg-blue-600 dark:bg-blue-400 shadow-lg shadow-blue-500/30 scale-105'
                        : 'bg-blue-500/80 dark:bg-blue-600/80 hover:bg-blue-500'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {/* Month Names below */}
          <div className="flex justify-between px-2 text-[11px] font-semibold text-gray-400 dark:text-gray-500">
            {items.map((item, idx) => (
              <span key={idx} className="truncate max-w-[45px] text-center">
                {item.month.slice(0, 3)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
