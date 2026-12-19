
import { Award, Package } from 'lucide-react';
import type { BestProjectItem } from '../../../api/adminAnalytics.api';

interface BestProjectsTableProps {
  data: BestProjectItem[] | null;
  loading: boolean;
}

export default function BestProjectsTable({ data, loading }: BestProjectsTableProps) {
  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 animate-pulse h-80 flex flex-col justify-between">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
          ))}
        </div>
      </div>
    );
  }

  const projects = data || [];

  return (
    <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Best Selling Projects</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Top revenue generating products</p>
          </div>
        </div>

        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
          Top {projects.length}
        </span>
      </div>

      {projects.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
          <Package className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-2" />
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">No Sales Recorded Yet</h3>
          <p className="text-xs text-gray-400 mt-1">Best-selling projects will appear once purchases are made.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 text-xs font-bold text-gray-400 uppercase tracking-wider">
                <th className="pb-3 px-2">#</th>
                <th className="pb-3 px-2">Project Name</th>
                <th className="pb-3 px-2">Category</th>
                <th className="pb-3 px-2 text-center">Total Sales</th>
                <th className="pb-3 px-2 text-right">Revenue Generated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60 font-medium">
              {projects.map((item, idx) => (
                <tr key={item._id || idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="py-3 px-2 text-xs font-bold text-gray-400">{idx + 1}</td>
                  <td className="py-3 px-2 font-semibold text-gray-900 dark:text-white">
                    <div className="flex items-center gap-2">
                      <span className="truncate max-w-[200px]" title={item.projectName}>
                        {item.projectName}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-center font-bold text-blue-600 dark:text-blue-400">
                    {item.totalSales}
                  </td>
                  <td className="py-3 px-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                    ₹{item.revenueGenerated.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
