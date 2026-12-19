import React from 'react';
import { Check } from 'lucide-react';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
  error?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, className = '', checked, disabled, onChange, id, ...props }, ref) => {
    const inputId = id || (typeof label === 'string' ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="flex flex-col gap-1">
        <label htmlFor={inputId} className={`inline-flex items-center gap-2.5 cursor-pointer select-none ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
          <div className="relative flex items-center justify-center">
            <input
              ref={ref}
              id={inputId}
              type="checkbox"
              checked={checked}
              disabled={disabled}
              onChange={onChange}
              className="sr-only peer"
              {...props}
            />
            <div className={`w-5 h-5 rounded-md border transition-all duration-200 flex items-center justify-center ${
              checked
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 peer-focus:ring-2 peer-focus:ring-blue-500/40'
            }`}
            >
              {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
          </div>
          {label && <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{label}</span>}
        </label>
        {error && <p className="text-xs text-rose-500 font-medium pl-7">{error}</p>}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';
