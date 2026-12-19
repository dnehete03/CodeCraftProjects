import React, { useRef, useEffect } from 'react';

interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: boolean;
  length?: number;
}

export default function OTPInput({
  value = '',
  onChange,
  disabled = false,
  error = false,
  length = 6,
}: OTPInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Split value into an array of 6 characters
  const digits = Array.from({ length }, (_, i) => value[i] || '');

  // Auto-focus first input on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputRefs.current[0]) {
        inputRefs.current[0].focus();
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const focusInput = (index: number) => {
    const targetIdx = Math.max(0, Math.min(length - 1, index));
    if (inputRefs.current[targetIdx]) {
      inputRefs.current[targetIdx]?.focus();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const val = e.target.value;
    // Extract only digits
    const cleanVal = val.replace(/\D/g, '');

    if (!cleanVal) {
      // Cleared current digit
      const newDigits = [...digits];
      newDigits[index] = '';
      onChange(newDigits.join(''));
      return;
    }

    if (cleanVal.length === 1) {
      // Single digit entered
      const newDigits = [...digits];
      newDigits[index] = cleanVal;
      const nextOtp = newDigits.join('');
      onChange(nextOtp);

      // Auto move to next input
      if (index < length - 1) {
        focusInput(index + 1);
      }
    } else if (cleanVal.length > 1) {
      // Multiple digits entered (e.g. autofill or fast type)
      const pastedDigits = cleanVal.slice(0, length).split('');
      const newDigits = [...digits];
      pastedDigits.forEach((char, i) => {
        if (index + i < length) {
          newDigits[index + i] = char;
        }
      });
      const nextOtp = newDigits.join('');
      onChange(nextOtp);
      const nextFocusIdx = Math.min(length - 1, index + pastedDigits.length);
      focusInput(nextFocusIdx);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        // Current box is empty, move back and clear previous digit
        e.preventDefault();
        const newDigits = [...digits];
        newDigits[index - 1] = '';
        onChange(newDigits.join(''));
        focusInput(index - 1);
      } else if (digits[index]) {
        // Clear current digit
        const newDigits = [...digits];
        newDigits[index] = '';
        onChange(newDigits.join(''));
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      focusInput(index - 1);
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      focusInput(index + 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    const cleanDigits = pastedData.replace(/\D/g, '').slice(0, length);
    if (!cleanDigits) return;

    const newDigits = Array.from({ length }, (_, i) => cleanDigits[i] || '');
    const nextOtp = newDigits.join('');
    onChange(nextOtp);

    const focusIdx = Math.min(length - 1, cleanDigits.length - 1);
    focusInput(focusIdx);
  };

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3 py-2 my-2">
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            inputRefs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={digits[i]}
          disabled={disabled}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={`w-[42px] h-[42px] sm:w-[46px] sm:h-[46px] md:w-[50px] md:h-[50px] rounded-xl text-center font-bold text-xl md:text-2xl transition-all shadow-sm outline-none bg-white dark:bg-slate-900 text-gray-900 dark:text-white border ${
            error
              ? 'border-rose-500 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
              : 'border-slate-300 dark:border-slate-700 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-600/20'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-text'}`}
        />
      ))}
    </div>
  );
}
