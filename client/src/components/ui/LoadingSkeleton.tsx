import React from 'react';

export interface LoadingSkeletonProps {
  variant?: 'card' | 'table' | 'dashboard' | 'detail' | 'image' | 'text';
  count?: number;
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  variant = 'card',
  count = 1,
  className = '',
}) => {
  const items = Array.from({ length: count });

  if (variant === 'text') {
    return (
      <div className={`space-y-2 animate-pulse ${className}`}>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4" />
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/2" />
      </div>
    );
  }

  if (variant === 'image') {
    return (
      <div className={`w-full aspect-video bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse ${className}`} />
    );
  }

  if (variant === 'table') {
    return (
      <div className={`w-full rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4 animate-pulse ${className}`}>
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl w-full" />
        {items.map((_, i) => (
          <div key={i} className="flex gap-4">
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/4" />
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3" />
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/6 ml-auto" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'dashboard') {
    return (
      <div className={`space-y-6 animate-pulse ${className}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          ))}
        </div>
        <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className={`space-y-6 animate-pulse ${className}`}>
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl w-full" />
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl w-2/3" />
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-full" />
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-4/5" />
      </div>
    );
  }

  // Card variant (default)
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}>
      {items.map((_, i) => (
        <div key={i} className="rounded-3xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 bg-white dark:bg-slate-900 animate-pulse">
          <div className="h-44 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg w-3/4" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/2" />
          <div className="flex justify-between items-center pt-2">
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3" />
            <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
};
