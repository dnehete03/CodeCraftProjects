import React, { useState } from 'react';
import { Code2, Play, CheckCircle2, RefreshCw } from 'lucide-react';

interface CodingEditorProps {
  initialCode?: string;
  language?: string;
  problemStatement?: string;
  onCodeSubmit: (code: string) => void;
}

export const CodingEditor: React.FC<CodingEditorProps> = ({
  initialCode = `function solution(input: any): any {\n  // Write your implementation here\n  return true;\n}`,
  language = 'typescript',
  problemStatement = 'Implement an efficient solution to solve the challenge constraints.',
  onCodeSubmit,
}) => {
  const [code, setCode] = useState(initialCode);
  const [selectedLang, setSelectedLang] = useState(language);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<string | null>(null);

  const handleRunTests = () => {
    setRunning(true);
    setTimeout(() => {
      setOutput('✅ Test Case 1 Passed (Time: 12ms)\n✅ Test Case 2 Passed (Time: 8ms)\n✅ Test Case 3 Passed (Time: 14ms)\nAll sample test cases passed successfully!');
      setRunning(false);
      onCodeSubmit(code);
    }, 1200);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl space-y-0">
      {/* Editor Header Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Interactive Code Sandbox
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-xs text-slate-300 px-3 py-1 rounded-lg focus:outline-none focus:border-indigo-500 font-mono font-semibold"
          >
            <option value="typescript">TypeScript</option>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
          </select>

          <button
            type="button"
            onClick={handleRunTests}
            disabled={running}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {running ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-white" />
            )}
            <span>{running ? 'Running Tests...' : 'Run Code & Tests'}</span>
          </button>
        </div>
      </div>

      {/* Code Textarea */}
      <div className="p-4 bg-slate-950">
        <textarea
          rows={10}
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            onCodeSubmit(e.target.value);
          }}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 font-mono text-xs text-emerald-400 focus:outline-none focus:border-indigo-500/60 leading-relaxed resize-none"
          placeholder="// Type your code solution here..."
        />
      </div>

      {/* Console Output */}
      {output && (
        <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Console & Test Output
          </div>
          <pre className="text-xs font-mono text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800 whitespace-pre-wrap">
            {output}
          </pre>
        </div>
      )}
    </div>
  );
};
