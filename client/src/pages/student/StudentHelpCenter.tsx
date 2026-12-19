import React from 'react';
import { 
  HelpCircle, 
  MessageCircle, 
  Ticket, 
  History, 
  Mail, 
  PhoneCall, 
  ExternalLink,
  Clock,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StudentHelpCenter() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-6">
      {/* Header Banner */}
      <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-8 text-white overflow-hidden shadow-xl border border-indigo-500/20">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold border border-indigo-500/30 mb-4">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>24/7 Student Assistance</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">Help Center</h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Get fast answers, connect with live technical support, or track your active help desk tickets.
          </p>
        </div>
      </div>

      {/* Grid of Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* 1. Live Support */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center">
              <MessageCircle className="w-6 h-6" />
            </div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Live Support</h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Online
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Chat directly with our support engineering team for instant technical troubleshooting and guidance.
            </p>
          </div>
          <Link
            to="/student/support"
            className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition-colors shadow-sm"
          >
            <span>Start Live Chat</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 2. Raise Ticket */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 flex items-center justify-center">
              <Ticket className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Raise Ticket</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Submit a detailed inquiry or technical issue ticket. Include attachments or screenshots for faster resolution.
            </p>
          </div>
          <Link
            to="/student/support"
            className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs transition-colors shadow-sm"
          >
            <span>Create New Ticket</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 3. Ticket History */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-500 flex items-center justify-center">
              <History className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Ticket History</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              View past ticket conversations, track current status updates, and review resolution details.
            </p>
          </div>
          <Link
            to="/student/support"
            className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs transition-colors shadow-sm"
          >
            <span>View Ticket History</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4. Email Support */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow space-y-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-500 flex items-center justify-center">
            <Mail className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Email Support</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Send us an official email. Average response time is within 2-4 business hours.
          </p>
          <a
            href="mailto:support@codecraftprojects.com"
            className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-2"
          >
            <span>support@codecraftprojects.com</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* 5. WhatsApp Support */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow space-y-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center">
            <PhoneCall className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">WhatsApp Support</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Quick mobile assistance via WhatsApp for instant purchase queries and project setup status.
          </p>
          <a
            href="https://wa.me/919999999999"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline pt-2"
          >
            <span>Chat on WhatsApp</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </div>
  );
}
