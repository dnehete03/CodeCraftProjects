import React, { useState } from 'react';
import { FileText, Download, TrendingUp, Users, ShoppingCart, Calendar, Mail, Loader2 } from 'lucide-react';
import { AdminAnalyticsAPI } from '../../api/adminAnalytics.api';
import toast from 'react-hot-toast';

export default function AdminReports() {
  const [reportType, setReportType] = useState<'sales' | 'orders' | 'students'>('sales');
  const [format, setFormat] = useState<'csv' | 'excel' | 'pdf'>('csv');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [exporting, setExporting] = useState<boolean>(false);

  const [emailType, setEmailType] = useState<string>('monthly');
  const [adminEmail, setAdminEmail] = useState<string>('admin@codecraft.com');
  const [emailing, setEmailing] = useState<boolean>(false);

  const handleExport = async () => {
    try {
      setExporting(true);
      await AdminAnalyticsAPI.exportData(reportType, format, fromDate || undefined, toDate || undefined);
      toast.success(`${reportType.toUpperCase()} report exported successfully!`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to export report');
    } finally {
      setExporting(false);
    }
  };

  const handleEmailReport = async () => {
    try {
      setEmailing(true);
      const res = await AdminAnalyticsAPI.emailReport(emailType, adminEmail);
      if (res.success) {
        toast.success(res.message || 'Report email sent successfully');
      }
    } catch (err: any) {
      toast.error(err.message || 'Email dispatch failed');
    } finally {
      setEmailing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <FileText className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white tracking-tight">Business Reports Center</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Generate, export, and schedule sales, order, student, and revenue audit reports.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Export Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-3 border-b border-gray-150 dark:border-gray-700 pb-3">
            <Download className="w-5 h-5 text-blue-500" />
            <h2 className="font-bold text-gray-900 dark:text-white text-base">Generate Live Export</h2>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Report Dataset</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'sales', label: 'Sales & Revenue', icon: TrendingUp },
                  { id: 'orders', label: 'Market Orders', icon: ShoppingCart },
                  { id: 'students', label: 'Students Directory', icon: Users }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setReportType(t.id as any)}
                    className={`p-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                      reportType === t.id
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-bold'
                        : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 text-gray-600 dark:text-gray-300'
                    }`}
                  >
                    <t.icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">To Date</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Export Format</label>
              <div className="flex gap-3">
                {(['csv', 'excel', 'pdf'] as const).map((fmt) => (
                  <label key={fmt} className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="radio"
                      name="reportFormat"
                      value={fmt}
                      checked={format === fmt}
                      onChange={() => setFormat(fmt)}
                      className="text-blue-600"
                    />
                    <span className="uppercase">{fmt}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={handleExport}
              disabled={exporting}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {exporting ? 'Exporting File...' : 'Download Report'}
            </button>
          </div>
        </div>

        {/* Email Dispatch Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-3 border-b border-gray-150 dark:border-gray-700 pb-3">
            <Mail className="w-5 h-5 text-emerald-500" />
            <h2 className="font-bold text-gray-900 dark:text-white text-base">Schedule Email Summary</h2>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Frequency Type</label>
              <select
                value={emailType}
                onChange={(e) => setEmailType(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs"
              >
                <option value="daily">Daily Executive Brief</option>
                <option value="weekly">Weekly Comprehensive Report</option>
                <option value="monthly">Monthly Financial & Growth Summary</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Recipient Email</label>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@codecraft.com"
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs"
              />
            </div>

            <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl text-xs text-gray-500 dark:text-gray-400 space-y-1">
              <p className="font-medium text-gray-700 dark:text-gray-300">Automated Dispatch:</p>
              <p>Reports are generated directly from MongoDB records and include total revenue, project purchases, active students, and pending approvals.</p>
            </div>

            <button
              onClick={handleEmailReport}
              disabled={emailing}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {emailing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
              {emailing ? 'Sending Email...' : 'Send Report Email Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
