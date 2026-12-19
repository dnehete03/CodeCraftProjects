import React from 'react';
import { LifeBuoy, Server, ShieldCheck, Mail, BookOpen, ExternalLink, HelpCircle, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminSupport() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <LifeBuoy className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white tracking-tight">Admin Support & Operations Hub</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Technical assistance, infrastructure health checks, and platform maintenance resources.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card 1: System Monitoring */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Server className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Server & Database Health</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Inspect live MongoDB connection, Redis cache latency, CPU load, and RAM memory consumption.
            </p>
          </div>
          <Link
            to="/admin/settings/system"
            className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline pt-2"
          >
            Open System Monitoring <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Card 2: Security & Audits */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Security & Audit Logs</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Review administrative change diffs, security audits, login histories, and unauthorized attempt logs.
            </p>
          </div>
          <Link
            to="/admin/settings/audit-logs"
            className="inline-flex items-center gap-2 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline pt-2"
          >
            View Audit Logs <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Card 3: Documentation */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Platform Documentation</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Complete admin guide on project lifecycle, coupon management, refund policies, and Razorpay webhook flows.
            </p>
          </div>
          <Link
            to="/admin/documentation"
            className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-2"
          >
            Read Admin Documentation <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Emergency Contact & Escalation */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-gray-900 dark:text-white text-base flex items-center gap-2">
          <PhoneCall className="w-4 h-4 text-blue-500" /> Operational Support Escalation
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          For mission-critical production bugs, database connection failures, or payment gateway outages, contact the engineering team:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
          <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl flex items-center gap-3">
            <Mail className="w-4 h-4 text-gray-400" />
            <span>Engineering Email: <strong>devops@codecraftprojects.com</strong></span>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl flex items-center gap-3">
            <HelpCircle className="w-4 h-4 text-gray-400" />
            <span>Support Desk: <strong>support@codecraftprojects.com</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}
