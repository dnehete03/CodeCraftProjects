import { useEffect, useState } from 'react';
import { Key, Search, ShieldAlert, Check, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import authApi from '../../api/auth.api';

interface LicenseItem {
  _id: string;
  licenseKey: string;
  studentId: { fullName: string; email: string };
  projectId: { title: string; price: number };
  issueDate: string;
  expiryDate: string;
  licenseStatus: 'Active' | 'Expired' | 'Blocked' | 'Revoked';
  activationCount: number;
  maxActivations: number;
}

interface DownloadHistoryItem {
  _id: string;
  studentId: { fullName: string; email: string };
  projectId: { title: string; version: string };
  licenseId: { licenseKey: string };
  ipAddress: string;
  deviceInfo: string;
  createdAt: string;
}

export default function AdminLicenses() {
  const [activeTab, setActiveTab] = useState<'licenses' | 'history'>('licenses');
  const [licenses, setLicenses] = useState<LicenseItem[]>([]);
  const [history, setHistory] = useState<DownloadHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchData();
  }, [activeTab, search, statusFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'licenses') {
        const res = await authApi
          .get(`/admin/licenses?search=${search}&status=${statusFilter}`)
          .then((r) => r.data);
        if (res.success) setLicenses(res.data);
      } else {
        const res = await authApi.get('/admin/downloads/history').then((r) => r.data);
        if (res.success) setHistory(res.data);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load licenses data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: 'Active' | 'Blocked' | 'Revoked') => {
    try {
      const res = await authApi
        .patch(`/admin/licenses/${id}/status`, { status })
        .then((r) => r.data);
      if (res.success) {
        toast.success(`License status updated to ${status}`);
        fetchData();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update license status');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary-500/10 text-primary-500">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              License & Protection Management
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Monitor student activations, suspend licenses, and view secure download history reports
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
          {(['licenses', 'history'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-xs font-bold rounded-lg uppercase transition-all ${
                activeTab === tab
                  ? 'bg-white dark:bg-gray-900 text-primary-500 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab === 'licenses' ? 'Active Licenses' : 'Download History Report'}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Filters */}
      {activeTab === 'licenses' && (
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            <input
              type="text"
              placeholder="Search by License Key..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Blocked">Blocked</option>
            <option value="Revoked">Revoked</option>
            <option value="Expired">Expired</option>
          </select>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 dark:bg-gray-850 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : activeTab === 'licenses' ? (
        <div className="overflow-x-auto glass rounded-2xl border border-gray-200 dark:border-gray-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 font-bold uppercase text-gray-500">
                <th className="py-4 px-6">License Key</th>
                <th className="py-4 px-6">Student</th>
                <th className="py-4 px-6">Project Name</th>
                <th className="py-4 px-6 text-center">Activations</th>
                <th className="py-4 px-6 text-center">Status</th>
                <th className="py-4 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 dark:divide-gray-800">
              {licenses.map((lic) => (
                <tr key={lic._id}>
                  <td className="py-4 px-6 font-mono font-bold text-gray-900 dark:text-white">
                    {lic.licenseKey}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex flex-col">
                      <span className="font-bold">{lic.studentId?.fullName}</span>
                      <span className="text-[10px] text-gray-400">{lic.studentId?.email}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-medium">{lic.projectId?.title}</td>
                  <td className="py-4 px-6 text-center font-bold">
                    {lic.activationCount} / {lic.maxActivations}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        lic.licenseStatus === 'Active'
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : lic.licenseStatus === 'Blocked'
                          ? 'bg-amber-500/10 text-amber-500'
                          : 'bg-rose-500/10 text-rose-500'
                      }`}
                    >
                      {lic.licenseStatus}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <div className="flex justify-center items-center gap-2">
                      {lic.licenseStatus !== 'Active' && (
                        <button
                          onClick={() => handleUpdateStatus(lic._id, 'Active')}
                          className="p-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 rounded-lg"
                          title="Activate"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      {lic.licenseStatus !== 'Blocked' && (
                        <button
                          onClick={() => handleUpdateStatus(lic._id, 'Blocked')}
                          className="p-1.5 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/20 text-amber-600 rounded-lg"
                          title="Block (Suspend)"
                        >
                          <ShieldAlert className="w-4 h-4" />
                        </button>
                      )}
                      {lic.licenseStatus !== 'Revoked' && (
                        <button
                          onClick={() => handleUpdateStatus(lic._id, 'Revoked')}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 text-rose-600 rounded-lg"
                          title="Revoke (Delete)"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto glass rounded-2xl border border-gray-200 dark:border-gray-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 font-bold uppercase text-gray-500">
                <th className="py-4 px-6">Student</th>
                <th className="py-4 px-6">Project Name</th>
                <th className="py-4 px-6">License Key</th>
                <th className="py-4 px-6">IP Address</th>
                <th className="py-4 px-6">Browser/Device Info</th>
                <th className="py-4 px-6">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 dark:divide-gray-800">
              {history.map((log) => (
                <tr key={log._id}>
                  <td className="py-4 px-6">
                    <div className="flex flex-col">
                      <span className="font-bold">{log.studentId?.fullName}</span>
                      <span className="text-[10px] text-gray-400">{log.studentId?.email}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-bold">{log.projectId?.title}</td>
                  <td className="py-4 px-6 font-mono text-gray-500">{log.licenseId?.licenseKey}</td>
                  <td className="py-4 px-6 font-mono">{log.ipAddress}</td>
                  <td className="py-4 px-6 text-gray-400 max-w-xs truncate">{log.deviceInfo}</td>
                  <td className="py-4 px-6 text-gray-500">
                    {new Date(log.createdAt).toLocaleString('en-IN')}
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
