import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { Link } from 'react-router-dom';
import { 
  ShoppingBag, Heart, Download, 
  Package, Star, Tag, Clock, CheckCircle2,
  Search, Sparkles, User, Bell, AlertCircle, RefreshCw
} from 'lucide-react';
import { 
  StudentDashboardAPI, 
} from '../../api/studentDashboard.api';
import { getImageUrl } from '../../utils/imageUrl';
import type {
  StudentDashboardStats, 
  RecentPurchase, 
  RecentDownload,
  RecommendedProject,
  DashboardNotification
} from '../../api/studentDashboard.api';

// Loading Skeleton Component
const Skeleton = ({ className }: { className: string }) => (
  <div className={`animate-pulse bg-gray-200 dark:bg-gray-700/50 rounded-xl ${className}`} />
);

export default function Dashboard() {
  const { user } = useAuth();
  const { wishlist, refreshWishlist } = useWishlist();
  
  const [stats, setStats] = useState<StudentDashboardStats | null>(null);
  const [recentPurchases, setRecentPurchases] = useState<RecentPurchase[]>([]);
  const [recentDownloads, setRecentDownloads] = useState<RecentDownload[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendedProject[]>([]);
  const [notifications, setNotifications] = useState<DashboardNotification[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Keep client wishlist context in sync with real MongoDB state
      refreshWishlist().catch(() => {});

      const [statsRes, purchasesRes, downloadsRes, recommendedRes, notifRes] = await Promise.allSettled([
        StudentDashboardAPI.getStats(),
        StudentDashboardAPI.getRecentPurchases(),
        StudentDashboardAPI.getRecentDownloads(),
        StudentDashboardAPI.getRecommendedProjects(),
        StudentDashboardAPI.getNotifications(),
      ]);
      
      if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
        setStats(statsRes.value.data);
      } else if (statsRes.status === 'rejected') {
        console.error('Stats request failed:', statsRes.reason);
        setError('Unable to load dashboard data. Please try again.');
      }

      if (purchasesRes.status === 'fulfilled' && purchasesRes.value?.data) {
        setRecentPurchases(purchasesRes.value.data || []);
      }
      if (downloadsRes.status === 'fulfilled' && downloadsRes.value?.data) {
        setRecentDownloads(downloadsRes.value.data || []);
      }
      if (recommendedRes.status === 'fulfilled' && recommendedRes.value?.data) {
        setRecommendations(recommendedRes.value.data || []);
      }
      if (notifRes.status === 'fulfilled' && notifRes.value?.data) {
        setNotifications(notifRes.value.data.notifications || []);
      }
    } catch (err: any) {
      console.error('Failed to load dashboard data', err);
      setError('Unable to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [refreshWishlist]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Real-time synchronized wishlist count (from Context or loaded Stats)
  const liveWishlistCount = wishlist?.projects ? wishlist.projects.length : (stats?.stats?.wishlistItems ?? 0);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Error Banner with Retry */}
      {error && !loading && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-rose-700 dark:text-rose-400">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">{error}</span>
          </div>
          <button
            onClick={fetchDashboardData}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* 1. Welcome Section */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass rounded-3xl p-8 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary-500/20 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative z-10 flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-2xl shadow-xl shrink-0 border-4 border-white dark:border-gray-800 overflow-hidden">
            {(() => {
              const avatarRaw = stats?.studentInfo?.avatar || user?.avatar;
              const avatarSrc = getImageUrl(avatarRaw);
              if (avatarSrc && !avatarSrc.includes('ui-avatars.com')) {
                return (
                  <img 
                    key={avatarSrc}
                    src={avatarSrc} 
                    alt="Avatar" 
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                    className="w-full h-full object-cover rounded-full" 
                  />
                );
              }
              return stats?.studentInfo?.fullName?.charAt(0).toUpperCase() || user?.fullName?.charAt(0).toUpperCase() || 'S';
            })()}
          </div>
          <div>
            <h1 className="text-3xl font-serif font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">
              Welcome back, {stats?.studentInfo?.fullName || user?.fullName || 'Student'}! 👋
            </h1>
            
            {loading ? (
              <div className="flex gap-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-24" /></div>
            ) : (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600 dark:text-gray-400 font-medium">
                {stats?.studentInfo?.college && <span>{stats.studentInfo.college}</span>}
                {stats?.studentInfo?.course && <span>• {stats.studentInfo.course} {stats?.studentInfo?.branch && `(${stats.studentInfo.branch})`}</span>}
                {stats?.studentInfo?.semester && <span>• Semester {stats.studentInfo.semester}</span>}
                <span>• Member since {new Date(stats?.studentInfo?.createdAt || user?.createdAt || Date.now()).getFullYear()}</span>
              </div>
            )}
            
            {!loading && stats?.studentInfo && (
              <div className="mt-4 flex items-center gap-3">
                <div className="text-xs font-semibold px-2 py-1 bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 rounded-lg">
                  Profile {stats.studentInfo.profileCompletion ?? 100}% Complete
                </div>
                <div className="flex-1 max-w-[200px] h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all duration-1000" 
                    style={{ width: `${stats.studentInfo.profileCompletion ?? 100}%` }} 
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="relative z-10 shrink-0">
           <Link 
            to="/student/projects"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-semibold rounded-xl hover:scale-105 transition-transform shadow-lg shadow-gray-900/20 dark:shadow-white/20"
          >
            <Sparkles className="w-5 h-5" />
            Explore Projects
          </Link>
        </div>
      </motion.div>

      {/* 2. Dashboard Stats Grid (100% Real MongoDB Data) */}
      <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Purchased Projects', value: stats?.stats?.purchasedProjects ?? 0, icon: Package, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Downloads', value: stats?.stats?.downloadedProjects ?? 0, icon: Download, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { label: 'Wishlist Items', value: liveWishlistCount, icon: Heart, color: 'text-rose-500', bg: 'bg-rose-500/10' },
          { label: 'Pending Orders', value: stats?.stats?.pendingOrders ?? 0, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
          { label: 'Completed Orders', value: stats?.stats?.completedOrders ?? 0, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Reviews Given', value: stats?.stats?.reviewsGiven ?? 0, icon: Star, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
          { label: 'Coupons Used', value: stats?.stats?.couponsUsed ?? 0, icon: Tag, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
          { label: 'Total Spent', value: `₹${Number(stats?.stats?.totalAmountSpent ?? 0).toLocaleString('en-IN')}`, icon: ShoppingBag, color: 'text-primary-500', bg: 'bg-primary-500/10' },
        ].map((stat, i) => (
          <motion.div key={i} variants={itemVariants} className="glass rounded-2xl p-5 hover:scale-[1.02] transition-transform">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
            {loading ? (
              <Skeleton className="h-8 w-16 mb-1" />
            ) : (
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</div>
            )}
            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.label}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Wider) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* 3. Recent Purchases */}
          <section className="glass rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-primary-500" /> Recent Purchases
              </h2>
              <Link to="/student/purchases" className="text-sm text-primary-600 dark:text-primary-400 font-semibold hover:underline">View All</Link>
            </div>
            
            {loading ? (
              <div className="space-y-4">{[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
            ) : recentPurchases.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Package className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-gray-900 dark:text-white font-semibold mb-1">No purchases yet</h3>
                <p className="text-sm text-gray-500 mb-4">Your purchased project blueprints will appear here.</p>
                <Link to="/student/projects" className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold transition-colors">
                  Explore Marketplace
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentPurchases.map((purchase) => (
                  <div key={`${purchase.orderId}-${purchase.projectId}`} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 hover:bg-white dark:hover:bg-gray-800 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700">
                    <div className="flex items-center gap-4">
                      {purchase.thumbnail ? (
                        <img src={purchase.thumbnail} alt={purchase.projectName} className="w-16 h-16 rounded-xl object-cover" />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                          <Package className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">{purchase.projectName}</h4>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                          <span className="px-2 py-0.5 bg-gray-200 dark:bg-gray-700 rounded-md">{purchase.category}</span>
                          <span>•</span>
                          <span>₹{purchase.price.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>
                    <Link to={`/student/downloads`} className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2">
                      <Download className="w-4 h-4" /> Download
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 4. Recommended Projects (Real published MongoDB projects) */}
          <section className="glass rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" /> Recommended For You
              </h2>
            </div>
            
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2].map(i => <Skeleton key={i} className="h-40 w-full" />)}
              </div>
            ) : recommendations.length === 0 ? (
               <div className="text-center py-8 text-gray-500 text-sm">
                 Explore the marketplace to get personalized recommendations.
               </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendations.slice(0, 4).map((project) => (
                  <Link to={`/projects/${project.slug}`} key={project._id} className="group flex gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 hover:bg-white dark:hover:bg-gray-800 transition-colors border border-transparent hover:border-primary-500/30">
                    <img src={project.thumbnail || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=400'} alt={project.title} className="w-24 h-24 rounded-xl object-cover shrink-0" />
                    <div className="flex flex-col justify-center">
                      <h4 className="font-semibold text-gray-900 dark:text-white line-clamp-1 group-hover:text-primary-500 transition-colors">{project.title}</h4>
                      <div className="text-xs text-gray-500 mt-1">{project.category?.name || 'General'}</div>
                      <div className="mt-2 font-bold text-primary-500">
                        ₹{Number(project.discountPrice ?? project.price).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

        </div>

        {/* Right Column (Narrower) */}
        <div className="space-y-8">
          
          {/* Quick Actions */}
          <section className="glass rounded-3xl p-6">
            <h2 className="text-xl font-serif font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Browse', icon: Search, path: '/student/projects', color: 'bg-blue-500' },
                { label: 'Orders', icon: ShoppingBag, path: '/student/orders', color: 'bg-emerald-500' },
                { label: 'Wishlist', icon: Heart, path: '/student/wishlist', color: 'bg-rose-500' },
                { label: 'Profile', icon: User, path: '/student/profile', color: 'bg-purple-500' },
              ].map((action, i) => (
                <Link key={i} to={action.path} className="flex flex-col items-center justify-center p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors border border-gray-200 dark:border-gray-700">
                  <div className={`w-10 h-10 rounded-full text-white flex items-center justify-center mb-2 ${action.color}`}>
                    <action.icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{action.label}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* Recent Downloads (Real MongoDB Downloads) */}
          <section className="glass rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-serif font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-blue-500" /> Recent Downloads
              </h2>
              <Link to="/student/downloads" className="text-xs text-primary-600 dark:text-primary-400 font-semibold hover:underline">View All</Link>
            </div>
            {loading ? (
              <div className="space-y-3">{[1, 2].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : recentDownloads.length === 0 ? (
               <div className="text-center py-6">
                <p className="text-sm text-gray-500">No downloads yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentDownloads.map((dl) => (
                  <div key={dl.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-lg">
                        <Download className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">{dl.projectTitle}</div>
                        <div className="text-xs text-gray-500">
                          {dl.version ? `v${dl.version} • ` : ''}{new Date(dl.downloadDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <Link to="/student/downloads" className="p-2 text-gray-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-500/10 rounded-lg transition-colors">
                      <Download className="w-4 h-4" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Notifications Preview (Real MongoDB Notifications) */}
          <section className="glass rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-serif font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-rose-500" /> Notifications
              </h2>
              <Link to="/student/notifications" className="text-xs text-primary-600 dark:text-primary-400 font-semibold hover:underline">View All</Link>
            </div>
            {loading ? (
              <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>
            ) : notifications.length === 0 ? (
               <div className="text-center py-6">
                <p className="text-sm text-gray-500">You're all caught up!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.slice(0, 3).map((notif) => (
                  <div key={notif.id} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 flex gap-3 relative overflow-hidden">
                    {!notif.read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-500" />}
                    <div className="p-2 bg-white dark:bg-gray-700 rounded-lg shrink-0 h-fit">
                      <Bell className="w-4 h-4 text-gray-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1">{notif.title}</h4>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{notif.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  );
}
