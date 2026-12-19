import { useEffect, useState } from 'react';
import { ShieldCheck, Database, Eye } from 'lucide-react';
import { toast } from 'react-hot-toast';
import authApi from '../../api/auth.api';

interface AuditItem {
  _id: string;
  adminId: { fullName: string; email: string; role: string };
  action: string;
  module: string;
  oldData?: Record<string, any>;
  newData?: Record<string, any>;
  ipAddress?: string;
  createdAt: string;
}

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [moduleFilter, setModuleFilter] = useState('');
  const [selectedLog, setSelectedLog] = useState<AuditItem | null>(null);

  useEffect(() => {
    fetchAuditLogs();
  }, [moduleFilter]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const res = await authApi.get(`/admin/audit-logs?module=${moduleFilter}`).then((r) => r.data);
      if (res.success) {
        setLogs(res.data || []);
      }
    } catch (err: any) {
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-500">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              Admin Audit System
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Track administrative changes, data diffs, configuration updates, and privilege actions
            </p>
          </div>
        </div>

        {/* Module Filter */}
        <div className="w-full sm:w-64">
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-xs font-semibold focus:ring-2 focus:ring-purple-500"
          >
            <option value="">All Modules</option>
            <option value="Projects">Projects</option>
            <option value="Categories">Categories</option>
            <option value="Refunds">Refunds</option>
            <option value="Students">Students</option>
            <option value="Settings">Settings</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 dark:bg-gray-850 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl max-w-md mx-auto space-y-4">
          <Database className="w-12 h-12 text-gray-400 mx-auto" />
          <h3 className="text-sm font-bold text-gray-900 dark:text-white">No Audit Logs Found</h3>
          <p className="text-xs text-gray-500">Administrative changes will be recorded here automatically.</p>
        </div>
      ) : (
        <div className="overflow-x-auto glass rounded-2xl border border-gray-200 dark:border-gray-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 font-bold uppercase text-gray-500">
                <th className="py-4 px-6">Admin User</th>
                <th className="py-4 px-6">Action</th>
                <th className="py-4 px-6">Module</th>
                <th className="py-4 px-6">IP Address</th>
                <th className="py-4 px-6">Timestamp</th>
                <th className="py-4 px-6 text-center">Diff Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 dark:divide-gray-800">
              {logs.map((log) => (
                <tr key={log._id}>
                  <td className="py-4 px-6">
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-900 dark:text-white">{log.adminId?.fullName || 'Admin'}</span>
                      <span className="text-[10px] text-gray-400">{log.adminId?.email}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-bold text-purple-600 dark:text-purple-400">{log.action}</td>
                  <td className="py-4 px-6">
                    <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-500 font-bold text-[10px] uppercase">
                      {log.module}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-mono text-gray-500">{log.ipAddress || '127.0.0.1'}</td>
                  <td className="py-4 px-6 text-gray-500">
                    {new Date(log.createdAt).toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <button
                      onClick={() => setSelectedLog(log)}
                      className="p-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg transition-colors inline-flex items-center gap-1 text-[11px] font-semibold"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Diff
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Diff Inspector Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-2xl w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-3">
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                Audit Diff: {selectedLog.action} ({selectedLog.module})
              </h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-xs font-bold text-gray-400 hover:text-gray-600 dark:hover:text-white"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-2xl overflow-auto max-h-64">
                <p className="font-bold text-rose-600 mb-2 uppercase text-[10px]">Previous State (Old Data)</p>
                <pre>{JSON.stringify(selectedLog.oldData || {}, null, 2)}</pre>
              </div>
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 rounded-2xl overflow-auto max-h-64">
                <p className="font-bold text-emerald-600 mb-2 uppercase text-[10px]">Updated State (New Data)</p>
                <pre>{JSON.stringify(selectedLog.newData || {}, null, 2)}</pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
