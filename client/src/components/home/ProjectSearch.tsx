import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const POPULAR_SEARCHES = [
  'MERN Stack',
  'AI / ML',
  'Java',
  'Python',
  'PHP',
  'Android',
  'Flutter',
  'React Native',
];

const FILTERS = [
  {
    label: 'Technology',
    options: ['React', 'Node.js', 'Python', 'Java', 'PHP', 'Flutter', 'Android'],
  },
  {
    label: 'Course',
    options: ['B.Tech', 'BCA', 'MCA', 'M.Tech', 'Diploma', 'B.sc', 'M.sc', 'IMCA'],
  },
  {
    label: 'Difficulty',
    options: ['Beginner', 'Intermediate', 'Advanced'],
  },
  {
    label: 'Budget',
    options: ['Under ₹500', '₹500 – ₹1000', '₹1000 – ₹2000', '₹2000+'],
  },
];

const containerVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};



export default function ProjectSearch() {
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  return (
    <section className="py-16 md:py-24" aria-label="Project Search">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl"
      >
        {/* Section Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Find Your Perfect Project
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Search across production-ready academic projects by technology, course, or category.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary-500/20 via-secondary-500/20 to-primary-500/20 rounded-3xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative glass rounded-2xl p-2 flex items-center gap-2 shadow-lg">
            <div className="flex-grow relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search MERN, Java, Python, PHP, AI..."
                aria-label="Search projects"
                className="w-full pl-12 pr-4 py-4 bg-transparent border-none focus:ring-0 outline-none text-gray-900 dark:text-white placeholder:text-gray-400 text-base"
              />
            </div>
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={() => setShowFilters(!showFilters)}
              aria-label="Toggle filters"
              className={`p-3 rounded-xl transition-colors ${showFilters
                  ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
            >
              <SlidersHorizontal className="w-5 h-5" />
            </button>
            <Link
              to={`/projects${query ? `?q=${encodeURIComponent(query)}` : ''}`}
              className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95"
            >
              Search
            </Link>
          </div>
        </div>

        {/* Filters Dropdown */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass rounded-2xl mt-4 p-6 shadow-lg"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {FILTERS.map((filter) => (
                <div key={filter.label}>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    {filter.label}
                  </label>
                  <select
                    aria-label={filter.label}
                    className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-primary-500 outline-none appearance-none cursor-pointer"
                  >
                    <option value="">All</option>
                    {filter.options.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Popular Searches */}
        <div className="mt-6 flex flex-wrap items-center gap-2 justify-center">
          <span className="text-sm text-gray-500 dark:text-gray-400 mr-1">Popular:</span>
          {POPULAR_SEARCHES.map((tag) => (
            <button
              key={tag}
              onClick={() => setQuery(tag)}
              className="px-3 py-1.5 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:text-primary-600 dark:hover:text-primary-400 border border-transparent hover:border-primary-200 dark:hover:border-primary-800 transition-all"
            >
              {tag}
            </button>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
