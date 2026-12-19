import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Mic,
  MicOff,
  X,
  TrendingUp,
  History,
  Sparkles,
  ArrowRight,
  Code2,
  FolderKanban,
  Star,
} from 'lucide-react';
import { SearchAPI, type SearchSuggestionsResult } from '../../api/search.api';


interface SearchBarProps {
  initialValue?: string;
  onSearchSubmit?: (keyword: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  initialValue = '',
  onSearchSubmit,
  placeholder = 'Search React, AI, Fullstack Projects, Node.js...',
  className = '',
}) => {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState(initialValue);
  const [suggestions, setSuggestions] = useState<SearchSuggestionsResult | null>(null);
  const [recentSearches, setRecentSearches] = useState<Array<{ keyword: string }>>([]);
  const [trendingSearches, setTrendingSearches] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Sync initial value
  useEffect(() => {
    setKeyword(initialValue);
  }, [initialValue]);

  // Load recent & trending on focus/mount
  useEffect(() => {
    fetchHistoryAndTrending();
  }, []);

  const fetchHistoryAndTrending = async () => {
    try {
      const [recent, trending] = await Promise.all([
        SearchAPI.getRecentSearches().catch(() => []),
        SearchAPI.getTrendingSearches().catch(() => []),
      ]);
      setRecentSearches(recent);
      setTrendingSearches(trending);
    } catch (e) {
      // Ignore fallback
    }
  };

  // Debounced auto-suggestions
  useEffect(() => {
    if (!keyword.trim()) {
      setSuggestions(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await SearchAPI.getSuggestions(keyword);
        setSuggestions(res);
      } catch (e) {
        setSuggestions(null);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [keyword]);

  // Outside click listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Voice Search Architecture (Web Speech API)
  const toggleVoiceSearch = () => {
    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Voice search is not supported in your browser. Please type your search query.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((res: any) => res[0].transcript)
          .join('');
        setKeyword(transcript);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      setIsListening(false);
    }
  };

  const handleSearch = (searchKeyword: string) => {
    const trimmed = searchKeyword.trim();
    if (!trimmed) return;

    setIsOpen(false);
    SearchAPI.saveRecentSearch(trimmed).catch(() => {});

    if (onSearchSubmit) {
      onSearchSubmit(trimmed);
    } else {
      navigate(`/search?keyword=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleClearHistory = async (e: React.MouseEvent, itemKeyword?: string) => {
    e.stopPropagation();
    try {
      await SearchAPI.clearRecentSearches(itemKeyword);
      if (itemKeyword) {
        setRecentSearches((prev) => prev.filter((i) => i.keyword !== itemKeyword));
      } else {
        setRecentSearches([]);
      }
    } catch (e) {}
  };

  return (
    <div ref={containerRef} className={`relative w-full z-40 ${className}`}>
      {/* Search Input Container */}
      <div
        className={`relative flex items-center bg-slate-900/90 dark:bg-slate-900/90 backdrop-blur-xl border ${
          isOpen
            ? 'border-indigo-500/80 shadow-lg shadow-indigo-500/10 ring-2 ring-indigo-500/20'
            : 'border-slate-800 hover:border-slate-700'
        } rounded-2xl transition-all duration-300 overflow-hidden`}
      >
        <div className="pl-4 pr-2 text-indigo-400">
          <Search className={`w-5 h-5 ${isLoading ? 'animate-pulse text-indigo-300' : ''}`} />
        </div>

        <input
          type="text"
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            setIsOpen(true);
            fetchHistoryAndTrending();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleSearch(keyword);
            }
          }}
          placeholder={placeholder}
          className="w-full py-3.5 px-2 bg-transparent text-slate-100 placeholder-slate-400 text-sm md:text-base focus:outline-none"
        />

        {/* Clear Button */}
        {keyword && (
          <button
            type="button"
            onClick={() => setKeyword('')}
            className="p-1.5 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Voice Search Button */}
        <button
          type="button"
          onClick={toggleVoiceSearch}
          title={isListening ? 'Stop listening' : 'Voice Search'}
          className={`p-2.5 mr-1.5 rounded-xl transition-all ${
            isListening
              ? 'bg-rose-500/20 text-rose-400 animate-bounce ring-2 ring-rose-500/50'
              : 'text-slate-400 hover:text-indigo-400 hover:bg-slate-800/80'
          }`}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Submit Search Button */}
        <button
          type="button"
          onClick={() => handleSearch(keyword)}
          className="mr-1 px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-sm font-medium shadow-md shadow-indigo-600/30 transition-all flex items-center gap-1.5 shrink-0"
        >
          <span>Search</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Auto Suggestions & History Dropdown */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-slate-900/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200 divide-y divide-slate-800/60">
          {/* 1. Live Match Suggestions */}
          {suggestions && (
            <div className="p-3">
              <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase px-3 py-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                AI Smart Suggestions
              </div>

              {/* Keyword Terms */}
              <div className="mt-1 space-y-0.5">
                {suggestions.suggestions.map((term, index) => (
                  <button
                    key={index}
                    onClick={() => handleSearch(term)}
                    className="w-full text-left px-3 py-2 text-sm text-slate-200 hover:bg-indigo-600/10 hover:text-indigo-300 rounded-xl flex items-center justify-between group transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Search className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" />
                      <span>{term}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-indigo-400 transition-opacity" />
                  </button>
                ))}
              </div>

              {/* Matching Projects Quick Previews */}
              {suggestions.projects && suggestions.projects.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-800/80">
                  <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase px-3 py-1 flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                    Matching Projects
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1 px-1">
                    {suggestions.projects.map((proj) => (
                      <div
                        key={proj._id}
                        onClick={() => {
                          setIsOpen(false);
                          navigate(`/projects/${proj.slug}`);
                        }}
                        className="flex items-center gap-3 p-2 bg-slate-800/40 hover:bg-slate-800/90 border border-slate-800/80 hover:border-indigo-500/40 rounded-xl cursor-pointer transition-all"
                      >
                        <img
                          src={proj.thumbnail || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=120&q=80'}
                          alt={proj.title}
                          className="w-10 h-10 object-cover rounded-lg shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-semibold text-slate-200 truncate">{proj.title}</h4>
                          <p className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                            <span className="text-indigo-400 font-medium">₹{proj.price}</span>
                            <span>•</span>
                            <span>{proj.category?.name || 'Project'}</span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. Recent Searches Section */}
          {!keyword.trim() && recentSearches.length > 0 && (
            <div className="p-3">
              <div className="flex items-center justify-between px-3 py-1 mb-1">
                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-amber-400" />
                  Recent Searches
                </div>
                <button
                  onClick={(e) => handleClearHistory(e)}
                  className="text-xs text-slate-500 hover:text-rose-400 transition-colors"
                >
                  Clear All
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 px-2 py-1">
                {recentSearches.slice(0, 10).map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSearch(item.keyword)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/60 hover:bg-indigo-600/20 hover:border-indigo-500/40 border border-slate-700/60 rounded-xl text-xs text-slate-300 cursor-pointer transition-all group"
                  >
                    <span>{item.keyword}</span>
                    <X
                      onClick={(e) => handleClearHistory(e, item.keyword)}
                      className="w-3 h-3 text-slate-500 hover:text-rose-400 transition-colors"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Trending Searches Pills */}
          {!keyword.trim() && trendingSearches.length > 0 && (
            <div className="p-3">
              <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase px-3 py-1 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-rose-400" />
                Trending Searches
              </div>

              <div className="flex flex-wrap gap-1.5 px-2 py-1.5">
                {trendingSearches.map((term, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSearch(term)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 rounded-xl text-xs font-medium text-indigo-300 transition-all hover:scale-[1.02]"
                  >
                    <TrendingUp className="w-3 h-3 text-indigo-400" />
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
