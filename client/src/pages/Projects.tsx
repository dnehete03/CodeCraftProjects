import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageTransition from '../components/layout/PageTransition';
import { Search, SlidersHorizontal, ArrowLeft, ArrowRight, RefreshCw, FilterX } from 'lucide-react';
import { ProjectsAPI } from '../api/projects.api';
import type { Project, Category } from '../api/projects.api';
import ProjectCard from '../components/ui/ProjectCard';

const COURSES = ['B.Tech', 'BCA', 'MCA', 'IMCA', 'M.Tech', 'Diploma'];
const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest Additions' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'best-selling', label: 'Best Selling' },
  { value: 'highest-rated', label: 'Highest Rated' },
  { value: 'most-downloaded', label: 'Most Downloaded' },
  { value: 'recently-updated', label: 'Recently Updated' },
];

export default function Projects() {
  const [searchParams, setSearchParams] = useSearchParams();

  // State for search and filter inputs
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedDifficulty, setSelectedDifficulty] = useState(searchParams.get('difficulty') || '');
  const [selectedCourse, setSelectedCourse] = useState(searchParams.get('course') || '');
  const [selectedSort, setSelectedSort] = useState(searchParams.get('sort') || 'newest');
  const [priceStatus, setPriceStatus] = useState(searchParams.get('priceStatus') || '');
  const [isFeatured, setIsFeatured] = useState(searchParams.get('isFeatured') === 'true');
  const [isTrending, setIsTrending] = useState(searchParams.get('isTrending') === 'true');

  const [showFilters, setShowFilters] = useState(false);

  // API response state
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProjects, setTotalProjects] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
      if (query !== (searchParams.get('q') || '')) {
        const updatedParams = new URLSearchParams(searchParams);
        updatedParams.set('page', '1');
        if (query) {
          updatedParams.set('q', query);
        } else {
          updatedParams.delete('q');
        }
        setSearchParams(updatedParams);
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [query, searchParams.toString()]);

  const fetchProjects = () => {
    setLoading(true);
    setError(null);

    const params: Record<string, any> = {
      page: searchParams.get('page') || '1',
      limit: '9',
    };

    if (searchParams.get('q')) params.q = searchParams.get('q');
    if (searchParams.get('category')) params.category = searchParams.get('category');
    if (searchParams.get('difficulty')) params.difficulty = searchParams.get('difficulty');
    if (searchParams.get('course')) params.course = searchParams.get('course');
    if (searchParams.get('priceStatus')) params.priceStatus = searchParams.get('priceStatus');
    if (searchParams.get('isFeatured') === 'true') params.isFeatured = 'true';
    if (searchParams.get('isTrending') === 'true') params.isTrending = 'true';
    if (searchParams.get('sort')) params.sort = searchParams.get('sort');

    ProjectsAPI.getProjects(params)
      .then((data) => {
        setProjects(data.projects);
        setTotalPages(data.pages);
        setCurrentPage(data.currentPage);
        setTotalProjects(data.total);
      })
      .catch((err) => {
        console.error('Failed to fetch projects', err);
        setError('Failed to fetch projects. Please try again.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Fetch projects whenever search params change
  useEffect(() => {
    fetchProjects();
  }, [searchParams.toString()]);

  // Fetch categories on mount
  useEffect(() => {
    ProjectsAPI.getCategories()
      .then((data) => setCategories(data))
      .catch((err) => console.error('Failed to fetch categories', err));
  }, []);

  const applyFilters = (newFilters: Record<string, string>) => {
    const updatedParams = new URLSearchParams(searchParams);
    updatedParams.set('page', '1');

    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) {
        updatedParams.set(key, value);
      } else {
        updatedParams.delete(key);
      }
    });

    setSearchParams(updatedParams);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const handlePageChange = (page: number) => {
    const updatedParams = new URLSearchParams(searchParams);
    updatedParams.set('page', page.toString());
    setSearchParams(updatedParams);
  };

  const clearAllFilters = () => {
    setQuery('');
    setSelectedCategory('');
    setSelectedDifficulty('');
    setSelectedCourse('');
    setPriceStatus('');
    setIsFeatured(false);
    setIsTrending(false);
    setSelectedSort('newest');
    setSearchParams(new URLSearchParams());
  };

  return (
    <PageTransition className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      {/* Header */}
      <div className="flex flex-col items-center text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium mb-3">
          ✦ PROJECT CATALOGUE
        </div>
        <h1 className="font-serif text-3xl md:text-5xl font-medium text-[#1A1D1A] tracking-tight mb-3">
          Academic Projects & Blueprints
        </h1>
        <p className="text-[#6B6F68] max-w-2xl text-sm md:text-base leading-relaxed">
          Browse peer-reviewed software projects complete with tested source code, IEEE reports, ER diagrams, and presentation decks.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-[#FFFCF8] border border-[#DDD7CE] p-4 rounded-xl mb-8 flex flex-col md:flex-row gap-3.5 items-center shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
        <form onSubmit={handleSearchSubmit} className="flex-grow w-full relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A918A]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by technology, branch, or keywords..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg focus:border-[#243B36] focus:ring-1 focus:ring-[#243B36] outline-none text-sm text-[#1A1D1A] placeholder-[#8A918A] transition-all"
          />
        </form>
        <div className="flex w-full md:w-auto items-center gap-2.5 justify-between md:justify-end">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all text-xs w-full md:w-auto justify-center cursor-pointer border ${
              showFilters
                ? 'bg-[#243B36] text-[#F7F4EF] border-[#243B36]'
                : 'bg-[#F7F4EF] text-[#243B36] border-[#DDD7CE] hover:bg-[#EAE4D9]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>

          <select
            value={selectedSort}
            onChange={(e) => {
              setSelectedSort(e.target.value);
              applyFilters({ sort: e.target.value });
            }}
            className="px-3.5 py-2.5 bg-[#F7F4EF] text-[#243B36] font-medium rounded-lg hover:bg-[#EAE4D9] transition-colors text-xs border border-[#DDD7CE] outline-none cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Expanded Filters Drawer */}
      {showFilters && (
        <div className="bg-[#FFFCF8] p-6 rounded-xl mb-8 border border-[#DDD7CE] shadow-[0_4px_16px_rgba(0,0,0,0.03)]">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {/* Category Filter */}
            <div>
              <label className="block text-xs font-medium text-[#243B36] mb-1.5 uppercase tracking-wider">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  applyFilters({ category: e.target.value });
                }}
                className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs text-[#1A1D1A] focus:border-[#243B36] outline-none cursor-pointer"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Course Filter */}
            <div>
              <label className="block text-xs font-medium text-[#243B36] mb-1.5 uppercase tracking-wider">
                Course / Branch
              </label>
              <select
                value={selectedCourse}
                onChange={(e) => {
                  setSelectedCourse(e.target.value);
                  applyFilters({ course: e.target.value });
                }}
                className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs text-[#1A1D1A] focus:border-[#243B36] outline-none cursor-pointer"
              >
                <option value="">All Courses</option>
                {COURSES.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty Filter */}
            <div>
              <label className="block text-xs font-medium text-[#243B36] mb-1.5 uppercase tracking-wider">
                Difficulty
              </label>
              <select
                value={selectedDifficulty}
                onChange={(e) => {
                  setSelectedDifficulty(e.target.value);
                  applyFilters({ difficulty: e.target.value });
                }}
                className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs text-[#1A1D1A] focus:border-[#243B36] outline-none cursor-pointer"
              >
                <option value="">All Difficulties</option>
                {DIFFICULTIES.map((diff) => (
                  <option key={diff} value={diff}>
                    {diff}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-5 pt-4 border-t border-[#EAE4D9]">
            {/* Price Filter */}
            <div>
              <label className="block text-xs font-medium text-[#243B36] mb-1.5 uppercase tracking-wider">
                Price
              </label>
              <select
                value={priceStatus}
                onChange={(e) => {
                  setPriceStatus(e.target.value);
                  applyFilters({ priceStatus: e.target.value });
                }}
                className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs text-[#1A1D1A] focus:border-[#243B36] outline-none cursor-pointer"
              >
                <option value="">All Prices</option>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </select>
            </div>

            {/* Featured & Trending Toggles */}
            <div className="sm:col-span-2 flex items-center gap-6 pt-5">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => {
                    setIsFeatured(e.target.checked);
                    applyFilters({ isFeatured: e.target.checked ? 'true' : '' });
                  }}
                  className="w-4 h-4 rounded border-[#DDD7CE] text-[#243B36] focus:ring-[#243B36] accent-[#243B36]"
                />
                <span className="text-xs font-medium text-[#1A1D1A]">Featured Only</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTrending}
                  onChange={(e) => {
                    setIsTrending(e.target.checked);
                    applyFilters({ isTrending: e.target.checked ? 'true' : '' });
                  }}
                  className="w-4 h-4 rounded border-[#DDD7CE] text-[#243B36] focus:ring-[#243B36] accent-[#243B36]"
                />
                <span className="text-xs font-medium text-[#1A1D1A]">Trending Only</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-5 pt-4 border-t border-[#EAE4D9]">
            <button
              onClick={clearAllFilters}
              className="px-3.5 py-1.5 text-xs font-medium text-[#8F5529] hover:text-[#243B36] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-[#FFFCF8] rounded-xl p-4 border border-[#DDD7CE] animate-pulse flex flex-col h-[380px]">
              <div className="w-full aspect-[16/10] bg-[#EAE4D9] rounded-lg mb-4"></div>
              <div className="h-5 w-3/4 bg-[#EAE4D9] rounded mb-3"></div>
              <div className="h-3 w-full bg-[#EAE4D9] rounded mb-2"></div>
              <div className="h-3 w-5/6 bg-[#EAE4D9] rounded mb-4"></div>
              <div className="mt-auto flex justify-between items-center pt-3 border-t border-[#EAE4D9]">
                <div className="h-5 w-1/4 bg-[#EAE4D9] rounded"></div>
                <div className="h-7 w-20 bg-[#EAE4D9] rounded-lg"></div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-20 bg-[#FFFCF8] rounded-2xl border border-rose-200">
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <FilterX className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-xl font-medium text-[#1A1D1A] mb-1.5">Something went wrong</h3>
          <p className="text-xs text-[#6B6F68] mb-5">{error}</p>
          <button
            onClick={fetchProjects}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] font-medium rounded-lg text-xs transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20 bg-[#FFFCF8] rounded-2xl border border-[#DDD7CE]">
          <div className="w-12 h-12 bg-[#F4EFE6] text-[#8A918A] rounded-full flex items-center justify-center mx-auto mb-3">
            <FilterX className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-xl font-medium text-[#1A1D1A] mb-1.5">
            {selectedCategory ? 'No projects available in this category' : 'No matching projects found'}
          </h3>
          <p className="text-xs text-[#6B6F68] mb-5 max-w-md mx-auto">
            {selectedCategory
              ? 'There are currently no published projects in this category in the database.'
              : 'Try clearing your filters or changing your search terms to discover more blueprints.'}
          </p>
          <button
            onClick={clearAllFilters}
            className="px-4 py-2 bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] font-medium rounded-lg text-xs transition-all cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          {/* Result Info */}
          <div className="text-xs text-[#6B6F68] mb-6 flex items-center justify-between">
            <span>
              Showing <strong className="text-[#1A1D1A] font-semibold">{projects.length}</strong> of{' '}
              <strong className="text-[#1A1D1A] font-semibold">{totalProjects}</strong> academic projects
            </span>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {projects.map((project, idx) => (
              <ProjectCard key={(project as any)._id || (project as any).id} project={project as any} index={idx} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 border-t border-[#DDD7CE] pt-8">
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-[#FFFCF8] border border-[#DDD7CE] text-[#243B36] rounded-lg hover:bg-[#F2EDE4] transition-colors disabled:opacity-40 text-xs font-medium cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <span className="text-xs font-medium text-[#6B6F68] px-2">
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-[#FFFCF8] border border-[#DDD7CE] text-[#243B36] rounded-lg hover:bg-[#F2EDE4] transition-colors disabled:opacity-40 text-xs font-medium cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </>
      )}
    </PageTransition>
  );
}
