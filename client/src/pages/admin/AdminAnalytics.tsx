import { useEffect, useState, useCallback } from 'react';
import { 
  RefreshCw, 
  TrendingUp, 
  Users, 
  Layers, 
  ShoppingCart, 
  AlertTriangle, 
  HelpCircle, 
  Download, 
  Mail, 
  Brain, 
  Lightbulb, 
  Calendar,
  CheckCircle,
  FileText
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart, Pie, Cell, LineChart, Line, RadialBarChart, RadialBar
} from 'recharts';
import { AdminAnalyticsAPI } from '../../api/adminAnalytics.api';
import type { DashboardData } from '../../api/adminAnalytics.api';

const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe'];

export default function AdminAnalytics() {
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DashboardData | null>(null);

  // Exporter fields
  const [reportType, setReportType] = useState<'sales' | 'orders' | 'students'>('sales');
  const [format, setFormat] = useState<'csv' | 'excel' | 'pdf'>('csv');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [exporting, setExporting] = useState<boolean>(false);

  // Email report fields
  const [emailType, setEmailType] = useState<string>('monthly');
  const [adminEmail, setAdminEmail] = useState<string>('admin@codecraft.com');
  const [emailing, setEmailing] = useState<boolean>(false);

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const res = await AdminAnalyticsAPI.getDashboard();
      if (res.success) {
        setData(res.data);
        if (isRefresh) {
          toast.success('Analytics refreshed with live MongoDB data!');
        }
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to load analytics data';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Export action
  const handleExport = async () => {
    try {
      setExporting(true);
      await AdminAnalyticsAPI.exportData(reportType, format, fromDate || undefined, toDate || undefined);
      toast.success(`${reportType.toUpperCase()} report successfully exported!`);
    } catch (err: any) {
      toast.error(err.message || 'Export failed.');
    } finally {
      setExporting(false);
    }
  };

  // Email action
  const handleEmailReport = async () => {
    try {
      setEmailing(true);
      const res = await AdminAnalyticsAPI.emailReport(emailType, adminEmail);
      if (res.success) {
        toast.success(res.message);
      }
    } catch (err: any) {
      toast.error(err.message || 'Email dispatch failed.');
    } finally {
      setEmailing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8 pb-12 animate-pulse">
        <div className="h-16 bg-gray-200 dark:bg-gray-800 rounded-2xl w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 16 }).map((_, idx) => (
            <div key={idx} className="h-28 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
          <div className="h-80 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  const o = data?.overview;
  const f = data?.forecast;
  const p = data?.prediction;
  const retention = data?.retention;
  const funnel = data?.funnel;
  const anomalies = data?.anomalies || [];
  const insights = data?.insights || [];
  const recommendations = data?.recommendations || [];
  const alerts = data?.alerts || [];

  return (
    <div className="space-y-8 pb-12">
      {/* Executive Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-serif font-black text-gray-900 dark:text-white tracking-tight">
                AI Analytics & Business Intelligence
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                Live MongoDB machine learning predictions, forecasts, and anomaly detection.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => fetchDashboard(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900 text-xs font-bold shadow-md hover:opacity-90 transition-all duration-200"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Live Insights</span>
        </button>
      </div>

      {/* 1. Glassmorphic AI Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Revenue */}
        <div className="relative overflow-hidden p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Revenue</span>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-black text-gray-950 dark:text-white mt-2">
              ₹{o?.totalRevenue?.toLocaleString()}
            </h2>
          </div>
          <span className="text-xs text-emerald-500 font-medium mt-3 flex items-center gap-1">
            <span>+{o?.growthRate}% MoM Growth</span>
          </span>
        </div>

        {/* Today's Revenue */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Today's Revenue</span>
              <Calendar className="w-4 h-4 text-blue-500" />
            </div>
            <h2 className="text-2xl font-black text-gray-950 dark:text-white mt-2">
              ₹{o?.todaysRevenue?.toLocaleString()}
            </h2>
          </div>
          <span className="text-xs text-gray-500 mt-3 font-medium">Real-time daily aggregate</span>
        </div>

        {/* Monthly Revenue */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Monthly Revenue</span>
              <TrendingUp className="w-4 h-4 text-indigo-500" />
            </div>
            <h2 className="text-2xl font-black text-gray-950 dark:text-white mt-2">
              ₹{o?.monthlyRevenue?.toLocaleString()}
            </h2>
          </div>
          <span className="text-xs text-indigo-500 mt-3 font-medium">Active billing month</span>
        </div>

        {/* Yearly Revenue */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Yearly Revenue</span>
              <TrendingUp className="w-4 h-4 text-purple-500" />
            </div>
            <h2 className="text-2xl font-black text-gray-950 dark:text-white mt-2">
              ₹{o?.yearlyRevenue?.toLocaleString()}
            </h2>
          </div>
          <span className="text-xs text-gray-500 mt-3 font-medium">Current calendar year</span>
        </div>

        {/* Student metrics */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Students</span>
              <Users className="w-4 h-4 text-sky-500" />
            </div>
            <h2 className="text-2xl font-black text-gray-950 dark:text-white mt-2">
              {o?.totalStudents}
            </h2>
          </div>
          <span className="text-xs text-sky-500 mt-3 font-medium">{o?.activeStudents} active accounts</span>
        </div>

        {/* Projects metrics */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Marketplace Projects</span>
              <Layers className="w-4 h-4 text-amber-500" />
            </div>
            <h2 className="text-2xl font-black text-gray-950 dark:text-white mt-2">
              {o?.totalProjects}
            </h2>
          </div>
          <span className="text-xs text-gray-500 mt-3 font-medium">
            {o?.publishedProjects} Published | {o?.draftProjects} Drafts
          </span>
        </div>

        {/* Order Conversion */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Conversion Rate</span>
              <ShoppingCart className="w-4 h-4 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-black text-gray-950 dark:text-white mt-2">
              {o?.conversionRate}%
            </h2>
          </div>
          <span className="text-xs text-emerald-500 mt-3 font-medium">Registered student checkouts</span>
        </div>

        {/* CLV */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center text-gray-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Customer Lifetime Value</span>
              <TrendingUp className="w-4 h-4 text-indigo-500" />
            </div>
            <h2 className="text-2xl font-black text-gray-950 dark:text-white mt-2">
              ₹{o?.customerLifetimeValue?.toLocaleString()}
            </h2>
          </div>
          <span className="text-xs text-gray-500 mt-3 font-medium">
            AOV: ₹{o?.averageOrderValue} | Freq: {retention?.purchase_frequency || 1.2}
          </span>
        </div>
      </div>

      {/* 2. Anomaly Alerts & AI Alerts Panel */}
      {(anomalies.length > 0 || alerts.length > 0) && (
        <div className="p-6 rounded-2xl bg-rose-500/5 border border-rose-500/20 backdrop-blur-md">
          <h3 className="text-sm font-black text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5" />
            <span>AI Anomaly & Fraud Warnings</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {anomalies.map((anom: any, idx: number) => (
              <div key={idx} className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-700 dark:text-rose-300 font-semibold flex flex-col gap-1">
                <span className="uppercase text-[10px] tracking-wider text-rose-500">{anom.metric} anomaly ({anom.type})</span>
                <span>{anom.description}</span>
              </div>
            ))}
            {alerts.filter((a: any) => a.severity === 'high').map((alert: any, idx: number) => (
              <div key={idx} className="p-3.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-xs text-orange-700 dark:text-orange-300 font-semibold flex flex-col gap-1">
                <span className="uppercase text-[10px] tracking-wider text-orange-500">{alert.type}</span>
                <span>{alert.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. AI Predictions & Sales Forecasting Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Prediction Cards */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2 mb-6">
              <Brain className="w-5 h-5 text-indigo-500" />
              <span>Revenue Predictions</span>
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-900">
                <span className="text-xs text-gray-500 font-bold">Next Day Revenue</span>
                <span className="text-sm font-black text-gray-900 dark:text-white">₹{p?.next_day?.toLocaleString() || '---'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-900">
                <span className="text-xs text-gray-500 font-bold">Next Week Revenue</span>
                <span className="text-sm font-black text-gray-900 dark:text-white">₹{p?.next_week?.toLocaleString() || '---'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-900">
                <span className="text-xs text-gray-500 font-bold">Next Month Revenue</span>
                <span className="text-sm font-black text-gray-900 dark:text-white">₹{p?.next_month?.toLocaleString() || '---'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-900">
                <span className="text-xs text-gray-500 font-bold">Next Quarter Revenue</span>
                <span className="text-sm font-black text-gray-900 dark:text-white">₹{p?.next_quarter?.toLocaleString() || '---'}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs text-gray-500 font-bold">Next Year Revenue</span>
                <span className="text-sm font-black text-gray-900 dark:text-white">₹{p?.next_year?.toLocaleString() || '---'}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-[10px] text-gray-500 dark:text-gray-400 font-medium">
            Generated using linear trend extrapolation models computed on daily MongoDB sales history.
          </div>
        </div>

        {/* Forecasting Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-500" />
              <span>12-Month Sales Forecast</span>
            </h3>
            {f?.growth_trend !== undefined && (
              <span className={`text-xs font-black px-2.5 py-1 rounded-full ${f.growth_trend >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {f.growth_trend >= 0 ? '+' : ''}{f.growth_trend}% growth trend
              </span>
            )}
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={f?.monthly_forecast || []} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1}/>
                <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#forecastGrad)" name="Revenue" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. Category & Technology Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Funnel Analytics */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm">
          <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2 mb-6">
            <ShoppingCart className="w-5 h-5 text-emerald-500" />
            <span>Conversion Funnel Analytics</span>
          </h3>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnel?.stages || []} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis type="number" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <YAxis dataKey="stage" type="category" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }} />
                <Bar dataKey="value" fill="#10b981" radius={[0, 8, 8, 0]} name="Actions">
                  {funnel?.stages?.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Technology sales */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2 mb-6">
              <Layers className="w-5 h-5 text-blue-500" />
              <span>Technology Popularity & Demand</span>
            </h3>

            <div className="space-y-4">
              {(data?.technologySales || []).slice(0, 5).map((tech: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center py-2.5 border-b border-gray-100 dark:border-gray-900 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-gray-900 dark:text-white">{idx+1}. {tech.technologyName}</span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500">
                      {tech.growth} Demand
                    </span>
                  </div>
                  <span className="text-xs text-gray-500 font-bold">
                    {tech.totalSales} sales | {tech.totalViews} views
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl text-[10px] text-gray-500 font-semibold mt-4">
            Aggregated in real-time from active project marketplace tags and student order histories.
          </div>
        </div>
      </div>

      {/* 5. AI Insights & Recommendations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Insights */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm">
          <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2 mb-6">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <span>AI Generated Business Insights</span>
          </h3>

          <div className="space-y-4">
            {insights.map((insight: any, idx: number) => (
              <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/30 border border-gray-100 dark:border-gray-900">
                <span className={`w-2.5 h-2.5 rounded-full mt-1.5 ${insight.impact === 'positive' ? 'bg-emerald-500' : insight.impact === 'negative' ? 'bg-rose-500' : 'bg-gray-400'}`} />
                <div>
                  <span className="text-[10px] uppercase font-black text-indigo-500 tracking-wider block">{insight.category}</span>
                  <p className="text-xs text-gray-700 dark:text-gray-300 font-semibold mt-1">{insight.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm">
          <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-indigo-500" />
            <span>Suggested Business Actions</span>
          </h3>

          <div className="space-y-4">
            {recommendations.map((rec: any, idx: number) => (
              <div 
                key={idx} 
                onClick={() => {
                  toast.success(`Action Simulated: Suggested operation '${rec.actionType}' queued for dispatch.`);
                }}
                className="group cursor-pointer p-4 rounded-xl border border-gray-100 dark:border-gray-900 bg-gray-50/50 dark:bg-gray-900/10 hover:border-indigo-500/30 transition-all duration-200"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] uppercase font-black text-indigo-500 tracking-wider">{rec.actionType}</span>
                  <span className="text-[10px] font-bold text-gray-400">Impact Score: {rec.impactScore}</span>
                </div>
                <p className="text-xs text-gray-700 dark:text-gray-300 font-semibold group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {rec.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 6. Reports Exporter & automated emailing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Report Exporter */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm">
          <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2 mb-6">
            <Download className="w-5 h-5 text-indigo-500" />
            <span>Generate & Export Reports</span>
          </h3>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Report Target</label>
                <select 
                  value={reportType} 
                  onChange={(e) => setReportType(e.target.value as any)}
                  className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent text-xs font-bold text-gray-700 dark:text-gray-300"
                >
                  <option value="sales">Sales & Revenue</option>
                  <option value="orders">Orders History</option>
                  <option value="students">Students Cohort</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">File Format</label>
                <select 
                  value={format} 
                  onChange={(e) => setFormat(e.target.value as any)}
                  className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent text-xs font-bold text-gray-700 dark:text-gray-300"
                >
                  <option value="csv">CSV (Spreadsheet)</option>
                  <option value="excel">Excel (.xls)</option>
                  <option value="pdf">PDF Summary</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Interval</label>
                <div className="flex gap-2">
                  <input 
                    type="date" 
                    value={fromDate} 
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-1/2 p-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent text-[10px] text-gray-700 dark:text-gray-300"
                  />
                  <input 
                    type="date" 
                    value={toDate} 
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-1/2 p-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent text-[10px] text-gray-700 dark:text-gray-300"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleExport}
              disabled={exporting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors shadow-md disabled:opacity-50"
            >
              <FileText className="w-4 h-4" />
              <span>{exporting ? 'Generating Report...' : 'Compile & Download'}</span>
            </button>
          </div>
        </div>

        {/* Automated Emailer */}
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-gray-200/50 dark:border-gray-800/50 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2 mb-6">
              <Mail className="w-5 h-5 text-sky-500" />
              <span>Email Executive Summary to Admin</span>
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Email Interval</label>
                  <select 
                    value={emailType} 
                    onChange={(e) => setEmailType(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent text-xs font-bold text-gray-700 dark:text-gray-300"
                  >
                    <option value="daily">Daily Report Summary</option>
                    <option value="weekly">Weekly Report Summary</option>
                    <option value="monthly">Monthly Report Summary</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Recipient Address</label>
                  <input 
                    type="email" 
                    value={adminEmail} 
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@codecraft.com"
                    className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-transparent text-xs font-bold text-gray-700 dark:text-gray-300"
                  />
                </div>
              </div>

              <button
                onClick={handleEmailReport}
                disabled={emailing}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900 text-xs font-bold hover:opacity-90 transition-all shadow-md disabled:opacity-50"
              >
                <Mail className="w-4 h-4" />
                <span>{emailing ? 'Sending Report Summary...' : 'Dispatch Email Report'}</span>
              </button>
            </div>
          </div>

          <div className="text-[10px] text-gray-400 font-medium mt-4">
            Automated notifications dispatch compiled revenue summaries and risk logs cleanly.
          </div>
        </div>
      </div>
    </div>
  );
}
