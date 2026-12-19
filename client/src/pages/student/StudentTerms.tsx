import { FileCheck } from 'lucide-react';

export default function StudentTerms() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <FileCheck className="w-8 h-8 text-blue-500" />
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Terms of Service</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Last updated: August 2026</p>
        </div>
      </div>
      
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6 text-sm text-gray-600 dark:text-gray-450 leading-relaxed">
        <section className="space-y-2">
          <h3 className="font-bold text-gray-900 dark:text-white text-base">1. Intellectual Property & Licenses</h3>
          <p>
            Every project purchased grants the student a single, non-exclusive license for personal learning, academic demonstration, or thesis research. You may not resell, repackage, or distribute source files to public forums or third-party repositories.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-gray-900 dark:text-white text-base">2. Code Modification</h3>
          <p>
            You are encouraged to customize, refactor, and extend the project codebase to meet specific curriculum requirements. However, CodeCraft engineers only support configurations matching the default setup.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-gray-900 dark:text-white text-base">3. Disclaimer of Academic Verification</h3>
          <p>
            While all codebases function correctly locally, CodeCraft does not guarantee specific grades, marks, or outcomes. The student is solely responsible for presenting and explaining the architecture to their university board.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-gray-900 dark:text-white text-base">4. Download Limitations</h3>
          <p>
            Each checkout purchase is configured with a download limit (defaulting to 10 instances) to prevent account sharing and link scraping. Limits can be extended by contacting support with active proof of purchase.
          </p>
        </section>
      </div>
    </div>
  );
}
