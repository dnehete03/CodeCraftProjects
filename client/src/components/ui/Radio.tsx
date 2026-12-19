import React from 'react';

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  ({ label, className = '', checked, disabled, onChange, id, ...props }, ref) => {
    const inputId = id || (typeof label === 'string' ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <label htmlFor={inputId} className={`inline-flex items-center gap-2.5 cursor-pointer select-none ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
        <div className="relative flex items-center justify-center">
          <input
            ref={ref}
            id={inputId}
            type="radio"
            checked={checked}
            disabled={disabled}
            onChange={onChange}
            className="sr-only peer"
            {...props}
          />
          <div className={`w-5 h-5 rounded-full border transition-all duration-200 flex items-center justify-center ${
            checked
              ? 'border-blue-600 bg-white dark:bg-slate-900'
              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 peer-focus:ring-2 peer-focus:ring-blue-500/40'
          }`}
          >
            {checked && <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />}
          </div>
        </div>
        {label && <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{label}</span>}
      </label>
    );
  }
);

Radio.displayName = 'Radio';
