import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  X,
  ArrowUpDown,
  RefreshCw,
  Check,
  Package,
} from 'lucide-react';
import { SearchAPI, type SearchProjectsResult } from '../api/search.api';
import { ProjectsAPI, type Category } from '../api/projects.api';
import { SearchBar } from '../components/search/SearchBar';
import { ProjectCard } from '../components/common/ProjectCard';

const TECH_OPTIONS = [
  'React',
  'Node.js',
  'TypeScript',
  'Python',
  'Next.js',
  'Express',
  'MongoDB',
  'Flutter',
  'Docker',
  'Tailwind CSS',
];

const DIFFICULTY_OPTIONS = ['Beginner', 'Intermediate', 'Advanced', 'Enterprise'];

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL state
  const keywordParam = searchParams.get('keyword') || searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || 'all';
  const techParam = searchParams.get('technology') || 'all';
  const difficultyParam = searchParams.get('difficulty') || 'all';
  const priceParam = searchParams.get('price') || 'all';
  const sortParam = searchParams.get('sort') || 'newest';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  // Component state
  const [result, setResult] = useState<SearchProjectsResult | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch categories list
  useEffect(() => {
    ProjectsAPI.getCategories()
      .then((cats) => setCategories(cats))
      .catch(() => setCategories([]));
  }, []);

  // Fetch search results whenever URL parameters change
  useEffect(() => {
    fetchSearchResults();
  }, [keywordParam, categoryParam, techParam, difficultyParam, priceParam, sortParam, pageParam]);

  const fetchSearchResults = async () => {
    setLoading(true);
    try {
      const data = await SearchAPI.searchProjects({
        keyword: keywordParam,
        category: categoryParam,
        technology: techParam,
        difficulty: difficultyParam,
        price: priceParam,
        sort: sortParam,
        page: pageParam,
        limit: 12,
      });
      setResult(data);
    } catch (e) {
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const updateFilters = (newParams: Record<string, string>) => {
    const updated = new URLSearchParams(searchParams);
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === 'all' || !value) {
        updated.delete(key);
      } else {
        updated.set(key, value);
      }
    });
    // Reset to page 1 on filter change
    updated.set('page', '1');
    setSearchParams(updated);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const activeFilterCount =
    (categoryParam !== 'all' ? 1 : 0) +
    (techParam !== 'all' ? 1 : 0) +
    (difficultyParam !== 'all' ? 1 : 0) +
    (priceParam !== 'all' ? 1 : 0) +
    (keywordParam ? 1 : 0);

  return (
    <div className="min-h-screen text-[#1A1D1A] py-10 px-4 md:px-8 w-full">
      <div className="w-full max-w-7xl mx-auto space-y-8">
        {/* Search Header Banner */}
        <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 md:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium">
              ✦ SEARCH ARCHIVE
            </div>
            <h1 className="font-serif text-3xl md:text-4xl font-medium tracking-tight text-[#1A1D1A]">
              Search <span className="italic font-serif text-[#C87941]">CodeCraft Marketplace</span>
            </h1>

            <p className="text-[#6B6F68] text-sm md:text-base leading-relaxed">
              Explore verified academic source code, algorithmic blueprints, and full-stack software templates.
            </p>

            {/* Search Bar */}
            <div className="pt-2">
              <SearchBar
                initialValue={keywordParam}
                onSearchSubmit={(val) => updateFilters({ keyword: val })}
              />
            </div>
          </div>
        </div>

        {/* Main Content Layout (Sidebar + Results) */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filter Sidebar (280px Desktop) */}
          <aside className="hidden lg:block w-72 shrink-0 space-y-6 bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl p-5 h-fit sticky top-24 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
            <div className="flex items-center justify-between border-b border-[#EAE4D9] pb-3.5">
              <div className="flex items-center gap-2 text-[#1A1D1A] font-semibold text-sm">
                <SlidersHorizontal className="w-4 h-4 text-[#243B36]" />
                <span>Filters</span>
              </div>
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-[#8F5529] hover:text-[#243B36] font-medium cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div className="space-y-2.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6F68]">
                Category
              </label>
              <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
                <button
                  onClick={() => updateFilters({ category: 'all' })}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                    categoryParam === 'all'
                      ? 'bg-[#F2EDE4] text-[#243B36]'
                      : 'text-[#525852] hover:bg-[#F7F4EF]'
                  }`}
                >
                  <span>All Categories</span>
                  {categoryParam === 'all' && <Check className="w-3.5 h-3.5 text-[#243B36]" />}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => updateFilters({ category: cat.slug })}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                      categoryParam === cat.slug
                        ? 'bg-[#F2EDE4] text-[#243B36]'
                        : 'text-[#525852] hover:bg-[#F7F4EF]'
                    }`}
                  >
                    <span>{cat.name}</span>
                    {categoryParam === cat.slug && <Check className="w-3.5 h-3.5 text-[#243B36]" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Technology Stack Filter */}
            <div className="space-y-2.5 border-t border-[#EAE4D9] pt-4">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6F68]">
                Technology
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => updateFilters({ technology: 'all' })}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    techParam === 'all'
                      ? 'bg-[#243B36] text-[#F7F4EF] border-[#243B36]'
                      : 'bg-[#F4EFE6] border-[#DDD7CE] text-[#243B36] hover:bg-[#EAE4D9]'
                  }`}
                >
                  All Tech
                </button>
                {TECH_OPTIONS.map((tech) => (
                  <button
                    key={tech}
                    onClick={() => updateFilters({ technology: tech })}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                      techParam.toLowerCase() === tech.toLowerCase()
                        ? 'bg-[#243B36] text-[#F7F4EF] border-[#243B36]'
                        : 'bg-[#F4EFE6] border-[#DDD7CE] text-[#243B36] hover:bg-[#EAE4D9]'
                    }`}
                  >
                    {tech}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty Filter */}
            <div className="space-y-2.5 border-t border-[#EAE4D9] pt-4">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6F68]">
                Difficulty Level
              </label>
              <div className="space-y-1">
                <button
                  onClick={() => updateFilters({ difficulty: 'all' })}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                    difficultyParam === 'all'
                      ? 'bg-[#F2EDE4] text-[#243B36]'
                      : 'text-[#525852] hover:bg-[#F7F4EF]'
                  }`}
                >
                  <span>All Levels</span>
                  {difficultyParam === 'all' && <Check className="w-3.5 h-3.5 text-[#243B36]" />}
                </button>
                {DIFFICULTY_OPTIONS.map((diff) => (
                  <button
                    key={diff}
                    onClick={() => updateFilters({ difficulty: diff })}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                      difficultyParam.toLowerCase() === diff.toLowerCase()
                        ? 'bg-[#F2EDE4] text-[#243B36]'
                        : 'text-[#525852] hover:bg-[#F7F4EF]'
                    }`}
                  >
                    <span>{diff}</span>
                    {difficultyParam.toLowerCase() === diff.toLowerCase() && <Check className="w-3.5 h-3.5 text-[#243B36]" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="space-y-2.5 border-t border-[#EAE4D9] pt-4">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6F68]">
                Price
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: 'All', val: 'all' },
                  { label: 'Free', val: 'free' },
                  { label: 'Paid', val: 'premium' },
                ].map((p) => (
                  <button
                    key={p.val}
                    onClick={() => updateFilters({ price: p.val })}
                    className={`py-1.5 text-center rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      priceParam === p.val
                        ? 'bg-[#243B36] text-[#F7F4EF] border-[#243B36]'
                        : 'bg-[#F4EFE6] border-[#DDD7CE] text-[#243B36] hover:bg-[#EAE4D9]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Results Area */}
          <main className="flex-1 space-y-6">
            {/* Top Toolbar (Active Chips & Sort) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
              {/* Active Filter Chips */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#6B6F68] font-medium">
                  {result?.total || 0} Projects Found
                </span>

                {keywordParam && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#F2EDE4] border border-[#DDD7CE] text-[#243B36] text-xs font-medium rounded-full">
                    <span>"{keywordParam}"</span>
                    <X
                      onClick={() => updateFilters({ keyword: '' })}
                      className="w-3.5 h-3.5 cursor-pointer hover:text-[#B04040]"
                    />
                  </span>
                )}

                {categoryParam !== 'all' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#F2EDE4] border border-[#DDD7CE] text-[#243B36] text-xs font-medium rounded-full">
                    <span>Category: {categoryParam}</span>
                    <X
                      onClick={() => updateFilters({ category: 'all' })}
                      className="w-3.5 h-3.5 cursor-pointer hover:text-[#B04040]"
                    />
                  </span>
                )}

                {techParam !== 'all' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#F2EDE4] border border-[#DDD7CE] text-[#243B36] text-xs font-medium rounded-full">
                    <span>Tech: {techParam}</span>
                    <X
                      onClick={() => updateFilters({ technology: 'all' })}
                      className="w-3.5 h-3.5 cursor-pointer hover:text-[#B04040]"
                    />
                  </span>
                )}
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#6B6F68]" />
                <span className="text-xs font-medium text-[#6B6F68]">Sort by:</span>
                <select
                  value={sortParam}
                  onChange={(e) => updateFilters({ sort: e.target.value })}
                  className="bg-[#F7F4EF] border border-[#DDD7CE] text-[#243B36] text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#243B36] font-medium cursor-pointer"
                >
                  <option value="newest">Newest First</option>
                  <option value="recommended">Recommended First</option>
                  <option value="popular">Popular First</option>
                  <option value="featured">Featured First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="rating_high">Highest Rated</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Results Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-72 bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl animate-pulse"></div>
                ))}
              </div>
            ) : !result || result.projects.length === 0 ? (
              /* Empty State */
              <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-12 text-center space-y-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                <div className="w-14 h-14 bg-[#F4EFE6] rounded-xl flex items-center justify-center mx-auto text-[#6B6F68]">
                  <Package className="w-7 h-7 text-[#243B36]" />
                </div>
                <h3 className="font-serif text-xl font-medium text-[#1A1D1A]">No Projects Found</h3>
                <div className="text-[#6B6F68] text-xs max-w-md mx-auto space-y-1">
                  <p>Try matching your search with:</p>
                  <ul className="text-xs text-[#6B6F68] space-y-0.5 pt-1">
                    <li>• Another academic category</li>
                    <li>• A broader technology keyword</li>
                    <li>• Removing specific filters</li>
                  </ul>
                </div>
                <button
                  onClick={clearAllFilters}
                  className="px-4 py-2 bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] rounded-lg text-xs font-medium transition-all inline-flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Search Filters</span>
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {result.projects.map((project) => (
                    <ProjectCard key={project._id} project={project} />
                  ))}
                </div>

                {result.projects.length < 4 && (
                  <div className="mt-8 py-4 text-center text-xs text-[#8A918A] font-medium border-t border-[#DDD7CE]">
                    End of search results for this criteria
                  </div>
                )}
              </>
            )}

            {/* Pagination Controls */}
            {result && result.pages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6">
                {Array.from({ length: result.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => updateFilters({ page: p.toString() })}
                    className={`w-9 h-9 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      p === result.currentPage
                        ? 'bg-[#243B36] text-[#F7F4EF] shadow-xs'
                        : 'bg-[#FFFCF8] border border-[#DDD7CE] text-[#243B36] hover:bg-[#F2EDE4]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
