import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

export const PageLoadingFallback: React.FC = () => {
  return (
    <div className="w-full min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
      <div className="relative flex items-center justify-center mb-4">
        <div className="w-12 h-12 rounded-full border-4 border-blue-200 dark:border-blue-900/60 animate-ping absolute" />
        <Loader2 className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin relative z-10" />
      </div>
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 animate-pulse">Loading CodeCraft Workspace...</p>
    </div>
  );
};

export const SuspenseWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <Suspense fallback={<PageLoadingFallback />}>{children}</Suspense>;
};
