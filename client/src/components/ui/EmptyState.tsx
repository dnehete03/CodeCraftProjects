import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, FolderSearch, Download, Heart, Search, Star, Tag, BarChart3, PackageX } from 'lucide-react';
import { Button } from './Button';

export type EmptyStatePreset = 'orders' | 'projects' | 'downloads' | 'wishlist' | 'search' | 'reviews' | 'coupons' | 'analytics' | 'default';

export interface EmptyStateProps {
  preset?: EmptyStatePreset;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  preset = 'default',
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className = '',
}) => {
  const presetConfigs: Record<EmptyStatePreset, { icon: React.ReactNode; title: string; description: string }> = {
    orders: {
      icon: <ShoppingBag className="w-8 h-8 text-blue-500" />,
      title: 'No Orders Found',
      description: 'You haven\'t placed any orders yet. Browse our marketplace to find premium projects!',
    },
    projects: {
      icon: <FolderSearch className="w-8 h-8 text-indigo-500" />,
      title: 'No Projects Available',
      description: 'There are no projects matching your criteria right now. Check back soon or refine your search filters.',
    },
    downloads: {
      icon: <Download className="w-8 h-8 text-emerald-500" />,
      title: 'No Active Downloads',
      description: 'You don\'t have any downloadable projects. Purchased projects will appear here immediately.',
    },
    wishlist: {
      icon: <Heart className="w-8 h-8 text-rose-500" />,
      title: 'Your Wishlist is Empty',
      description: 'Save projects you\'re interested in by clicking the heart icon on any project card.',
    },
    search: {
      icon: <Search className="w-8 h-8 text-amber-500" />,
      title: 'No Matching Results',
      description: 'We couldn\'t find anything for your query. Try searching with different keywords or technologies.',
    },
    reviews: {
      icon: <Star className="w-8 h-8 text-yellow-500" />,
      title: 'No Reviews Yet',
      description: 'Be the first student to leave a review and rate this project after trying the source code!',
    },
    coupons: {
      icon: <Tag className="w-8 h-8 text-purple-500" />,
      title: 'No Active Coupons',
      description: 'There are currently no active promotional coupons available.',
    },
    analytics: {
      icon: <BarChart3 className="w-8 h-8 text-cyan-500" />,
      title: 'No Analytics Data',
      description: 'Data analytics will populate automatically as student transactions and project interactions occur.',
    },
    default: {
      icon: <PackageX className="w-8 h-8 text-slate-400" />,
      title: 'Nothing Here Yet',
      description: 'No data or items available to display at this moment.',
    },
  };

  const config = presetConfigs[preset];
  const finalTitle = title || config.title;
  const finalDescription = description || config.description;
  const finalIcon = icon || config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 backdrop-blur-sm ${className}`}
    >
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none mb-4">
        {finalIcon}
      </div>

      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-1.5">{finalTitle}</h3>
      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed mb-6">
        {finalDescription}
      </p>

      {actionLabel && onAction && (
        <Button variant="primary" size="md" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
};
