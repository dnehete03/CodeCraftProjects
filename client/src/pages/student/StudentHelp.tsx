import React from 'react';
import { HelpCircle } from 'lucide-react';

export default function StudentHelp() {
  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <HelpCircle className="w-8 h-8 text-indigo-500" />
        <h1 className="text-2xl font-bold">Help Center</h1>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <p className="text-slate-600 dark:text-slate-400">Help Center content will be available here.</p>
      </div>
    </div>
  );
}
