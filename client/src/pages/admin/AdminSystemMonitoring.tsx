import { useEffect, useState } from 'react';
import { Server, Database, Cpu, HardDrive, RefreshCw, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import authApi from '../../api/auth.api';

interface SystemStatus {
  status: string;
  timestamp: string;
  uptimeSeconds: number;
  uptimeFormatted: string;
  nodeVersion: string;
  platform: string;
  cpu: {
    model: string;
    cores: number;
    loadAverage: number[];
  };
  memory: {
    totalMB: number;
    freeMB: number;
    usedMB: number;
    usagePercent: number;
    heapUsedMB: number;
  };
  database: {
    mongoStatus: string;
    dbName: string;
    host: string;
  };
  redis: {
    status: string;
  };
}

export default function AdminSystemMonitoring() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    fetchSystemStatus();
    let interval: any;
    if (autoRefresh) {
      interval = setInterval(fetchSystemStatus, 5000);
    }
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const fetchSystemStatus = async () => {
    try {
      const res = await authApi.get('/system/status').then((r) => r.data);
      if (res.success) {
        setStatus(res.data);
      }
    } catch (err: any) {
      toast.error('Failed to load system metrics');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
            <Server className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-black text-gray-900 dark:text-white tracking-tight">
              Production System Monitoring
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Real-time Server Health, CPU Load, RAM Memory, Database & Redis Cache Status
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              autoRefresh
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                : 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500'
            }`}
          >
            {autoRefresh ? '● Auto Refresh (5s)' : 'Paused'}
          </button>
          <button
            onClick={() => fetchSystemStatus()}
            className="p-2 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading || !status ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 dark:bg-gray-850 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Status Badge */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200 dark:border-gray-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-500 font-bold uppercase">
              <span>Overall Health</span>
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>
            <p className="text-2xl font-black text-emerald-500">{status.status}</p>
            <p className="text-[10px] text-gray-400 font-mono">Engine: {status.nodeVersion}</p>
          </div>

          {/* Uptime */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200 dark:border-gray-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-500 font-bold uppercase">
              <span>Server Uptime</span>
              <Clock className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{status.uptimeFormatted}</p>
            <p className="text-[10px] text-gray-400 font-mono">{status.platform}</p>
          </div>

          {/* Memory Usage */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200 dark:border-gray-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-500 font-bold uppercase">
              <span>RAM Memory</span>
              <HardDrive className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{status.memory.usagePercent}%</p>
            <p className="text-[10px] text-gray-400 font-mono">
              Used: {status.memory.usedMB} MB / {status.memory.totalMB} MB (Heap: {status.memory.heapUsedMB} MB)
            </p>
          </div>

          {/* CPU Cores */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200 dark:border-gray-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-500 font-bold uppercase">
              <span>CPU Cores</span>
              <Cpu className="w-5 h-5 text-purple-500" />
            </div>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{status.cpu.cores} Cores</p>
            <p className="text-[10px] text-gray-400 font-mono truncate">{status.cpu.model}</p>
          </div>

          {/* Database & Redis Services Detailed Panel */}
          <div className="md:col-span-2 bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200 dark:border-gray-800 space-y-4">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-800 pb-3 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-500" /> Database & Storage Infrastructure
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase">MongoDB Atlas Status</span>
                <p className="font-bold text-emerald-500">{status.database.mongoStatus}</p>
                <p className="text-[10px] text-gray-500 font-mono">DB: {status.database.dbName}</p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase">Redis Cache Engine</span>
                <p className="font-bold text-blue-500">{status.redis.status}</p>
                <p className="text-[10px] text-gray-500 font-mono">Response Cache Active</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
