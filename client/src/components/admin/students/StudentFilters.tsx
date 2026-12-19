import React from 'react';
import { Search, Filter, X } from 'lucide-react';

interface StudentFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  onReset: () => void;
}

export const StudentFilters: React.FC<StudentFiltersProps> = ({
  search,
  onSearchChange,
  status,
  onStatusChange,
  onReset,
}) => {
  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-4 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
      {/* Search Input */}
      <div className="relative w-full md:w-96">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by Name, Email, or College..."
          className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-gray-900 dark:text-gray-100 placeholder-gray-400"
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

      {/* Filters & Actions */}
      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-xl w-full sm:w-auto">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Status:</span>
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="bg-transparent text-sm text-gray-800 dark:text-gray-200 font-medium focus:outline-none cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="active">Active Students</option>
            <option value="blocked">Blocked Students</option>
            <option value="inactive">Inactive Students</option>
          </select>
        </div>

        {(search || status) && (
          <button
            onClick={onReset}
            className="px-3.5 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all"
          >
            Reset Filters
          </button>
        )}
      </div>
    </div>
  );
};

export default StudentFilters;
