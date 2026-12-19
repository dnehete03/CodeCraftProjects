import React, { useState } from 'react';
import { Sparkles, RefreshCw, Check, Copy } from 'lucide-react';

interface AiGeneratorFieldProps {
  label: string;
  onGenerate: () => Promise<any>;
  onApply: (generatedValue: any) => void;
  children?: React.ReactNode;
}

export const AiGeneratorField: React.FC<AiGeneratorFieldProps> = ({
  label,
  onGenerate,
  onApply,
  children,
}) => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const val = await onGenerate();
      if (val) {
        onApply(val);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 2000);
      }
    } catch (e: any) {
      alert(e.message || 'AI Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
          {label}
        </label>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 hover:text-indigo-300 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? (
            <RefreshCw className="w-3 h-3 animate-spin text-indigo-400" />
          ) : success ? (
            <Check className="w-3 h-3 text-emerald-400" />
          ) : (
            <Sparkles className="w-3 h-3 text-indigo-400" />
          )}
          <span>{loading ? 'Generating...' : success ? 'Applied!' : 'Generate with AI'}</span>
        </button>
      </div>
      {children}
    </div>
  );
};
//prompte 5 pasun bki 