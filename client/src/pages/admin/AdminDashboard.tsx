import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { AdminDashboardAPI } from '../../api/adminDashboard.api';
import type { DashboardStatsResponse } from '../../api/adminDashboard.api';
import { 
  TrendingUp, 
  ShoppingCart, 
  ArrowRight, 
  Users, 
  DollarSign,
  Ticket, 
  RotateCcw,
  Clock,
  CheckCircle2,
  FolderGit2,
  FolderCheck,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import RevenueChart from '../../components/admin/RevenueChart';

type ActivityTab = 'payments' | 'orders' | 'students' | 'downloads' | 'refunds';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardStatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActivityTab>('payments');

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await AdminDashboardAPI.getStats();
      setData(response);
    } catch (err: any) {
      console.error('Failed to fetch dashboard stats', err);
      setError('Unable to load dashboard data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col h-full items-center justify-center min-h-[60vh] gap-3">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Loading Live Metrics...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-6 bg-white dark:bg-[#111111] rounded-2xl border border-gray-200 dark:border-gray-800">
        <div className="w-14 h-14 rounded-full bg-rose-50 dark:bg-rose-900/20 text-rose-500 flex items-center justify-center">
          <AlertCircle className="w-7 h-7" />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Failed to Load Dashboard</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{error || 'An unexpected error occurred.'}</p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      </div>
    );
  }

  const s = data?.stats;

  const stats = [
    { label: 'Total Revenue', value: `₹${(s?.totalRevenue || 0).toLocaleString('en-IN')}`, icon: DollarSign, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: "Today's Revenue", value: `₹${(s?.todayRevenue || 0).toLocaleString('en-IN')}`, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Total Orders', value: (s?.totalOrders || 0).toLocaleString('en-IN'), icon: ShoppingCart, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
    { label: "Today's Orders", value: (s?.todayOrders || 0).toLocaleString('en-IN'), icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Total Students', value: (s?.totalStudents || 0).toLocaleString('en-IN'), icon: Users, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'Active Students', value: (s?.activeStudents || 0).toLocaleString('en-IN'), icon: Users, color: 'text-violet-500', bg: 'bg-violet-500/10' },
    { label: 'Total Projects', value: (s?.totalProjects ?? (s?.publishedProjects || 0) + (s?.draftProjects || 0)).toLocaleString('en-IN'), icon: FolderGit2, color: 'text-sky-500', bg: 'bg-sky-500/10' },
    { label: 'Published Projects', value: (s?.publishedProjects || 0).toLocaleString('en-IN'), icon: FolderCheck, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
    { label: 'Successful Payments', value: (s?.successfulPayments || 0).toLocaleString('en-IN'), icon: CheckCircle2, color: 'text-teal-500', bg: 'bg-teal-500/10' },
    { label: 'Pending Payments', value: (s?.pendingPayments || 0).toLocaleString('en-IN'), icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
    { label: 'Refunded Payments', value: (s?.refundedPayments || 0).toLocaleString('en-IN'), icon: RotateCcw, color: 'text-pink-500', bg: 'bg-pink-500/10' },
    { label: 'Coupons Used', value: (s?.couponsUsed || 0).toLocaleString('en-IN'), icon: Ticket, color: 'text-rose-500', bg: 'bg-rose-500/10' },
  ];

  const recent = data?.recentActivity;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">Admin Business Center</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Welcome back, {user?.fullName || 'Administrator'}. Live production metrics from MongoDB.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-gray-800 rounded-lg px-4 py-2 flex items-center gap-2">
            <span className="text-xs font-medium text-gray-500">Avg Order Value:</span>
            <span className="text-sm font-semibold">₹{Number(s?.averageOrderValue || 0).toLocaleString('en-IN')}</span>
          </div>
          <div className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-gray-800 rounded-lg px-4 py-2 flex items-center gap-2">
            <span className="text-xs font-medium text-gray-500">Conversion Rate:</span>
            <span className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">{s?.conversionRate || '0%'}</span>
          </div>
          <button
            onClick={fetchDashboardData}
            title="Refresh Live Data"
            className="p-2.5 bg-white dark:bg-[#111111] border border-gray-200 dark:border-gray-800 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.02 }}
            className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-gray-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
                <stat.icon className="w-4 h-4" />
              </div>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 mb-0.5">{stat.label}</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Charts and Activities Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <RevenueChart data={data?.monthlySalesGraph || []} />
        
        {/* Interactive Activities Tab Card */}
        <div className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 flex flex-col justify-between min-h-[400px]">
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-gray-150 dark:border-gray-800 pb-3">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Recent Activities</h3>
              <span className="text-xs px-2 py-1 bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 font-bold rounded-full animate-pulse">Live DB</span>
            </div>

            {/* Tabs List */}
            <div className="flex gap-1 overflow-x-auto pb-1 text-xs">
              {(['payments', 'orders', 'students', 'downloads', 'refunds'] as ActivityTab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                    activeTab === tab 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Panels */}
            <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
              {/* Tab Payments */}
              {activeTab === 'payments' && (recent?.recentPayments || []).map((p: any) => {
                const displayAmount = p.amount >= 100 ? (p.amount / 100) : p.amount;
                return (
                  <div key={p._id} className="flex justify-between items-center p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl text-xs">
                    <div>
                      <div className="font-semibold text-gray-800 dark:text-gray-200">{p.studentId?.fullName || 'Student'}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">Pay ID: {p.razorpayPaymentId || p._id}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900 dark:text-white">₹{Number(displayAmount || 0).toLocaleString('en-IN')}</div>
                      <div className={`text-[10px] font-bold ${p.status === 'Success' ? 'text-green-500' : p.status === 'Pending' ? 'text-yellow-500' : 'text-rose-500'}`}>{p.status}</div>
                    </div>
                  </div>
                );
              })}

              {/* Tab Orders */}
              {activeTab === 'orders' && (recent?.recentOrders || []).map((o: any) => (
                <div key={o._id} className="flex justify-between items-center p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl text-xs">
                  <div>
                    <div className="font-semibold text-gray-800 dark:text-gray-200">Order #{o._id.slice(-8).toUpperCase()}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">{o.studentId?.fullName || 'Student'}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-900 dark:text-white">₹{(o.totalAmount || 0).toLocaleString('en-IN')}</div>
                    <div className="text-[10px] text-gray-400">{new Date(o.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
              ))}

              {/* Tab Students */}
              {activeTab === 'students' && (recent?.recentStudents || []).map((st: any) => (
                <div key={st._id} className="flex justify-between items-center p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl text-xs">
                  <div>
                    <div className="font-semibold text-gray-800 dark:text-gray-200">{st.fullName}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">{st.email}</div>
                  </div>
                  <div className="text-right text-[10px] text-gray-400">
                    Registered: {new Date(st.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}

              {/* Tab Downloads */}
              {activeTab === 'downloads' && (recent?.recentDownloads || []).map((d: any) => (
                <div key={d._id} className="flex justify-between items-center p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl text-xs">
                  <div>
                    <div className="font-semibold text-gray-800 dark:text-gray-200">{d.projectId?.title || 'Project'}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">By: {d.studentId?.fullName || 'Student'}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-gray-500">Count: {d.downloadCount || 1}</div>
                    <div className="text-[10px] text-gray-400">{new Date(d.downloadDate || d.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
              ))}

              {/* Tab Refunds */}
              {activeTab === 'refunds' && (recent?.recentRefunds || []).map((rf: any) => {
                const orderIdentifier = rf.orderId?._id || rf.orderId || rf.order || rf._id;
                const status = rf.refundStatus || rf.status || 'Pending';
                return (
                  <div key={rf._id} className="flex justify-between items-center p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl text-xs">
                    <div>
                      <div className="font-semibold text-gray-800 dark:text-gray-200">Order #{String(orderIdentifier).slice(-8).toUpperCase()}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">User: {rf.studentId?.fullName || 'Student'}</div>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        status === 'Approved' || status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {status}
                      </span>
                      <div className="text-[10px] text-gray-400 mt-1">{new Date(rf.createdAt || rf.requestedAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                );
              })}

              {(!recent || !(recent as any)[`recent${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}`]?.length) && (
                <div className="text-center py-10 text-gray-400 text-xs border border-dashed border-gray-200 dark:border-gray-800 rounded-xl">
                  No recent activity found for {activeTab}.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}