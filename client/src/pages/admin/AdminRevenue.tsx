import React, { useEffect, useState } from 'react';
import { 
  TrendingUp, 
  Loader2, 
  BarChart4,
  Target
} from 'lucide-react';
import { AdminAnalyticsAPI } from '../../api/adminAnalytics.api';
import type { RevenueData, BestProjectItem, CategorySalesItem } from '../../api/adminAnalytics.api';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const AdminRevenue: React.FC = () => {
  const [revenueData, setRevenueData] = useState<RevenueData | null>(null);
  const [bestProjects, setBestProjects] = useState<BestProjectItem[]>([]);
  const [categorySales, setCategorySales] = useState<CategorySalesItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRevenueData = async () => {
    setLoading(true);
    try {
      const [revRes, bestRes, catRes] = await Promise.all([
        AdminAnalyticsAPI.getRevenue(),
        AdminAnalyticsAPI.getBestProjects(),
        AdminAnalyticsAPI.getCategorySales()
      ]);

      if (revRes.success) setRevenueData(revRes.data);
      if (bestRes.success) setBestProjects(bestRes.data);
      if (catRes.success) setCategorySales(catRes.data);
    } catch (err: any) {
      toast.error('Failed to load revenue analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRevenueData();
  }, []);

  if (loading || !revenueData) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-2">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm text-gray-500 font-medium">Loading Revenue Analytics...</p>
      </div>
    );
  }

  // Real MongoDB computed revenue values
  const todayRevenue = revenueData.dailyRevenue || 0;
  const yesterdayRevenue = revenueData.yesterdayRevenue || 0;
  const weeklyRevenue = revenueData.weeklyRevenue || 0;
  const monthlyRevenue = revenueData.monthlyRevenue || 0;
  const yearlyRevenue = revenueData.yearlyRevenue || 0;
  const lifetimeRevenue = revenueData.totalRevenue || 0;
  const dailyGrowth = revenueData.dailyGrowth ?? 0;

  // Prepare Pie Chart data
  const pieData = categorySales.map((c) => ({
    name: c.categoryName,
    value: c.revenue
  }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex items-center gap-3">
        <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
          <TrendingUp className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white tracking-tight">Revenue Control Analytics</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Live stats, trends, best-selling projects, and categorical revenue breakdown.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Today */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-150 dark:border-gray-700 shadow-sm">
          <span className="text-xs text-gray-500 font-medium block">Today's Revenue</span>
          <span className="text-xl font-bold text-gray-900 dark:text-white mt-1 block">₹{todayRevenue.toLocaleString('en-IN')}</span>
          <span className={`text-[10px] flex items-center gap-0.5 mt-1 ${dailyGrowth >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
            <TrendingUp className="w-3 h-3" /> {dailyGrowth >= 0 ? `+${dailyGrowth}%` : `${dailyGrowth}%`} vs Yesterday
          </span>
        </div>

        {/* Yesterday */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-150 dark:border-gray-700 shadow-sm">
          <span className="text-xs text-gray-500 font-medium block">Yesterday</span>
          <span className="text-xl font-bold text-gray-900 dark:text-white mt-1 block">₹{yesterdayRevenue.toLocaleString('en-IN')}</span>
          <span className="text-[10px] text-gray-400 mt-1 block">Actual recorded</span>
        </div>

        {/* Weekly */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-150 dark:border-gray-700 shadow-sm">
          <span className="text-xs text-gray-500 font-medium block">Weekly Revenue</span>
          <span className="text-xl font-bold text-gray-900 dark:text-white mt-1 block">₹{weeklyRevenue.toLocaleString('en-IN')}</span>
          <span className="text-[10px] text-emerald-600 flex items-center gap-0.5 mt-1">
            <TrendingUp className="w-3 h-3" /> Current week
          </span>
        </div>

        {/* Monthly */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-150 dark:border-gray-700 shadow-sm">
          <span className="text-xs text-gray-500 font-medium block">Monthly Revenue</span>
          <span className="text-xl font-bold text-gray-900 dark:text-white mt-1 block">₹{monthlyRevenue.toLocaleString('en-IN')}</span>
          <span className="text-[10px] text-emerald-600 flex items-center gap-0.5 mt-1">
            <TrendingUp className="w-3 h-3" /> Current month
          </span>
        </div>

        {/* Yearly */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-150 dark:border-gray-700 shadow-sm">
          <span className="text-xs text-gray-500 font-medium block">Yearly Revenue</span>
          <span className="text-xl font-bold text-gray-900 dark:text-white mt-1 block">₹{yearlyRevenue.toLocaleString('en-IN')}</span>
          <span className="text-[10px] text-emerald-600 flex items-center gap-0.5 mt-1">
            <TrendingUp className="w-3 h-3" /> Current year (YTD)
          </span>
        </div>

        {/* Lifetime */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-150 dark:border-gray-700 shadow-sm bg-gradient-to-br from-blue-50 to-indigo-50/20 dark:from-indigo-950/20">
          <span className="text-xs text-blue-600 dark:text-blue-400 font-bold block">Lifetime Revenue</span>
          <span className="text-xl font-extrabold text-blue-800 dark:text-blue-300 mt-1 block">₹{lifetimeRevenue.toLocaleString('en-IN')}</span>
          <span className="text-[10px] text-indigo-500 font-medium mt-1 block">Net successful ledger</span>
        </div>
      </div>

      {/* Main Charts & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trend Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Revenue Trend (12 Months)</h3>
            <span className="text-xs text-gray-400">Total amount received in INR</span>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData.chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-gray-800" />
                <XAxis dataKey="shortMonth" stroke="#9ca3af" fontSize={11} />
                <YAxis stroke="#9ca3af" fontSize={11} tickFormatter={(v) => `₹${v}`} />
                <Tooltip formatter={(value) => [`₹${Number(value || 0).toLocaleString()}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown (Pie) */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-4">
          <h3 className="font-bold text-gray-900 dark:text-white text-base">Revenue by Category</h3>
          <div className="h-[250px] w-full flex items-center justify-center">
            {pieData.length === 0 ? (
              <p className="text-sm text-gray-500">No data available</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `₹${Number(value || 0).toLocaleString()}`} />
                  <Legend verticalAlign="bottom" height={36} iconSize={8} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Best Sellers & Category Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Projects */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Top Selling Projects</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-150 dark:border-gray-700 text-xs font-semibold text-gray-500 uppercase tracking-wider pb-2">
                  <th className="pb-3">Project Title</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3 text-center">Sales</th>
                  <th className="pb-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {bestProjects.slice(0, 5).map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-950/20">
                    <td className="py-3.5 font-medium text-gray-900 dark:text-white">{p.projectName}</td>
                    <td className="py-3.5 text-xs text-gray-500">{p.category}</td>
                    <td className="py-3.5 text-center font-semibold text-gray-700 dark:text-gray-300">{p.totalSales}</td>
                    <td className="py-3.5 text-right font-bold text-gray-900 dark:text-white">₹{p.revenueGenerated?.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category Share List */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <BarChart4 className="w-5 h-5 text-emerald-500" />
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Category Performance</h3>
          </div>
          <div className="space-y-4">
            {categorySales.map((cat, index) => {
              const maxVal = Math.max(...categorySales.map(c => c.revenue));
              const pct = maxVal > 0 ? (cat.revenue / maxVal) * 100 : 0;
              return (
                <div key={cat.categoryName} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-gray-800 dark:text-gray-200">{cat.categoryName}</span>
                    <span className="font-bold text-gray-900 dark:text-white">₹{cat.revenue?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-700 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ 
                        width: `${pct}%`,
                        backgroundColor: COLORS[index % COLORS.length]
                      }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRevenue;
