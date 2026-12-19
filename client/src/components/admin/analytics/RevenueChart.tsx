import { useState } from 'react';
import { DollarSign, TrendingUp } from 'lucide-react';
import type { RevenueData } from '../../../api/adminAnalytics.api';

interface RevenueChartProps {
  data: RevenueData | null;
  loading: boolean;
}

export default function RevenueChart({ data, loading }: RevenueChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<{ month: string; revenue: number; x: number; y: number } | null>(null);

  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 animate-pulse h-96 flex flex-col justify-between">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
        <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
      </div>
    );
  }

  const chartData = data?.chartData || [];
  const maxRevenue = Math.max(...chartData.map((d) => d.revenue), 1000);

  // SVG dimensions
  const svgWidth = 800;
  const svgHeight = 220;
  const paddingX = 40;
  const paddingY = 30;

  const width = svgWidth - paddingX * 2;
  const height = svgHeight - paddingY * 2;

  const points = chartData.map((item, index) => {
    const x = paddingX + (index / Math.max(chartData.length - 1, 1)) * width;
    const y = paddingY + height - (item.revenue / maxRevenue) * height;
    return { x, y, item };
  });

  const pathD = points.length > 0
    ? points.reduce((acc, point, i) => (i === 0 ? `M ${point.x} ${point.y}` : `${acc} L ${point.x} ${point.y}`), '')
    : '';

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${paddingY + height} L ${points[0].x} ${paddingY + height} Z`
    : '';

  return (
    <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 shadow-sm flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Revenue Analytics</h2>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Real-time income breakdown & historical trajectory
          </p>
        </div>

        {/* Quick Revenue Summary Badges */}
        <div className="grid grid-cols-2 sm:flex items-center gap-3">
          <div className="px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800/60 text-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Today</span>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
              ₹{(data?.dailyRevenue || 0).toLocaleString()}
            </span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800/60 text-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">This Week</span>
            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
              ₹{(data?.weeklyRevenue || 0).toLocaleString()}
            </span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800/60 text-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">This Month</span>
            <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
              ₹{(data?.monthlyRevenue || 0).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* SVG Line / Area Chart */}
      <div className="relative w-full overflow-hidden my-2">
        {chartData.length === 0 || chartData.every(d => d.revenue === 0) ? (
          <div className="h-56 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
            <DollarSign className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-2" />
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">No Revenue Data Yet</h3>
            <p className="text-xs text-gray-400 mt-1">Completed orders will automatically populate this chart.</p>
          </div>
        ) : (
          <div className="relative">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-56 overflow-visible"
            >
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                const y = paddingY + height * (1 - ratio);
                return (
                  <line
                    key={i}
                    x1={paddingX}
                    y1={y}
                    x2={svgWidth - paddingX}
                    y2={y}
                    stroke="currentColor"
                    className="text-gray-100 dark:text-gray-800/60"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Area Fill */}
              {areaD && <path d={areaD} fill="url(#revenueGradient)" />}

              {/* Line Stroke */}
              {pathD && (
                <path
                  d={pathD}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Interactive Points */}
              {points.map((pt, i) => (
                <g key={i}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredPoint?.month === pt.item.month ? 6 : 4}
                    className="fill-emerald-500 stroke-white dark:stroke-gray-900 transition-all duration-200 cursor-pointer"
                    strokeWidth="2"
                    onMouseEnter={() =>
                      setHoveredPoint({ month: pt.item.month, revenue: pt.item.revenue, x: pt.x, y: pt.y })
                    }
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                </g>
              ))}
            </svg>

            {/* Hover Tooltip */}
            {hoveredPoint && (
              <div
                className="absolute z-10 pointer-events-none -translate-x-1/2 -translate-y-full bg-gray-900 text-white text-xs py-1.5 px-3 rounded-lg shadow-xl border border-gray-700"
                style={{
                  left: `${(hoveredPoint.x / svgWidth) * 100}%`,
                  top: `${(hoveredPoint.y / svgHeight) * 100 - 10}px`,
                }}
              >
                <div className="font-semibold text-gray-300">{hoveredPoint.month}</div>
                <div className="font-bold text-emerald-400">₹{hoveredPoint.revenue.toLocaleString()}</div>
              </div>
            )}

            {/* Month Labels below */}
            <div className="flex justify-between px-4 mt-2 text-[11px] font-semibold text-gray-400 dark:text-gray-500">
              {chartData.map((d, i) => (
                <span key={i} className="truncate max-w-[50px] text-center">
                  {d.shortMonth}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
