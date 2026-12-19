import React from 'react';
import { FileCheck, Shield, Award, AlertCircle } from 'lucide-react';

export default function AdminTerms() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
          <FileCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Terms of Service & Licensing</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Marketplace rules, software licensing provisions, and student usage agreements.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-6 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-indigo-500" /> 1. Project License Grant
          </h2>
          <p>
            Upon successful purchase, students receive a non-exclusive, non-transferable commercial developer license to use the codebase for academic projects, research, and personal portfolio builds. Re-distributing raw source code archives or selling them on third-party marketplace portals is strictly prohibited.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-500" /> 2. Refund & Warranty Provisions
          </h2>
          <p>
            Refund requests are subject to the CodeCraft refund terms: if the codebase possesses non-resolvable technical defects within the 7-day warranty window and technical support cannot fix the environment, a full refund is issued through Razorpay.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-500" /> 3. Administrator Code of Conduct
          </h2>
          <p>
            Administrators agree to maintain confidentiality of all customer transaction data, handle dispute resolution in good faith, and adhere to security policies for API secrets and database backups.
          </p>
        </section>
      </div>
    </div>
  );
}
