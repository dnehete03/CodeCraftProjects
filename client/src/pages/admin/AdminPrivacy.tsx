import React from 'react';
import { Shield, Lock, Eye, FileText, CheckCircle2 } from 'lucide-react';

export default function AdminPrivacy() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Platform Privacy Policy</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Data protection guidelines, student record privacy, and compliance standards.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-6 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-500" /> 1. Data Collection & Security
          </h2>
          <p>
            CodeCraftProjects stores student profile information (name, email, institution), purchase records, invoice metadata, and secure license tokens. All passwords are encrypted with bcrypt hashes and sensitive payment credentials are processed directly through PCI-DSS compliant Razorpay servers without storing raw card numbers on CodeCraft database servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Eye className="w-4 h-4 text-blue-500" /> 2. Administrative Data Access
          </h2>
          <p>
            Administrators and staff members access student information strictly for order fulfillment, refund verification, technical support, and fraud prevention. All admin data accesses are recorded in immutable audit logs.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 3. Student Rights & Data Removal
          </h2>
          <p>
            Students maintain the right to download their purchase history, update profile details, or request account deactivation. Deleted accounts revoke associated download keys and anonymize non-tax transaction references.
          </p>
        </section>
      </div>
    </div>
  );
}
