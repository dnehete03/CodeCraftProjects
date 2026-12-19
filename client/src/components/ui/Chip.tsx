import React from 'react';
import { X } from 'lucide-react';

export interface ChipProps {
  label: string;
  onRemove?: () => void;
  onClick?: () => void;
  icon?: React.ReactNode;
  active?: boolean;
  className?: string;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  onRemove,
  onClick,
  icon,
  active = false,
  className = '',
}) => {
  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium transition-all duration-200 select-none ${
        onClick ? 'cursor-pointer' : ''
      } ${
        active
          ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80'
      } ${className}`}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span>{label}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="inline-flex items-center justify-center p-0.5 rounded-full hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
};
