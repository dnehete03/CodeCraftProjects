
import { 
  DollarSign, 
  ShoppingBag, 
  Users, 
  PackageCheck, 
  TrendingUp, 
  UserCheck, 
  Percent, 
  RotateCcw 
} from 'lucide-react';
import type { OverviewData } from '../../../api/adminAnalytics.api';

interface AnalyticsCardsProps {
  data: OverviewData | null;
  loading: boolean;
}

export default function AnalyticsCards({ data, loading }: AnalyticsCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-white/60 dark:bg-gray-800/40 backdrop-blur-md border border-gray-100 dark:border-gray-800 animate-pulse h-32 flex flex-col justify-between"
          >
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: 'Total Revenue',
      value: `₹${(data?.totalRevenue || 0).toLocaleString()}`,
      subtitle: 'All-time gross sales',
      icon: DollarSign,
      color: 'from-emerald-500 to-teal-600',
      shadow: 'shadow-emerald-500/20',
      badge: 'Revenue',
    },
    {
      title: 'Total Orders',
      value: (data?.totalOrders || 0).toLocaleString(),
      subtitle: 'Completed transactions',
      icon: ShoppingBag,
      color: 'from-blue-500 to-indigo-600',
      shadow: 'shadow-blue-500/20',
      badge: 'Sales',
    },
    {
      title: 'Total Students',
      value: (data?.totalStudents || 0).toLocaleString(),
      subtitle: 'Registered accounts',
      icon: Users,
      color: 'from-violet-500 to-purple-600',
      shadow: 'shadow-violet-500/20',
      badge: 'Users',
    },
    {
      title: 'Projects Sold',
      value: ((data as any)?.totalProjectsSold || data?.publishedProjects || 0).toLocaleString(),
      subtitle: 'Total downloads/purchases',
      icon: PackageCheck,
      color: 'from-amber-500 to-orange-600',
      shadow: 'shadow-amber-500/20',
      badge: 'Deliveries',
    },
    {
      title: 'Average Order Value',
      value: `₹${(data?.averageOrderValue || 0).toLocaleString()}`,
      subtitle: 'Revenue per completed order',
      icon: TrendingUp,
      color: 'from-cyan-500 to-blue-600',
      shadow: 'shadow-cyan-500/20',
      badge: 'AOV',
    },
    {
      title: 'Active Users',
      value: ((data as any)?.activeUsers || data?.activeStudents || 0).toLocaleString(),
      subtitle: 'Non-blocked students',
      icon: UserCheck,
      color: 'from-emerald-600 to-green-600',
      shadow: 'shadow-green-500/20',
      badge: 'Active',
    },
    {
      title: 'Conversion Rate',
      value: `${data?.conversionRate || 0}%`,
      subtitle: 'Students with purchases',
      icon: Percent,
      color: 'from-pink-500 to-rose-600',
      shadow: 'shadow-pink-500/20',
      badge: 'Rate',
    },
    {
      title: 'Refund Amount',
      value: `₹${(data?.refundAmount || 0).toLocaleString()}`,
      subtitle: 'Total processed refunds',
      icon: RotateCcw,
      color: 'from-rose-500 to-red-600',
      shadow: 'shadow-rose-500/20',
      badge: 'Refunds',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {cards.map((card, idx) => {
        const IconComponent = card.icon;
        return (
          <div
            key={idx}
            className="group relative overflow-hidden p-5 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {card.title}
              </span>
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} text-white flex items-center justify-center shadow-lg ${card.shadow} transition-transform duration-300 group-hover:scale-110`}
              >
                <IconComponent className="w-5 h-5" />
              </div>
            </div>

            <div className="flex items-baseline justify-between mt-2">
              <h3 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                {card.value}
              </h3>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">
              {card.subtitle}
            </p>
          </div>
        );
      })}
    </div>
  );
}
