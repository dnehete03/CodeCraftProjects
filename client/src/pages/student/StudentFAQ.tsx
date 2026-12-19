import { HelpCircle, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StudentFAQ() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <HelpCircle className="w-8 h-8 text-blue-500 animate-pulse" />
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Frequently Asked Questions</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Common solutions and platform questions</p>
        </div>
      </div>
      
      <div className="space-y-4">
        <details className="group p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <summary className="font-bold text-sm text-gray-900 dark:text-white cursor-pointer flex justify-between items-center list-none select-none">
            <span>What do I get in a project package?</span>
            <span className="text-slate-400 group-open:rotate-180 transition-transform duration-300">&darr;</span>
          </summary>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-3 leading-relaxed">
            Each project contains the full codebase (frontend, backend, database migrations), system architecture diagrams, environment configurations, and an installation manual.
          </p>
        </details>

        <details className="group p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <summary className="font-bold text-sm text-gray-900 dark:text-white cursor-pointer flex justify-between items-center list-none select-none">
            <span>Can I integrate Razorpay or Stripe keys to receive money?</span>
            <span className="text-slate-400 group-open:rotate-180 transition-transform duration-300">&darr;</span>
          </summary>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-3 leading-relaxed">
            Yes! Our full-stack projects use environment variables (`.env`) for api keys. You can swap placeholders with your own Stripe/Razorpay keys and test locally.
          </p>
        </details>

        <details className="group p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <summary className="font-bold text-sm text-gray-900 dark:text-white cursor-pointer flex justify-between items-center list-none select-none">
            <span>Is setup assistance included with my purchase?</span>
            <span className="text-slate-400 group-open:rotate-180 transition-transform duration-300">&darr;</span>
          </summary>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-3 leading-relaxed">
            We provide full documentation and guides. If you require hands-on remote setup (via Zoom/AnyDesk), you can request a dedicated support engineer under the <Link to="/student/support" className="text-blue-500 font-bold hover:underline">Support Portal</Link> for a minor configuration service fee.
          </p>
        </details>

        <details className="group p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <summary className="font-bold text-sm text-gray-900 dark:text-white cursor-pointer flex justify-between items-center list-none select-none">
            <span>What happens if the code doesn't start or has bugs?</span>
            <span className="text-slate-400 group-open:rotate-180 transition-transform duration-300">&darr;</span>
          </summary>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-3 leading-relaxed">
            If you follow the setup guide and encounter errors, open a support ticket immediately. Our core developers will debug it for you. If it cannot be resolved, you are covered by our 7-day refund guarantee.
          </p>
        </details>
      </div>

      <div className="p-5 rounded-2xl bg-blue-50 dark:bg-slate-900/50 border border-blue-100 dark:border-slate-800 flex items-center justify-between text-xs">
        <div>
          <h4 className="font-bold text-blue-900 dark:text-blue-400 mb-1">Still have unanswered questions?</h4>
          <p className="text-slate-500">Reach out to our customer satisfaction engineers directly.</p>
        </div>
        <Link 
          to="/student/support" 
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow-md shadow-blue-500/20"
        >
          <span>Support Desk</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
