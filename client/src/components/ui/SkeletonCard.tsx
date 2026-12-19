import { motion } from 'framer-motion';

interface SkeletonCardProps {
  count?: number;
}

function SingleSkeleton() {
  return (
    <div className="glass rounded-2xl overflow-hidden animate-pulse">
      {/* Thumbnail */}
      <div className="aspect-[16/10] bg-gray-200 dark:bg-gray-800" />
      {/* Content */}
      <div className="p-5 space-y-3">
        <div className="flex gap-2">
          <div className="w-14 h-5 bg-gray-200 dark:bg-gray-800 rounded-md" />
          <div className="w-14 h-5 bg-gray-200 dark:bg-gray-800 rounded-md" />
          <div className="w-10 h-5 bg-gray-200 dark:bg-gray-800 rounded-md" />
        </div>
        <div className="h-5 bg-gray-200 dark:bg-gray-800 rounded-md w-full" />
        <div className="h-5 bg-gray-200 dark:bg-gray-800 rounded-md w-3/4" />
        <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-md w-full" />
        <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-md w-5/6" />
        <div className="flex items-center gap-1 pt-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-4 h-4 bg-gray-200 dark:bg-gray-800 rounded-sm" />
          ))}
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
          <div className="w-20 h-6 bg-gray-200 dark:bg-gray-800 rounded-md" />
          <div className="w-24 h-9 bg-gray-200 dark:bg-gray-800 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default function SkeletonCard({ count = 4 }: SkeletonCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
    >
      {Array.from({ length: count }).map((_, i) => (
        <SingleSkeleton key={i} />
      ))}
    </motion.div>
  );
}
