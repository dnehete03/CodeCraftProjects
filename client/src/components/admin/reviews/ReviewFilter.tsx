import React from 'react';
import { Search, Filter, Star, X } from 'lucide-react';

interface ReviewFilterProps {
  search: string;
  onSearchChange: (val: string) => void;
  status: string;
  onStatusChange: (val: string) => void;
  rating: string;
  onRatingChange: (val: string) => void;
  onReset: () => void;
}

export const ReviewFilter: React.FC<ReviewFilterProps> = ({
  search,
  onSearchChange,
  status,
  onStatusChange,
  rating,
  onRatingChange,
  onReset,
}) => {
  const hasActiveFilters = search || status || rating;

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-4 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
      {/* Search Input */}
      <div className="relative w-full md:w-80">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search Student or Project Name..."
          className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-gray-900 dark:text-gray-100 placeholder-gray-400 transition-all"
        />
        {search && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Dropdown Filters */}
      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
        {/* Status Filter */}
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-xs">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="font-semibold text-gray-500 uppercase">Status:</span>
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="bg-transparent text-gray-800 dark:text-gray-200 font-medium focus:outline-none cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending Reviews</option>
            <option value="Approved">Approved Reviews</option>
            <option value="Rejected">Rejected Reviews</option>
          </select>
        </div>

        {/* Rating Filter */}
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-xs">
          <Star className="w-4 h-4 text-amber-500" />
          <span className="font-semibold text-gray-500 uppercase">Rating:</span>
          <select
            value={rating}
            onChange={(e) => onRatingChange(e.target.value)}
            className="bg-transparent text-gray-800 dark:text-gray-200 font-medium focus:outline-none cursor-pointer"
          >
            <option value="">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>

        {/* Reset */}
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="px-3.5 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
};

export default ReviewFilter;
