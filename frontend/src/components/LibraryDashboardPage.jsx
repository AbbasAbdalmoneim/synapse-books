import React, { useState, useEffect, useRef } from 'react';
import { apiFetch, toAbsoluteUrl } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { 
  Zap, 
  Search, 
  Sparkles, 
  Filter, 
  Book, 
  Star, 
  ArrowRight, 
  Palette, 
  Server, 
  Brain, 
  Code2, 
  Home, 
  ChartLine, 
  Users, 
  Settings, 
  ChevronUp, 
  ChevronLeft,
  ChevronRight,
  Menu,
  Clock,
  BookOpen,
  LayoutGrid,
  List,
  ShieldAlert,
  Database,
  Calculator
} from 'lucide-react';

const topicOptions = [
  { value: '', label: 'Topic: All' },
  { value: 'UI/UX', label: 'UI/UX' },
  { value: 'Cyber Security', label: 'Cyber' },
  { value: 'Data', label: 'Data' },
  { value: 'ML', label: 'ML' },
  { value: 'AI', label: 'AI' },
  { value: 'Web', label: 'Web' },
  { value: 'Mobile', label: 'Mobile' },
  { value: 'Math', label: 'Math' }
];

const levelOptions = [
  { value: '', label: 'Level: All' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' }
];

const sortOptions = [
  { value: 'title-asc', label: 'Sort: Title (A-Z)' },
  { value: 'title-desc', label: 'Sort: Title (Z-A)' },
  { value: 'pages-asc', label: 'Sort: Pages (Short)' },
  { value: 'pages-desc', label: 'Sort: Pages (Long)' },
  { value: 'difficulty-asc', label: 'Sort: Easy first' },
  { value: 'difficulty-desc', label: 'Sort: Hard first' },
  { value: 'rating-desc', label: 'Sort: Top Rated' },
  { value: 'rating-asc', label: 'Sort: Lowest Rated' },
];

const CustomSelect = ({ value, onChange, options, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2.5 md:py-3 bg-bg2 hover:bg-bg3 border border-border rounded-xl text-xs md:text-sm font-bold text-text hover:border-accent/40 focus:border-accent focus:ring-4 focus:ring-accent/10 focus:outline-none transition-all duration-200 cursor-pointer shadow-sm flex items-center gap-6 min-w-[140px] justify-between hover:scale-[1.01]"
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        <i className={`fa-solid fa-chevron-down text-[10px] text-text3 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-full min-w-[180px] bg-bg2/95 backdrop-blur-xl border border-border rounded-2xl shadow-xl z-50 overflow-hidden py-1.5 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-border">
            {options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 text-xs md:text-sm transition-colors duration-150 font-bold flex items-center justify-between cursor-pointer
                  ${value === opt.value 
                    ? 'bg-accent-soft text-accent' 
                    : 'text-text2 hover:bg-bg hover:text-text'
                  }`}
              >
                <span>{opt.label}</span>
                {value === opt.value && <i className="fa-solid fa-check text-xs text-accent" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const LibraryDashboardPage = ({ onNavigate, onBookSelect, onTopicSelect, onNotify }) => {
  const { user, isAuthenticated } = useAuth();
  const { toggleNotifications, notifUnreadCount, setPanelPosition, setTriggerEl } = useNotifications();
  const notifBtnRef = useRef(null);

  const [books, setBooks] = useState([]);
  const [userBooks, setUserBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list');
  const [visibleCount, setVisibleCount] = useState(20);

  const [topicFilter, setTopicFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const [librarySearch, setLibrarySearch] = useState('');
  const [sortOption, setSortOption] = useState('title-asc');

  const [forYouBooks, setForYouBooks] = useState([]);
  const [marqueePaused, setMarqueePaused] = useState(false);

  const desktopScrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    const handleDesktopScroll = () => {
      if (desktopScrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = desktopScrollRef.current;
        setCanScrollLeft(scrollLeft > 0);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
      }
    };
    const ref = desktopScrollRef.current;
    if (ref) {
      ref.addEventListener('scroll', handleDesktopScroll);
      handleDesktopScroll();
      window.addEventListener('resize', handleDesktopScroll);
      return () => {
        ref.removeEventListener('scroll', handleDesktopScroll);
        window.removeEventListener('resize', handleDesktopScroll);
      };
    }
  }, [forYouBooks]);

  const handleMarqueeTouchStart = () => { setMarqueePaused(true); };
  const handleMarqueeTouchEnd = () => { setTimeout(() => setMarqueePaused(false), 2000); };
  const handleMarqueeMouseEnter = () => { setMarqueePaused(true); };
  const handleMarqueeMouseLeave = () => { setMarqueePaused(false); };

  const filteredBooks = books.filter(b =>
    !librarySearch.trim() || b.title.toLowerCase().includes(librarySearch.toLowerCase())
  ).sort((a, b) => {
    switch (sortOption) {
      case 'title-asc': return a.title.localeCompare(b.title);
      case 'title-desc': return b.title.localeCompare(a.title);
      case 'pages-asc': return (a.total_pages || 0) - (b.total_pages || 0);
      case 'pages-desc': return (b.total_pages || 0) - (a.total_pages || 0);
      case 'difficulty-asc': {
        const diffRank = { 'beginner': 1, 'intermediate': 2, 'advanced': 3 };
        return (diffRank[a.difficulty_level] || 0) - (diffRank[b.difficulty_level] || 0);
      }
      case 'difficulty-desc': {
        const diffRank = { 'beginner': 1, 'intermediate': 2, 'advanced': 3 };
        return (diffRank[b.difficulty_level] || 0) - (diffRank[a.difficulty_level] || 0);
      }
      case 'rating-desc': return (b.avg_rating || 0) - (a.avg_rating || 0);
      case 'rating-asc': return (a.avg_rating || 0) - (b.avg_rating || 0);
      default: return 0;
    }
  });

  useEffect(() => {
    let url = '/api/books?limit=1000';
    if (topicFilter) url += `&genre=${encodeURIComponent(topicFilter)}`;
    if (levelFilter) url += `&difficulty=${encodeURIComponent(levelFilter)}`;

    setIsLoading(true);
    apiFetch(url)
      .then(res => res.json())
      .then(data => {
        setBooks(data.books || []);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Error fetching books:', err);
        setIsLoading(false);
      });

    if (isAuthenticated) {
      apiFetch('/api/progress/dashboard')
        .then(res => res.json())
        .then(data => {
          if (data.books) {
            setUserBooks(data.books.filter(b => b && b.books));
          }
        })
        .catch(err => console.error('Error fetching user books:', err));

      apiFetch('/api/books/for-you')
        .then(res => res.json())
        .then(data => setForYouBooks(data.books || []))
        .catch(console.error);
    }
  }, [topicFilter, levelFilter, isAuthenticated]);

  const handleSearch = () => {
    if (!searchInput.trim()) {
      setSearchQuery('');
      setSearchResults([]);
      return;
    }
    setSearchQuery(searchInput);
    setIsSearching(true);
    apiFetch(`/api/search?q=${encodeURIComponent(searchInput)}&limit=20`)
      .then(res => res.json())
      .then(data => {
        setSearchResults(data.results || []);
        setIsSearching(false);
      })
      .catch(err => {
        console.error(err);
        setIsSearching(false);
      });
  };

  return (
    <>
      <div className="flex-1 flex flex-col min-h-screen">
        <style>{`
          @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
          .marquee-track { animation: marquee 50s linear infinite; will-change: transform; }
          .marquee-track:hover { animation-play-state: paused; }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>
        {/* Top Header Bar */}
        <header className="bg-bg2/80 backdrop-blur-md border-b border-border sticky top-0 z-40 transition-colors duration-300">
          <div className="px-4 md:px-8 lg:px-12 h-20 flex items-center justify-between">
            <div className="flex items-center gap-4 overflow-hidden">
              <div>
                <h1 className="text-xl md:text-2xl font-display font-bold text-text truncate">Library & AI Search</h1>
                <p className="text-[10px] md:text-xs text-text3 font-medium truncate">Discover knowledge with semantic AI search</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <button
                    ref={(el) => { notifBtnRef.current = el; setTriggerEl(el); }}
                    onClick={() => {
                      const rect = notifBtnRef.current?.getBoundingClientRect();
                      if (rect) {
                        setPanelPosition({
                          top: rect.bottom + 8,
                          right: window.innerWidth - rect.right,
                        });
                      }
                      toggleNotifications();
                    }}
                    className="relative w-10 h-10 flex items-center justify-center text-text2 hover:bg-bg3 rounded-xl transition-all"
                  >
                    <i className="fa-solid fa-bell text-text2 text-lg"></i>
                    {notifUnreadCount > 0 && (
                      <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-bg2"></span>
                    )}
                  </button>

                  {user?.avatar_url ? (
                    <img src={toAbsoluteUrl(user.avatar_url)} alt="User" className="w-10 h-10 rounded-full shadow-sm lg:hidden object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center lg:hidden">
                      <span className="text-accent font-bold text-sm">{user?.full_name?.[0]?.toUpperCase() || '?'}</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center lg:hidden">
                  <span className="text-accent font-bold text-sm">?</span>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* AI Search Section */}
        <section className="px-4 md:px-8 lg:px-12 pt-6 md:pt-8 pb-6">
          <div className="max-w-5xl mx-auto">
            <div className="bg-bg2/80 backdrop-blur-xl rounded-2xl md:rounded-3xl p-6 md:p-8 border border-border shadow-xl shadow-purple-500/5 mb-8">
              <div className="flex items-center gap-4 mb-6 md:mb-8">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-500/20 shrink-0">
                  <Sparkles className="w-5 h-5 md:w-6 md:h-6 text-white" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg md:text-xl font-display font-bold text-text leading-tight truncate">AI-Powered Semantic Search</h2>
                  <p className="text-xs md:text-sm text-text3 truncate">Ask anything and get intelligent answers</p>
                </div>
              </div>
              <div className="relative">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-bg border-2 border-border rounded-xl md:rounded-2xl p-2 md:px-6 md:py-5 focus-within:border-purple-300 focus-within:bg-bg2 transition-all">
                  <div className="flex items-center gap-3 flex-1 min-w-0 px-2 sm:px-0">
                    <Sparkles className="w-5 h-5 md:w-6 md:h-6 text-purple-600 shrink-0" />
                    <input 
                      type="text" 
                      placeholder="Ask anything..." 
                      value={searchInput}
                      onChange={e => {
                        setSearchInput(e.target.value);
                        if (!e.target.value.trim()) {
                          setSearchQuery('');
                          setSearchResults([]);
                        }
                      }}
                      onKeyDown={e => e.key === 'Enter' && handleSearch()}
                      className="flex-1 min-w-0 bg-transparent text-text text-base md:text-lg font-medium placeholder:text-text3 focus:outline-none py-2 md:py-0"
                    />
                  </div>
                  <button onClick={handleSearch} disabled={isSearching} className="shrink-0 w-full sm:w-auto px-6 md:px-8 py-2.5 md:py-3 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-lg md:rounded-xl font-bold text-white shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all disabled:opacity-50">
                    {isSearching ? '...' : 'Search'}
                  </button>
                </div>
              </div>
            </div>

            {/* Search Results Section */}
            {searchQuery && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-display font-bold text-text flex items-center gap-2">
                  <Search className="w-5 h-5 text-cyan-600" />
                  AI Results for: <span className="text-purple-700 italic">"{searchQuery}"</span>
                </h3>
                <span className="text-xs font-bold text-text3 uppercase tracking-widest">{searchResults.length} results found</span>
              </div>

              <div className="space-y-6">
                {isSearching ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                    <p className="text-text2">Analyzing semantic vectors...</p>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-text2">No relevant semantic results found.</p>
                  </div>
                ) : searchResults.map((result, idx) => (
                  <div key={idx} onClick={() => onBookSelect && onBookSelect(result.book_id)} className="bg-bg2 rounded-3xl p-8 border border-border hover:border-purple-300 hover:shadow-2xl hover:shadow-purple-500/5 transition-all group cursor-pointer">
                    <div className="flex flex-col md:flex-row gap-8">
                      <div className="shrink-0 flex justify-center">
                        <div className={`w-32 h-44 rounded-2xl overflow-hidden shadow-xl bg-gradient-to-br from-purple-500/10 to-cyan-500/5 flex items-center justify-center border border-border group-hover:scale-105 transition-transform duration-500`}>
                          <div className="text-center p-4">
                            <BookOpen className="w-12 h-12 text-purple-600 mb-2 mx-auto" />
                            <p className="text-[10px] font-bold text-text2 uppercase leading-tight line-clamp-2">{result.book_title}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="mb-6">
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <h4 className="text-2xl font-display font-bold text-text break-words line-clamp-2" title={result.book_title}>{result.book_title}</h4>
                            <span className={`px-2.5 py-1 bg-accent-soft text-purple-700 border-accent/20 rounded-lg text-[10px] font-bold border uppercase tracking-wider`}>
                              {result.score} Score
                            </span>
                          </div>
                          <p className="text-cyan-600 font-bold text-sm mb-3 uppercase tracking-tight">{result.chapter || 'Content Match'}</p>
                          <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-text3 uppercase tracking-tighter">
                            <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {result.author || 'Unknown Author'}</span>
                          </div>
                        </div>

                        <div className="bg-bg rounded-2xl p-6 border border-border mb-6 relative">
                          <Sparkles className="w-4 h-4 text-purple-600 absolute -top-2 -left-2 bg-bg2 rounded-full p-0.5" />
                          <p className="text-text2 leading-relaxed text-base italic">
                            {result.text}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-6 text-[10px] font-bold text-text3 uppercase tracking-widest">
                            <span className="flex items-center gap-2"><BookOpen className="w-3.5 h-3.5" /> Page {result.page || '?'}</span>
                          </div>
                          <button className="px-6 py-3 bg-text text-bg rounded-xl font-bold text-sm hover:bg-purple-700 hover:text-white transition-all flex items-center gap-2 shadow-lg">
                            Open Chapter
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}
          </div>
        </section>

        {/* User Books Section */}
        {isAuthenticated && (
        <section className="px-6 lg:px-12 pb-6">
          <div className="max-w-5xl mx-auto">
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h2 className="font-display font-bold text-xl md:text-2xl text-text">Your Books</h2>
                <button onClick={() => onNavigate('Your Library')} className="text-xs md:text-sm font-semibold text-purple-600 hover:text-purple-700 transition-colors">
                  View All
                </button>
              </div>
              {userBooks.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                  {userBooks.map((b) => (
                    <div 
                      key={b.books.id} 
                      onClick={() => onBookSelect(b.books.id)}
                      className="group cursor-pointer flex flex-col h-full"
                    >
                      <div className="w-full aspect-[2/3] rounded-xl md:rounded-2xl shadow-lg border border-border bg-bg2 overflow-hidden mb-3 md:mb-4 relative flex-shrink-0">
                        {b.books.cover_url ? (
                          <img src={b.books.cover_url} alt={b.books.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-purple-500/10 to-cyan-500/10 p-3 text-center">
                            <BookOpen className="w-6 h-6 md:w-8 md:h-8 text-purple-600/50 mb-2" />
                            <span className="text-[10px] md:text-xs font-bold text-text3 line-clamp-3">{b.books.title}</span>
                          </div>
                        )}
                        <div className="absolute top-2 right-2 bg-bg2/90 backdrop-blur-md px-1.5 py-0.5 md:px-2 md:py-1 rounded md:rounded-lg border border-border shadow-sm flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-[8px] md:text-[10px] font-bold text-purple-600 uppercase">Resume</span>
                        </div>
                      </div>
                      <h4 className="font-bold text-text mb-0.5 md:mb-1 line-clamp-1 md:line-clamp-2 text-xs md:text-sm leading-tight flex-1">{b.books.title}</h4>
                      <p className="text-[10px] md:text-xs font-medium text-text3 mb-2">{b.books.author || 'Unknown'}</p>
                      <div className="w-full bg-bg3 rounded-full h-1 md:h-1.5 mt-auto">
                        <div className="bg-gradient-to-r from-purple-500 to-cyan-500 h-1 md:h-1.5 rounded-full" style={{ width: `${Math.round((b.completion_pct || 0) * 100)}%` }}></div>
                      </div>
                      <p className="text-[8px] md:text-[10px] text-text3 mt-1.5 font-bold text-right">{Math.round((b.completion_pct || 0) * 100)}%</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-bg2/50 rounded-2xl border border-border flex flex-col items-center justify-center text-center py-8 md:py-12">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-bg3 flex items-center justify-center mb-3">
                    <Book className="w-5 h-5 md:w-6 md:h-6 text-text3" />
                  </div>
                  <h3 className="text-base md:text-lg font-bold text-text mb-1">No books added</h3>
                  <p className="text-xs md:text-sm text-text2">Explore the library below.</p>
                </div>
              )}
            </div>
          </div>
        </section>
        )}

        {/* Recommended For You Section */}
        {isAuthenticated && forYouBooks.length > 0 && (
        <section className="px-6 lg:px-12 pb-6">
          <div className="max-w-5xl mx-auto">
            <div className="mb-8">
              <h2 className="font-display font-bold text-xl md:text-2xl text-text mb-4 md:mb-6">Recommended For You</h2>
              
              {/* Mobile: marquee auto-scroll */}
              <div className="relative md:hidden">
                <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-bg2/40 to-transparent z-10 pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-bg2/40 to-transparent z-10 pointer-events-none" />
                <div
                  className={marqueePaused ? 'overflow-x-auto rounded-2xl' : 'overflow-hidden rounded-2xl'}
                  onTouchStart={handleMarqueeTouchStart}
                  onTouchEnd={handleMarqueeTouchEnd}
                  onMouseEnter={handleMarqueeMouseEnter}
                  onMouseLeave={handleMarqueeMouseLeave}
                >
                  {marqueePaused ? (
                    <div className="flex gap-4 pb-4">
                      {forYouBooks.map(sb => (
                        <div key={sb.id} onClick={() => onBookSelect && onBookSelect(sb.id)} className="w-32 shrink-0 cursor-pointer group">
                          <img src={sb.cover_url || 'https://storage.googleapis.com/uxpilot-auth.appspot.com/d722e93b80-e6e7bc4d29f5b76aef06.png'} alt={sb.title} className="w-full aspect-[2/3] object-cover rounded-xl shadow-md group-hover:shadow-lg transition-all mb-2 border border-border" />
                          <h4 className="font-bold text-xs text-text line-clamp-2 group-hover:text-accent transition-colors">{sb.title}</h4>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex gap-4 marquee-track" style={{ width: 'max-content' }}>
                      {[...forYouBooks, ...forYouBooks].map((sb, idx) => (
                        <div key={`fymob-${idx}`} onClick={() => onBookSelect && onBookSelect(sb.id)} className="w-32 shrink-0 cursor-pointer group">
                          <img src={sb.cover_url || 'https://storage.googleapis.com/uxpilot-auth.appspot.com/d722e93b80-e6e7bc4d29f5b76aef06.png'} alt={sb.title} className="w-full aspect-[2/3] object-cover rounded-xl shadow-md group-hover:shadow-lg transition-all mb-2 border border-border" />
                          <h4 className="font-bold text-xs text-text line-clamp-2 group-hover:text-accent transition-colors">{sb.title}</h4>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Desktop: arrow scroll */}
              <div className="hidden md:block relative group">
                {canScrollLeft && (
                  <div 
                    className="absolute left-0 top-0 bottom-6 w-24 bg-gradient-to-r from-bg2 via-bg2/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-start z-10 cursor-pointer"
                    onClick={() => desktopScrollRef.current.scrollBy({ left: -400, behavior: 'smooth' })}
                  >
                    <button className="w-10 h-10 ml-2 rounded-full bg-bg3/80 backdrop-blur border border-border shadow-lg flex items-center justify-center text-text hover:bg-bg hover:scale-110 transition-all pointer-events-auto">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  </div>
                )}
                
                <div ref={desktopScrollRef} className="flex gap-6 overflow-x-auto pb-4 hide-scrollbar snap-x snap-mandatory">
                  {forYouBooks.map(sb => (
                    <div key={sb.id} onClick={() => onBookSelect && onBookSelect(sb.id)} className="w-40 shrink-0 cursor-pointer group/card snap-start">
                      <img src={sb.cover_url || 'https://storage.googleapis.com/uxpilot-auth.appspot.com/d722e93b80-e6e7bc4d29f5b76aef06.png'} alt={sb.title} className="w-full aspect-[2/3] object-cover rounded-2xl shadow-md group-hover/card:shadow-xl transition-all mb-3 border border-border" />
                      <h4 className="font-bold text-sm text-text line-clamp-2 group-hover/card:text-accent transition-colors">{sb.title}</h4>
                    </div>
                  ))}
                </div>

                {canScrollRight && (
                  <div 
                    className="absolute right-0 top-0 bottom-6 w-24 bg-gradient-to-l from-bg2 via-bg2/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-end z-10 cursor-pointer"
                    onClick={() => desktopScrollRef.current.scrollBy({ left: 400, behavior: 'smooth' })}
                  >
                    <button className="w-10 h-10 mr-2 rounded-full bg-bg3/80 backdrop-blur border border-border shadow-lg flex items-center justify-center text-text hover:bg-bg hover:scale-110 transition-all pointer-events-auto">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* Filters Row */}
        <section className="px-4 md:px-8 lg:px-12 pb-6">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-8">
              <div className="flex items-center gap-2 px-4 py-2.5 md:py-3 bg-accent-soft rounded-xl text-xs font-black text-accent uppercase tracking-widest border border-accent/10">
                <Filter className="w-3.5 h-3.5 shrink-0" />
                <span>Filters</span>
              </div>
              <CustomSelect 
                value={topicFilter} 
                onChange={setTopicFilter} 
                options={topicOptions} 
                placeholder="Topic: All" 
              />
              <CustomSelect 
                value={levelFilter} 
                onChange={setLevelFilter} 
                options={levelOptions} 
                placeholder="Level: All" 
              />
              <CustomSelect 
                value={sortOption} 
                onChange={setSortOption} 
                options={sortOptions} 
                placeholder="Sort: Title (A-Z)" 
              />
              <button 
                onClick={() => { setTopicFilter(''); setLevelFilter(''); setSortOption('title-asc'); }} 
                className="px-4 py-2.5 md:py-3 text-text3 hover:text-red-500 hover:bg-red-500/10 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        </section>

        {/* Search Results Section */}
        {searchQuery && (
        <section className="px-4 md:px-8 lg:px-12 pb-12">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
              <h3 className="text-lg md:text-xl font-display font-bold text-text flex items-center gap-2">
                <Search className="w-5 h-5 text-cyan-600" />
                AI Semantic Results for: <span className="text-purple-700 italic">"{searchQuery}"</span>
              </h3>
              <span className="text-[10px] md:text-xs font-bold text-text3 uppercase tracking-widest">{searchResults.length} results found</span>
              <button onClick={() => { setSearchQuery(''); setSearchResults([]); setSearchInput(''); }} className="ml-4 text-text3 hover:text-red-500 transition-colors" title="Clear results">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className={searchResults.length > 0 ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" : ""}>
              {isSearching ? (
                <div className="text-center py-12 col-span-full">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p className="text-text2">Loading...</p>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="text-center py-12 col-span-full">
                  <p className="text-text2">No results found.</p>
                </div>
              ) : searchResults.map((result, idx) => (
                <div key={idx} onClick={() => onBookSelect && onBookSelect(result.book_id)} className="bg-bg2 rounded-3xl p-6 border border-border hover:border-purple-300 hover:shadow-2xl hover:shadow-purple-500/5 transition-all group cursor-pointer flex flex-col h-full">
                  {result.cover_url ? (
                    <div className="w-full aspect-[3/2] rounded-2xl overflow-hidden shadow-lg border border-border mb-5">
                      <img src={result.cover_url} alt={result.book_title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </div>
                  ) : (
                    <div className="w-full aspect-[3/2] rounded-2xl overflow-hidden shadow-lg border border-border mb-5 bg-gradient-to-br from-purple-500/10 to-cyan-500/5 flex items-center justify-center">
                      <BookOpen className="w-16 h-16 text-purple-600/30" />
                    </div>
                  )}
                  <h4 className="text-lg font-display font-bold text-text mb-1 line-clamp-2">{result.book_title}</h4>
                  <p className="text-sm font-medium text-text3 mb-2">{result.author || 'Unknown Author'}</p>
                  {result.difficulty_level && (
                    <span className="self-start px-2.5 py-1 bg-accent-soft text-purple-700 border-accent/20 rounded-lg text-[10px] font-bold border uppercase tracking-wider mb-3">
                      {result.difficulty_level}
                    </span>
                  )}
                  {result.description && (
                    <p className="text-sm text-text2 leading-relaxed line-clamp-3 mb-4 flex-1">{result.description}</p>
                  )}
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-border">
                    <span className="text-[10px] font-bold text-text3 uppercase tracking-widest">{result.total_pages || '?'} Pages</span>
                    {result.score && (
                      <span className="px-2 py-1 bg-cyan-500/10 text-cyan-600 rounded-lg text-[10px] font-bold">Score: {result.score}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        )}
        {/* Library Section */}
        <section className="px-4 md:px-8 lg:px-12 pb-12">
          <div className="max-w-5xl mx-auto">
            <div className="relative mb-4 md:mb-6">
              <div className="flex items-center gap-4 bg-bg2/80 border-2 border-border rounded-xl md:rounded-2xl px-4 md:px-6 py-2.5 md:py-3 focus-within:border-cyan-300 focus-within:bg-bg2 focus-within:shadow-xl focus-within:shadow-cyan-500/5 transition-all">
                <Search className="w-4 h-4 md:w-5 md:h-5 text-text3 shrink-0" />
                <input
                  type="text"
                  placeholder="Search books..."
                  value={librarySearch}
                  onChange={e => setLibrarySearch(e.target.value)}
                  className="flex-1 bg-transparent text-text text-sm md:text-base font-medium placeholder:text-text3 focus:outline-none"
                />
                {librarySearch && (
                  <button onClick={() => setLibrarySearch('')} className="text-text3 hover:text-red-500 transition-colors">
                    <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between mb-6 md:mb-8">
              <h3 className="text-lg md:text-xl font-display font-bold text-text flex items-center gap-2">
                <Book className="w-5 h-5 text-cyan-600" />
                Library Collection
              </h3>
              <div className="flex items-center gap-3 md:gap-4">
                <span className="text-[10px] md:text-xs font-bold text-text3 uppercase tracking-widest hidden sm:block">{filteredBooks.length} {filteredBooks.length === 1 ? 'book' : 'books'}</span>
                <div className="flex items-center bg-bg3 rounded-lg md:rounded-xl p-1">
                  <button onClick={() => setViewMode('list')} className={`p-1.5 md:p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-bg text-purple-600 shadow-sm' : 'text-text3 hover:text-text'}`}>
                    <List className="w-4 h-4" />
                  </button>
                  <button onClick={() => setViewMode('grid')} className={`p-1.5 md:p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-bg text-purple-600 shadow-sm' : 'text-text3 hover:text-text'}`}>
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-6"}>
              {isLoading ? (
                <div className="text-center py-12 col-span-full">
                  <div className="animate-spin rounded-full h-10 w-10 md:h-12 md:w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p className="text-sm text-text2">Loading library...</p>
                </div>
              ) : filteredBooks.length === 0 ? (
                <div className="text-center py-12 col-span-full">
                  <p className="text-sm text-text2">No books match your search.</p>
                </div>
              ) : filteredBooks.slice(0, visibleCount).map((book) => (
                <div key={book.id} onClick={() => onBookSelect && onBookSelect(book.id)} className={`bg-bg2 rounded-2xl md:rounded-3xl p-6 md:p-8 border border-border hover:border-purple-300 transition-all group cursor-pointer ${viewMode === 'grid' ? 'flex flex-col h-full' : ''}`}>
                  <div className={`flex ${viewMode === 'grid' ? 'flex-col gap-5 h-full' : 'flex-col md:flex-row gap-6 md:gap-8'}`}>
                    {/* Thumbnail */}
                    <div className="shrink-0 flex justify-center md:justify-start">
                      <div className={`${viewMode === 'grid' ? 'w-full h-40 md:h-48' : 'w-28 h-40 md:w-32 md:h-44'} rounded-xl md:rounded-2xl overflow-hidden shadow-xl bg-gradient-to-br from-purple-500/10 to-cyan-500/5 flex items-center justify-center border border-border relative`}>
                        {book.cover_url ? (
                          <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-center p-3 md:p-4">
                            <BookOpen className="w-8 h-8 md:w-12 md:h-12 text-purple-600 mb-2 mx-auto" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <div className={`flex-1 flex flex-col ${viewMode === 'grid' ? 'justify-between' : ''} min-w-0`}>
                      <div className="mb-4 md:mb-6">
                        <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-2">
                          <h4 className={`font-display font-bold text-text truncate ${viewMode === 'grid' ? 'text-lg md:text-xl' : 'text-xl md:text-2xl'}`} title={book.title}>{book.title}</h4>
                          {book.difficulty_level && (
                            <span className="px-2 py-0.5 md:px-2.5 md:py-1 bg-accent-soft text-purple-700 border-accent/20 rounded-lg text-[8px] md:text-[10px] font-bold border uppercase tracking-wider whitespace-nowrap">
                              {book.difficulty_level}
                            </span>
                          )}
                        </div>
                        {book.genres && book.genres.length > 0 && (
                          <p className="text-cyan-600 font-bold text-[10px] md:text-sm mb-3 uppercase tracking-tight truncate">
                            {book.genres.join(' • ')}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-4 text-[10px] md:text-xs font-bold text-text3 uppercase tracking-tighter">
                          <span className="flex items-center gap-1.5 truncate max-w-[150px]"><Users className="w-3.5 h-3.5 shrink-0" /> {book.author || 'Unknown'}</span>
                        </div>
                      </div>

                      <div className={`bg-bg rounded-xl md:rounded-2xl p-4 md:p-6 border border-border mb-4 md:mb-6 relative ${viewMode === 'grid' ? 'flex-1' : ''}`}>
                        <Sparkles className="w-3 h-3 md:w-4 md:h-4 text-purple-600 absolute -top-1.5 -left-1.5 bg-bg2 rounded-full p-0.5" />
                        <p className="text-xs md:text-base text-text2 leading-relaxed italic line-clamp-3">
                          {book.description || 'No description available.'}
                        </p>
                      </div>

                      <div className={`flex items-center justify-between gap-4 ${viewMode === 'grid' ? 'flex-col items-stretch' : ''}`}>
                        <div className="flex items-center gap-4 md:gap-6 text-[9px] md:text-[10px] font-bold text-text3 uppercase tracking-widest">
                          <span className="flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> {book.total_pages || '?'} Pages</span>
                        </div>
                        <button className={`px-5 md:px-6 py-2.5 md:py-3 bg-text text-bg rounded-lg md:rounded-xl font-bold text-sm hover:bg-purple-700 hover:text-white transition-all flex items-center justify-center gap-2 shadow-lg`}>
                          Read Book
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {visibleCount < filteredBooks.length && (
              <div className="mt-8 md:mt-12 flex justify-center">
                <button 
                  onClick={() => setVisibleCount(prev => prev + 20)}
                  className="px-6 md:px-8 py-2.5 md:py-3 bg-bg2 border border-border text-text rounded-lg md:rounded-xl font-bold text-sm hover:text-purple-600 transition-all flex items-center gap-2"
                >
                  Load More
                </button>
              </div>
            )}
          </div>
        </section>


      </div>
    </>
  );
};

export default LibraryDashboardPage;


