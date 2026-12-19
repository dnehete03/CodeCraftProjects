
import { Users, UserPlus, ShieldAlert, CheckCircle } from 'lucide-react';
import type { StudentAnalyticsData } from '../../../api/adminAnalytics.api';

interface StudentGrowthChartProps {
  data: StudentAnalyticsData | null;
  loading: boolean;
}

export default function StudentGrowthChart({ data, loading }: StudentGrowthChartProps) {
  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 animate-pulse h-80 flex flex-col justify-between">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
        <div className="h-44 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
      </div>
    );
  }

  const growthData = data?.studentGrowth || [];
  const maxNewStudents = Math.max(...growthData.map((d) => d.newStudents), 5);

  return (
    <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 shadow-sm flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-violet-500/10 text-violet-500">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Student Analytics</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Account status & monthly registration growth</p>
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Active: {data?.activeStudents || 0}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Blocked: {data?.blockedStudents || 0}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold flex items-center gap-1.5">
            <UserPlus className="w-3.5 h-3.5" />
            <span>New (This Mo): {data?.newStudentsThisMonth || 0}</span>
          </div>
        </div>
      </div>

      {growthData.length === 0 ? (
        <div className="h-44 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
          <Users className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-2" />
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">No Student Growth Data</h3>
          <p className="text-xs text-gray-400 mt-1">Registrations will populate this growth chart.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="h-40 flex items-end justify-between gap-2 pt-4 pb-2 px-2 border-b border-gray-200 dark:border-gray-800">
            {growthData.map((item, idx) => {
              const heightPercent = Math.max((item.newStudents / maxNewStudents) * 100, 8);
              return (
                <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                  {/* Tooltip */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 z-20 pointer-events-none bg-gray-900 text-white text-[10px] py-1 px-2 rounded shadow-lg whitespace-nowrap">
                    {item.month}: {item.newStudents} New
                  </div>

                  {/* Growth Bar */}
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full max-w-[24px] rounded-t-md bg-gradient-to-t from-violet-600 to-purple-500 group-hover:from-violet-500 group-hover:to-purple-400 transition-all duration-300"
                  />
                </div>
              );
            })}
          </div>

          <div className="flex justify-between px-2 text-[11px] font-semibold text-gray-400 dark:text-gray-500">
            {growthData.map((item, idx) => (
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
