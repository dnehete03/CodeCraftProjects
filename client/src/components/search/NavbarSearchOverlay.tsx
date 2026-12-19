import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  TrendingUp,
  History,
  Sparkles,
  ArrowRight,
  Code2,
  Command,
  Mic,
  MicOff,
  CornerDownLeft,
} from 'lucide-react';
import { SearchAPI, type SearchSuggestionsResult } from '../../api/search.api';

interface NavbarSearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  searchBasePath?: string; // '/search' for guests, '/student/projects' for students
}

export const NavbarSearchOverlay: React.FC<NavbarSearchOverlayProps> = ({
  isOpen,
  onClose,
  searchBasePath = '/search',
}) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [keyword, setKeyword] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestionsResult | null>(null);
  const [recentSearches, setRecentSearches] = useState<Array<{ keyword: string }>>([]);
  const [trendingSearches, setTrendingSearches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const recognitionRef = useRef<any>(null);

  // Gather all navigable items for keyboard nav
  const getNavigableItems = useCallback((): Array<{ type: string; value: string; slug?: string }> => {
    const items: Array<{ type: string; value: string; slug?: string }> = [];

    if (keyword.trim() && suggestions) {
      suggestions.suggestions.forEach((s) => items.push({ type: 'suggestion', value: s }));
      suggestions.projects.forEach((p) => items.push({ type: 'project', value: p.title, slug: p.slug }));
    } else {
      recentSearches.slice(0, 8).forEach((r) => items.push({ type: 'recent', value: r.keyword }));
      trendingSearches.slice(0, 8).forEach((t) => items.push({ type: 'trending', value: t }));
    }
    return items;
  }, [keyword, suggestions, recentSearches, trendingSearches]);

  // Focus input when overlay opens
  useEffect(() => {
    if (isOpen) {
      setKeyword('');
      setSuggestions(null);
      setActiveIndex(-1);
      fetchHistoryAndTrending();
      // Small delay to wait for animation
      const timer = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    } else {
      // Stop voice search when overlay closes
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
      }
    }
  }, [isOpen]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const fetchHistoryAndTrending = async () => {
    try {
      const [recent, trending] = await Promise.all([
        SearchAPI.getRecentSearches().catch(() => []),
        SearchAPI.getTrendingSearches().catch(() => []),
      ]);
      setRecentSearches(recent);
      setTrendingSearches(trending);
    } catch {
      // Ignore
    }
  };

  // Debounced suggestions
  useEffect(() => {
    if (!keyword.trim()) {
      setSuggestions(null);
      setIsLoading(false);
      setActiveIndex(-1);
      return;
    }

    setIsLoading(true);
    setActiveIndex(-1);
    const timer = setTimeout(async () => {
      try {
        const res = await SearchAPI.getSuggestions(keyword);
        setSuggestions(res);
      } catch {
        setSuggestions(null);
      } finally {
        setIsLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [keyword]);

  // Handle search submit
  const handleSearch = (searchKeyword: string) => {
    const trimmed = searchKeyword.trim();
    if (!trimmed) return;

    SearchAPI.saveRecentSearch(trimmed).catch(() => {});
    onClose();

    if (searchBasePath === '/student/projects') {
      navigate(`/student/projects?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(`/search?keyword=${encodeURIComponent(trimmed)}`);
    }
  };

  // Navigate to project detail
  const handleProjectClick = (slug: string) => {
    onClose();
    navigate(`/projects/${slug}`);
  };

  // Clear recent search
  const handleClearRecent = async (e: React.MouseEvent, itemKeyword?: string) => {
    e.stopPropagation();
    try {
      await SearchAPI.clearRecentSearches(itemKeyword);
      if (itemKeyword) {
        setRecentSearches((prev) => prev.filter((i) => i.keyword !== itemKeyword));
      } else {
        setRecentSearches([]);
      }
    } catch {
      // Ignore
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    const items = getNavigableItems();

    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < items.length) {
        const item = items[activeIndex];
        if (item.type === 'project' && item.slug) {
          handleProjectClick(item.slug);
        } else {
          handleSearch(item.value);
        }
      } else {
        handleSearch(keyword);
      }
      return;
    }
  };

  // Voice search
  const toggleVoiceSearch = () => {
    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((res: any) => res[0].transcript)
          .join('');
        setKeyword(transcript);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const hasSuggestionContent =
    suggestions &&
    (suggestions.suggestions.length > 0 || suggestions.projects.length > 0);

  const hasIdleContent = recentSearches.length > 0 || trendingSearches.length > 0;
  const showDropdown = keyword.trim() ? hasSuggestionContent : hasIdleContent;

  // Track cumulative index for highlighting
  let cumulativeIdx = 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Overlay Container */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="fixed inset-x-0 top-0 z-[1000] flex justify-center pt-[10vh] px-4"
          >
            <div
              ref={containerRef}
              className="w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Search Input Card */}
              <div className="relative bg-[#FFFCF8] rounded-xl shadow-2xl shadow-black/20 border border-[#DDD7CE] overflow-hidden">
                {/* Input Area */}
                <div className="flex items-center gap-3 px-5 py-4 border-b border-[#EAE4D9]">
                  <Search
                    className={`w-5 h-5 shrink-0 transition-colors ${
                      isLoading
                        ? 'text-[#C87941] animate-pulse'
                        : 'text-[#8A918A]'
                    }`}
                  />
                  <input
                    ref={inputRef}
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search projects, technologies, categories..."
                    className="flex-1 bg-transparent text-base text-[#1A1D1A] placeholder-[#8A918A] focus:outline-none"
                    autoComplete="off"
                    spellCheck={false}
                  />

                  {/* Voice Search */}
                  <button
                    type="button"
                    onClick={toggleVoiceSearch}
                    title={isListening ? 'Stop listening' : 'Voice search'}
                    className={`p-1.5 rounded-lg transition-all shrink-0 ${
                      isListening
                        ? 'bg-rose-100 text-rose-600 animate-pulse'
                        : 'text-[#8A918A] hover:text-[#243B36] hover:bg-[#F2EDE4]'
                    }`}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>

                  {/* Clear / Close */}
                  {keyword ? (
                    <button
                      type="button"
                      onClick={() => setKeyword('')}
                      className="p-1.5 rounded-lg text-[#8A918A] hover:text-[#243B36] hover:bg-[#F2EDE4] transition-colors shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-[#6B6F68] bg-[#F2EDE4] border border-[#DDD7CE] hover:bg-[#EAE4D9] transition-colors shrink-0"
                    >
                      ESC
                    </button>
                  )}
                </div>

                {/* Results Area */}
                {showDropdown && (
                  <div className="max-h-[60vh] overflow-y-auto overscroll-contain">
                    {/* === SUGGESTION MODE (user is typing) === */}
                    {keyword.trim() && suggestions && (
                      <div className="p-2">
                        {/* Keyword Suggestions */}
                        {suggestions.suggestions.length > 0 && (
                          <div className="mb-1">
                            <div className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-[#6B6F68] uppercase flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-[#C87941]" />
                              Suggestions
                            </div>
                            <div className="space-y-0.5">
                              {suggestions.suggestions.map((term, i) => {
                                const idx = cumulativeIdx++;
                                return (
                                  <button
                                    key={`sug-${i}`}
                                    onClick={() => handleSearch(term)}
                                    className={`w-full text-left px-3 py-2 text-sm rounded-lg flex items-center justify-between group transition-colors ${
                                      activeIndex === idx
                                        ? 'bg-[#F2EDE4] text-[#243B36] font-medium'
                                        : 'text-[#2C312C] hover:bg-[#F7F4EF]'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <Search className="w-3.5 h-3.5 text-[#8A918A] shrink-0" />
                                      <span className="truncate">{term}</span>
                                    </div>
                                    <ArrowRight className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                                      activeIndex === idx ? 'opacity-100 text-[#C87941]' : 'opacity-0 group-hover:opacity-100 text-[#8A918A]'
                                    }`} />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Matching Projects */}
                        {suggestions.projects && suggestions.projects.length > 0 && (
                          <div className="mt-1 pt-2 border-t border-[#EAE4D9]">
                            <div className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-[#6B6F68] uppercase flex items-center gap-1.5">
                              <Code2 className="w-3.5 h-3.5 text-[#243B36]" />
                              Projects
                            </div>
                            <div className="space-y-0.5">
                              {suggestions.projects.map((proj) => {
                                const idx = cumulativeIdx++;
                                return (
                                  <button
                                    key={proj._id}
                                    onClick={() => handleProjectClick(proj.slug)}
                                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-3 group transition-colors ${
                                      activeIndex === idx
                                        ? 'bg-[#F2EDE4]'
                                        : 'hover:bg-[#F7F4EF]'
                                    }`}
                                  >
                                    <img
                                      src={proj.thumbnail || '/placeholder-project.png'}
                                      alt={proj.title}
                                      className="w-9 h-9 object-cover rounded-md shrink-0 border border-[#DDD7CE]"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <h4 className="text-sm font-medium text-[#1A1D1A] truncate font-serif">
                                        {proj.title}
                                      </h4>
                                      <p className="text-xs text-[#6B6F68] flex items-center gap-1.5 mt-0.5">
                                        <span className="text-[#243B36] font-semibold">
                                          ₹{proj.price}
                                        </span>
                                        {proj.category?.name && (
                                          <>
                                            <span>·</span>
                                            <span>{proj.category.name}</span>
                                          </>
                                        )}
                                      </p>
                                    </div>
                                    <ArrowRight className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                                      activeIndex === idx ? 'opacity-100 text-[#C87941]' : 'opacity-0 group-hover:opacity-100 text-[#8A918A]'
                                    }`} />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* View All Results CTA */}
                        <div className="mt-2 pt-2 border-t border-[#EAE4D9] px-2 pb-1">
                          <button
                            onClick={() => handleSearch(keyword)}
                            className="w-full flex items-center justify-center gap-2 py-2 text-sm font-medium text-[#243B36] hover:bg-[#F2EDE4] rounded-lg transition-colors cursor-pointer"
                          >
                            <span>View all results for "{keyword.trim()}"</span>
                            <ArrowRight className="w-4 h-4 text-[#C87941]" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* === IDLE MODE (empty input) === */}
                    {!keyword.trim() && (
                      <div className="p-2">
                        {/* Recent Searches */}
                        {recentSearches.length > 0 && (
                          <div className="mb-2">
                            <div className="flex items-center justify-between px-3 py-1.5">
                              <div className="text-[11px] font-semibold tracking-wider text-[#6B6F68] uppercase flex items-center gap-1.5">
                                <History className="w-3.5 h-3.5 text-[#C87941]" />
                                Recent Searches
                              </div>
                              <button
                                onClick={(e) => handleClearRecent(e)}
                                className="text-[11px] text-[#8A918A] hover:text-[#B04040] transition-colors font-medium cursor-pointer"
                              >
                                Clear All
                              </button>
                            </div>
                            <div className="space-y-0.5">
                              {recentSearches.slice(0, 6).map((item, i) => {
                                const idx = cumulativeIdx++;
                                return (
                                  <div
                                    key={`recent-${i}`}
                                    onClick={() => handleSearch(item.keyword)}
                                    className={`flex items-center justify-between px-3 py-2 rounded-lg group cursor-pointer transition-colors ${
                                      activeIndex === idx
                                        ? 'bg-[#F2EDE4] text-[#243B36]'
                                        : 'text-[#4A4F4A] hover:bg-[#F7F4EF]'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <History className="w-3.5 h-3.5 text-[#8A918A] shrink-0" />
                                      <span className="text-sm truncate">{item.keyword}</span>
                                    </div>
                                    <X
                                      onClick={(e) => handleClearRecent(e, item.keyword)}
                                      className="w-3.5 h-3.5 text-[#8A918A] hover:text-[#B04040] opacity-0 group-hover:opacity-100 transition-all shrink-0 cursor-pointer"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Trending Searches */}
                        {trendingSearches.length > 0 && (
                          <div className={recentSearches.length > 0 ? 'pt-2 border-t border-[#EAE4D9]' : ''}>
                            <div className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-[#6B6F68] uppercase flex items-center gap-1.5">
                              <TrendingUp className="w-3.5 h-3.5 text-[#C87941]" />
                              Trending
                            </div>
                            <div className="flex flex-wrap gap-1.5 px-3 py-1.5">
                              {trendingSearches.slice(0, 8).map((term, i) => {
                                const idx = cumulativeIdx++;
                                return (
                                  <button
                                    key={`trend-${i}`}
                                    onClick={() => handleSearch(term)}
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                                      activeIndex === idx
                                        ? 'bg-[#243B36] text-[#F7F4EF] border border-[#243B36]'
                                        : 'bg-[#F4EFE6] text-[#243B36] border border-[#DDD7CE] hover:bg-[#EAE4D9]'
                                    }`}
                                  >
                                    <TrendingUp className="w-3 h-3 text-[#C87941]" />
                                    {term}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Footer Hint Bar */}
                <div className="flex items-center justify-between px-5 py-2.5 border-t border-[#EAE4D9] bg-[#F7F4EF]">
                  <div className="flex items-center gap-4 text-[11px] text-[#6B6F68]">
                    <span className="flex items-center gap-1">
                      <CornerDownLeft className="w-3 h-3 text-[#8A918A]" />
                      Search
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="text-[10px]">↑↓</span>
                      Navigate
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="font-mono text-[10px] px-1 py-0.5 bg-[#EAE4D9] border border-[#DDD7CE] rounded">ESC</span>
                      Close
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-[#6B6F68]">
                    <Command className="w-3 h-3" />
                    <span>K</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NavbarSearchOverlay;
