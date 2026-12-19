import { useEffect, useState } from 'react';
import { Download, FileText, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import authApi from '../../api/auth.api';

interface DownloadableProject {
  projectId: string;
  title: string;
  thumbnail: string;
  version: string;
  releaseNotes: string;
  purchaseDate: string;
  licenseKey: string;
  licenseStatus: string;
  licenseId: string;
  hasZipFile?: boolean;
  zipFile?: string;
}

interface LicenseItem {
  _id: string;
  licenseKey: string;
  projectId: { _id: string; title: string };
  issueDate: string;
  expiryDate: string;
  licenseStatus: string;
  activationCount: number;
  maxActivations: number;
}

interface DownloadHistoryItem {
  _id: string;
  projectId: { title: string; version: string };
  licenseId: { licenseKey: string };
  ipAddress: string;
  deviceInfo: string;
  createdAt: string;
}

export default function StudentDownloads() {
  const [activeTab, setActiveTab] = useState<'projects' | 'licenses' | 'history'>('projects');
  const [projects, setProjects] = useState<DownloadableProject[]>([]);
  const [licenses, setLicenses] = useState<LicenseItem[]>([]);
  const [history, setHistory] = useState<DownloadHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'projects') {
        const res = await authApi.get('/student/downloads').then((r) => r.data);
        if (res.success) setProjects(res.data);
      } else if (activeTab === 'licenses') {
        const res = await authApi.get('/student/licenses').then((r) => r.data);
        if (res.success) setLicenses(res.data);
      } else if (activeTab === 'history') {
        const res = await authApi.get('/student/download-history').then((r) => r.data);
        if (res.success) setHistory(res.data);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load downloads data');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (project: DownloadableProject) => {
    if (project.hasZipFile === false || (!project.zipFile && project.hasZipFile !== undefined)) {
      toast.error('Source code file (.ZIP) is currently unavailable for this project.');
      return;
    }

    try {
      setDownloadingId(project.projectId);
      toast.loading(`Preparing ${project.title} source code ZIP...`, { id: 'dl-toast' });

      // Request blob download with Bearer authentication header
      const response = await authApi.get(`/student/download-direct/${project.projectId}`, {
        responseType: 'blob',
      });

      // Check if backend returned JSON error response instead of binary ZIP blob
      const contentType = String(response.headers['content-type'] || '');
      if (contentType.includes('application/json')) {
        const text = await response.data.text();
        const errData = JSON.parse(text);
        toast.error(errData.message || 'Download failed.', { id: 'dl-toast' });
        return;
      }

      // Extract filename from disposition header or derive from project title
      let fileName = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-source-code.zip`;
      const disposition = String(response.headers['content-disposition'] || '');
      if (disposition && disposition.includes('filename=')) {
        const match = disposition.match(/filename="?([^";]+)"?/);
        if (match && match[1]) fileName = match[1];
      }

      const blob = new Blob([response.data], { type: 'application/zip' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(`Started downloading ${project.title}!`, { id: 'dl-toast' });
    } catch (err: any) {
      let msg = 'Failed to download source code file.';
      if (err.response?.data) {
        if (err.response.data instanceof Blob) {
          try {
            const text = await err.response.data.text();
            const parsed = JSON.parse(text);
            msg = parsed.message || msg;
          } catch {
            /* use default */
          }
        } else if (err.response.data.message) {
          msg = err.response.data.message;
        }
      }
      toast.error(msg, { id: 'dl-toast' });
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
            <Download className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-black text-gray-900 dark:text-white tracking-tight">
              Download Center
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Access source files securely using authorized license keys
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
          {(['projects', 'licenses', 'history'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-xs font-bold rounded-lg uppercase transition-all ${
                activeTab === tab
                  ? 'bg-white dark:bg-gray-900 text-emerald-500 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 dark:bg-gray-850 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : activeTab === 'projects' ? (
        projects.length === 0 ? (
          <div className="p-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl max-w-md mx-auto space-y-4">
            <Download className="w-12 h-12 text-gray-400 mx-auto" />
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">No Downloads Available</h3>
            <p className="text-xs text-gray-500">Purchased projects will automatically appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((project) => {
              const isAvailable = project.hasZipFile !== false && Boolean(project.zipFile || project.hasZipFile);
              const isDownloading = downloadingId === project.projectId;

              return (
                <div
                  key={project.projectId}
                  className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200 dark:border-gray-800 space-y-4"
                >
                  <div className="flex gap-4">
                    {project.thumbnail ? (
                      <img
                        src={project.thumbnail}
                        alt={project.title}
                        className="w-16 h-16 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
                        <FileText className="w-8 h-8" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-sm text-gray-900 dark:text-white truncate">
                        {project.title}
                      </h3>
                      <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase">
                        Version: {project.version} · Purchased: {new Date(project.purchaseDate).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 dark:bg-gray-850 rounded-2xl flex items-center justify-between text-xs">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">License Key</span>
                      <p className="font-mono font-bold text-gray-800 dark:text-gray-200">{project.licenseKey}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        project.licenseStatus === 'Active'
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : 'bg-rose-500/10 text-rose-500'
                      }`}
                    >
                      {project.licenseStatus}
                    </span>
                  </div>

                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Release Notes: </span>
                    {project.releaseNotes}
                  </div>

                  {!isAvailable ? (
                    <div className="p-3 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-2xl text-xs font-semibold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>Source code file is currently unavailable for this project.</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleDownload(project)}
                      disabled={isDownloading || project.licenseStatus !== 'Active'}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-2xl transition-all shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-1.5"
                    >
                      {isDownloading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Downloading...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          <span>Download Source Code (.ZIP)</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : activeTab === 'licenses' ? (
        <div className="overflow-x-auto glass rounded-2xl border border-gray-200 dark:border-gray-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 font-bold uppercase text-gray-500">
                <th className="py-4 px-6">License Key</th>
                <th className="py-4 px-6">Project Name</th>
                <th className="py-4 px-6">Expiry Date</th>
                <th className="py-4 px-6 text-center">Activations</th>
                <th className="py-4 px-6 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 dark:divide-gray-800">
              {licenses.map((lic) => (
                <tr key={lic._id}>
                  <td className="py-4 px-6 font-mono font-bold text-gray-900 dark:text-white">
                    {lic.licenseKey}
                  </td>
                  <td className="py-4 px-6 font-bold">{lic.projectId?.title}</td>
                  <td className="py-4 px-6 text-gray-500">
                    {new Date(lic.expiryDate).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-4 px-6 text-center font-bold">
                    {lic.activationCount} / {lic.maxActivations}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        lic.licenseStatus === 'Active'
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : 'bg-rose-500/10 text-rose-500'
                      }`}
                    >
                      {lic.licenseStatus}
                    </span>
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
                <th className="py-4 px-6">Project Name</th>
                <th className="py-4 px-6">License Key</th>
                <th className="py-4 px-6">IP Address</th>
                <th className="py-4 px-6">Browser/Device Info</th>
                <th className="py-4 px-6">Download Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 dark:divide-gray-800">
              {history.map((log) => (
                <tr key={log._id}>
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
