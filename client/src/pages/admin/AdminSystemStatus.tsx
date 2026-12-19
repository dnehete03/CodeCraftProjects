import React from 'react';
import { Activity } from 'lucide-react';

export default function AdminSystemStatus() {
  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Activity className="w-8 h-8 text-emerald-500" />
        <h1 className="text-2xl font-bold">System Status</h1>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-500 font-semibold tracking-wide">All Systems Operational</span>
        </div>
        <p className="text-gray-600 dark:text-gray-400">Detailed system status content will be available here.</p>
      </div>
    </div>
  );
}
