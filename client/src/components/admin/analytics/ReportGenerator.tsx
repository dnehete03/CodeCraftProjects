import { useState } from 'react';
import { Download, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { AdminAnalyticsAPI } from '../../../api/adminAnalytics.api';

export default function ReportGenerator() {
  const [reportType, setReportType] = useState<'sales' | 'orders' | 'students'>('sales');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [downloading, setDownloading] = useState<boolean>(false);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      toast.loading(`Generating ${reportType} report...`, { id: 'report-toast' });
      await AdminAnalyticsAPI.downloadReport(reportType, fromDate, toDate);
      toast.success(`${reportType.toUpperCase()} report downloaded successfully!`, { id: 'report-toast' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to download report', { id: 'report-toast' });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
          <FileSpreadsheet className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Generate Dashboard Reports</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Export comprehensive raw business data in CSV / Excel format
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Report Type */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
            Select Report Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'sales', label: 'Sales' },
              { id: 'orders', label: 'Orders' },
              { id: 'students', label: 'Students' },
            ].map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => setReportType(type.id as any)}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                  reportType === type.id
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-gray-100 dark:bg-gray-800/60 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* From Date */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
            From Date (Optional)
          </label>
          <div className="relative">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* To Date */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
            To Date (Optional)
          </label>
          <div className="relative">
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="mt-6 pt-5 border-t border-gray-200 dark:border-gray-800/60 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>Includes complete field details & filtered timestamps</span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all duration-200 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Download CSV Report</span>
          </button>
        </div>
      </div>
    </div>
  );
}
