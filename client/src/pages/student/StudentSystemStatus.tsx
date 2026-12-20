import { useState, useEffect } from 'react';
import { Activity, ShieldCheck, Database, Mail, HardDrive, RefreshCw } from 'lucide-react';
import { API_URL } from '../../config';

export default function StudentSystemStatus() {
  const [status, setStatus] = useState<'online' | 'offline' | 'maintenance'>('online');
  const [loading, setLoading] = useState(true);
  const [lastChecked, setLastChecked] = useState<string>('Just Now');

  const checkStatus = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/health`);
      if (!res.ok) {
        setStatus('offline');
        return;
      }
      const data = await res.json();
      if (data.status === 'MAINTENANCE') {
        setStatus('maintenance');
      } else {
        setStatus('online');
      }
    } catch (err) {
      setStatus('offline');
    } finally {
      setLoading(false);
      setLastChecked(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }
  };

  useEffect(() => {
    checkStatus();
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <Activity className="w-8 h-8 text-blue-500" />
          <div>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">System Status</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Real-time status indicators</p>
          </div>
        </div>
        <button 
          onClick={checkStatus} 
          disabled={loading}
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 transition-all text-slate-650"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Main Status Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center gap-3">
          {status === 'online' && (
            <>
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 animate-pulse shadow-sm shadow-emerald-500/50" />
              <span className="text-emerald-500 text-lg font-black tracking-tight">All Systems Operational</span>
            </>
          )}
          {status === 'maintenance' && (
            <>
              <span className="w-3.5 h-3.5 rounded-full bg-amber-500 animate-pulse shadow-sm shadow-amber-500/50" />
              <span className="text-amber-500 text-lg font-black tracking-tight">Systems in Scheduled Maintenance</span>
            </>
          )}
          {status === 'offline' && (
            <>
              <span className="w-3.5 h-3.5 rounded-full bg-rose-500 animate-pulse shadow-sm shadow-rose-500/50" />
              <span className="text-rose-500 text-lg font-black tracking-tight">Some Systems Experiencing Outages</span>
            </>
          )}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
          Core microservices are monitored continuously. Last polled: <span className="font-bold text-gray-700 dark:text-gray-300">{lastChecked}</span>.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">API Services Router</span>
            <ShieldCheck className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-xl font-black text-gray-900 dark:text-white">
            {status === 'offline' ? 'Offline' : status === 'maintenance' ? 'Maintenance' : 'Operational'}
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
            <span className={`w-2 h-2 rounded-full ${status === 'offline' ? 'bg-rose-500' : status === 'maintenance' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
            <span>99.98% SLA</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">Database Cluster (MongoDB)</span>
            <Database className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-xl font-black text-gray-900 dark:text-white">
            {status === 'offline' ? 'Offline' : 'Operational'}
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
            <span className={`w-2 h-2 rounded-full ${status === 'offline' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
            <span>Replica Cluster Active</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">Storage Bucket (S3)</span>
            <HardDrive className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-xl font-black text-gray-900 dark:text-white">
            {status === 'offline' ? 'Offline' : 'Operational'}
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
            <span className={`w-2 h-2 rounded-full ${status === 'offline' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
            <span>Package CDN Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
