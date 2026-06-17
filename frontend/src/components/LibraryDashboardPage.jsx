import React, { useState, useEffect } from 'react';
import { apiFetch, toAbsoluteUrl } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { 
  Zap, 
  Search, 
  Bell, 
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
  Menu,
  Clock,
  BookOpen,
  LayoutGrid,
  List,
  ShieldAlert,
  Database,
  Calculator
} from 'lucide-react';

const LibraryDashboardPage = ({ onNavigate, onBookSelect, onTopicSelect, onNotify }) => {
  const { user, isAuthenticated } = useAuth();
  const [genreCounts, setGenreCounts] = useState({ 'UI/UX': 0, 'Cyber Security': 0, 'Data': 0, 'Web': 0, 'Math': 0 });

  useEffect(() => {
    apiFetch('/api/books?limit=1000')
      .then(res => res.json())
      .then(data => {
        const counts = { 'UI/UX': 0, 'Cyber Security': 0, 'Data': 0, 'Web': 0, 'Math': 0 };
        (data.books || []).forEach(book => {
          const checkMatch = (val) => {
            if (!val) return false;
            const arr = [...(book.genres || []), ...(book.tags || [])].map(v => typeof v === 'string' ? v.toLowerCase() : '');
            return arr.includes(val.toLowerCase());
          };
          if (checkMatch('UI/UX')) counts['UI/UX']++;
          if (checkMatch('Cyber Security') || checkMatch('Cyber')) counts['Cyber Security']++;
          if (checkMatch('Data')) counts['Data']++;
          if (checkMatch('Web')) counts['Web']++;
          if (checkMatch('Math')) counts['Math']++;
        });
        setGenreCounts(counts);
      })
      .catch(err => console.error('Error fetching genre counts:', err));
  }, []);

  const categories = [
    { id: 'UI/UX', title: 'UI/UX', count: `${genreCounts['UI/UX']} books`, icon: Palette, bgClass: 'bg-accent-soft', iconClass: 'text-purple-600', borderClass: 'border-accent/10' },
    { id: 'Cyber Security', title: 'Cyber', count: `${genreCounts['Cyber Security']} books`, icon: ShieldAlert, bgClass: 'bg-cyan-500/10', iconClass: 'text-cyan-600', borderClass: 'border-cyan-500/10' },
    { id: 'Data', title: 'Data', count: `${genreCounts['Data']} books`, icon: Database, bgClass: 'bg-accent-soft', iconClass: 'text-purple-600', borderClass: 'border-accent/10' },
    { id: 'Web', title: 'Web', count: `${genreCounts['Web']} books`, icon: LayoutGrid, bgClass: 'bg-orange-500/10', iconClass: 'text-orange-600', borderClass: 'border-orange-500/10' },
    { id: 'Math', title: 'Math', count: `${genreCounts['Math']} books`, icon: Calculator, bgClass: 'bg-blue-500/10', iconClass: 'text-blue-600', borderClass: 'border-blue-500/10' },
  ];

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

  const filteredBooks = books.filter(b =>
    !librarySearch.trim() || b.title.toLowerCase().includes(librarySearch.toLowerCase())
  );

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
        
        {/* Top Header Bar */}
        <header className="bg-bg2/80 backdrop-blur-md border-b border-border sticky top-0 z-40 transition-colors duration-300">
          <div className="px-6 lg:px-12 h-20 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button className="lg:hidden w-10 h-10 flex items-center justify-center text-text2 hover:bg-bg3 rounded-xl">
                <Menu className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-2xl font-display font-bold text-text">Library & AI Search</h1>
                <p className="text-xs text-text3 font-medium">Discover knowledge with semantic AI search</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <button className="w-10 h-10 flex items-center justify-center text-text2 hover:bg-bg3 rounded-xl relative transition-all">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-orange-500 rounded-full border-2 border-bg2"></span>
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
        <section className="px-6 lg:px-12 pt-8 pb-6">
          <div className="max-w-5xl mx-auto">
            <div className="bg-bg2/80 backdrop-blur-xl rounded-3xl p-8 border border-border shadow-xl shadow-purple-500/5 mb-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-display font-bold text-text leading-tight">AI-Powered Semantic Search</h2>
                  <p className="text-sm text-text3">Ask anything and get intelligent answers from our library</p>
                </div>
              </div>
              <div className="relative">
                <div className="flex items-center gap-4 bg-bg border-2 border-border rounded-2xl px-6 py-5 focus-within:border-purple-300 focus-within:bg-bg2 focus-within:shadow-xl focus-within:shadow-purple-500/5 transition-all">
                  <Sparkles className="w-6 h-6 text-purple-600 shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Ask anything... (e.g., What is recursion?)" 
                    value={searchInput}
                    onChange={e => {
                      setSearchInput(e.target.value);
                      if (!e.target.value.trim()) {
                        setSearchQuery('');
                        setSearchResults([]);
                      }
                    }}
                    onKeyDown={e => e.key === 'Enter' && handleSearch()}
                    className="flex-1 bg-transparent text-text text-lg font-medium placeholder:text-text3 focus:outline-none"
                  />
                  <button onClick={handleSearch} disabled={isSearching} className="px-8 py-3 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-xl font-bold text-white shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all transform hover:-translate-y-0.5 disabled:opacity-50">
                    {isSearching ? 'Searching...' : 'Search'}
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
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display font-bold text-2xl text-text">Your Books</h2>
                <button onClick={() => onNavigate('Your Library')} className="text-sm font-semibold text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 transition-colors">
                  View All
                </button>
              </div>
              {userBooks.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                  {userBooks.map((b) => (
                    <div 
                      key={b.books.id} 
                      onClick={() => onBookSelect(b.books.id)}
                      className="group cursor-pointer flex flex-col h-full"
                    >
                      <div className="w-full aspect-[2/3] rounded-2xl shadow-lg border border-border bg-bg2 overflow-hidden mb-4 relative flex-shrink-0">
                        {b.books.cover_url ? (
                          <img src={b.books.cover_url} alt={b.books.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-purple-500/10 to-cyan-500/10 p-4 text-center">
                            <BookOpen className="w-8 h-8 text-purple-600/50 mb-3" />
                            <span className="text-xs font-bold text-text3 line-clamp-3">{b.books.title}</span>
                          </div>
                        )}
                        <div className="absolute inset-0 ring-1 ring-inset ring-black/10 rounded-2xl pointer-events-none"></div>
                        <div className="absolute top-2 right-2 bg-bg2/90 backdrop-blur-md px-2 py-1 rounded-lg border border-border shadow-sm flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-[10px] font-bold text-purple-600">Resume</span>
                        </div>
                      </div>
                      <h4 className="font-bold text-text mb-1 line-clamp-2 text-sm leading-tight flex-1">{b.books.title}</h4>
                      <p className="text-xs font-medium text-text3 mb-3">{b.books.author || 'Unknown'}</p>
                      <div className="w-full bg-bg3 rounded-full h-1.5 mt-auto">
                        <div className="bg-gradient-to-r from-purple-500 to-cyan-500 h-1.5 rounded-full" style={{ width: `${Math.round((b.completion_pct || 0) * 100)}%` }}></div>
                      </div>
                      <p className="text-[10px] text-text3 mt-2 font-bold text-right">{Math.round((b.completion_pct || 0) * 100)}%</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-bg2/50 rounded-2xl border border-border flex flex-col items-center justify-center text-center py-12">
                  <div className="w-12 h-12 rounded-full bg-bg3 flex items-center justify-center mb-3">
                    <Book className="w-6 h-6 text-text3" />
                  </div>
                  <h3 className="text-lg font-bold text-text mb-1">No books added</h3>
                  <p className="text-sm text-text2">Start reading by exploring the library below.</p>
                </div>
              )}
            </div>
          </div>
        </section>
        )}

        {/* Filters Row */}
        <section className="px-6 lg:px-12 pb-6">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-wrap items-center gap-3 mb-8">
              <div className="flex items-center gap-2 px-3 py-2 bg-bg3 rounded-xl text-xs font-bold text-text3 uppercase tracking-wider">
                <Filter className="w-3.5 h-3.5" />
                Filters
              </div>
              <select value={topicFilter} onChange={e => setTopicFilter(e.target.value)} className="px-4 py-2.5 bg-bg2 border border-border rounded-xl text-sm font-bold text-text2 hover:border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500/5 transition-all cursor-pointer">
                <option value="">Topic: All</option>
                <option value="UI/UX">Topic: UI/UX</option>
                <option value="Cyber Security">Topic: Cyber Security</option>
                <option value="Data">Topic: Data</option>
                <option value="ML">Topic: ML</option>
                <option value="AI">Topic: AI</option>
                <option value="Web">Topic: Web</option>
                <option value="Mobile">Topic: Mobile</option>
                <option value="Math">Topic: Math</option>
              </select>
              <select value={levelFilter} onChange={e => setLevelFilter(e.target.value)} className="px-4 py-2.5 bg-bg2 border border-border rounded-xl text-sm font-bold text-text2 hover:border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500/5 transition-all cursor-pointer">
                <option value="">Level: All</option>
                <option value="beginner">Level: Beginner</option>
                <option value="intermediate">Level: Intermediate</option>
                <option value="advanced">Level: Advanced</option>
              </select>
              <button onClick={() => { setTopicFilter(''); setLevelFilter(''); }} className="ml-auto px-4 py-2 text-purple-600 hover:bg-accent-soft rounded-xl text-sm font-bold transition-all">
                Clear All
              </button>
            </div>
          </div>
        </section>

        {/* Search Results Section */}
        {searchQuery && (
        <section className="px-6 lg:px-12 pb-12">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-display font-bold text-text flex items-center gap-2">
                <Search className="w-5 h-5 text-cyan-600" />
                AI Semantic Results for: <span className="text-purple-700 italic">"{searchQuery}"</span>
              </h3>
              <span className="text-xs font-bold text-text3 uppercase tracking-widest">{searchResults.length} results found</span>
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
        <section className="px-6 lg:px-12 pb-12">
          <div className="max-w-5xl mx-auto">
            <div className="relative mb-6">
              <div className="flex items-center gap-4 bg-bg2/80 border-2 border-border rounded-2xl px-6 py-3 focus-within:border-cyan-300 focus-within:bg-bg2 focus-within:shadow-xl focus-within:shadow-cyan-500/5 transition-all">
                <Search className="w-5 h-5 text-text3 shrink-0" />
                <input
                  type="text"
                  placeholder="Search books...."
                  value={librarySearch}
                  onChange={e => setLibrarySearch(e.target.value)}
                  className="flex-1 bg-transparent text-text text-base font-medium placeholder:text-text3 focus:outline-none"
                />
                {librarySearch && (
                  <button onClick={() => setLibrarySearch('')} className="text-text3 hover:text-red-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-display font-bold text-text flex items-center gap-2">
                <Book className="w-5 h-5 text-cyan-600" />
                Library Collection
              </h3>
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-text3 uppercase tracking-widest hidden sm:block">{filteredBooks.length} {filteredBooks.length === 1 ? 'book' : 'books'}</span>
                <div className="flex items-center bg-bg3 rounded-xl p-1">
                  <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-bg text-purple-600 shadow-sm' : 'text-text3 hover:text-text'}`}>
                    <List className="w-4 h-4" />
                  </button>
                  <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-bg text-purple-600 shadow-sm' : 'text-text3 hover:text-text'}`}>
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-6"}>
              {isLoading ? (
                <div className="text-center py-12 col-span-full">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p className="text-text2">Loading library collection...</p>
                </div>
              ) : filteredBooks.length === 0 ? (
                <div className="text-center py-12 col-span-full">
                  <p className="text-text2">No books match your search.</p>
                </div>
              ) : filteredBooks.slice(0, visibleCount).map((book) => (
                <div key={book.id} onClick={() => onBookSelect && onBookSelect(book.id)} className={`bg-bg2 rounded-3xl p-8 border border-border hover:border-purple-300 hover:shadow-2xl hover:shadow-purple-500/5 transition-all group cursor-pointer ${viewMode === 'grid' ? 'flex flex-col h-full' : ''}`}>
                  <div className={`flex ${viewMode === 'grid' ? 'flex-col gap-6 h-full' : 'flex-col md:flex-row gap-8'}`}>
                    {/* Thumbnail */}
                    <div className="shrink-0 flex justify-center">
                      <div className={`${viewMode === 'grid' ? 'w-full h-48' : 'w-32 h-44'} rounded-2xl overflow-hidden shadow-xl bg-gradient-to-br from-purple-500/10 to-cyan-500/5 flex items-center justify-center border border-border group-hover:scale-105 transition-transform duration-500 relative`}>
                        {book.cover_url ? (
                          <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-center p-4">
                            <BookOpen className="w-12 h-12 text-purple-600 mb-2 mx-auto" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <div className={`flex-1 flex flex-col ${viewMode === 'grid' ? 'justify-between' : ''} min-w-0`}>
                      <div className="mb-6">
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                          <h4 className={`font-display font-bold text-text break-words line-clamp-2 ${viewMode === 'grid' ? 'text-xl' : 'text-2xl'}`} title={book.title}>{book.title}</h4>
                          {book.difficulty_level && (
                            <span className="px-2.5 py-1 bg-accent-soft text-purple-700 border-accent/20 rounded-lg text-[10px] font-bold border uppercase tracking-wider">
                              {book.difficulty_level}
                            </span>
                          )}
                        </div>
                        {book.genres && book.genres.length > 0 && (
                          <p className="text-cyan-600 font-bold text-sm mb-3 uppercase tracking-tight">
                            {book.genres.join(' • ')}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-text3 uppercase tracking-tighter">
                          <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {book.author || 'Unknown Author'}</span>
                        </div>
                      </div>

                      <div className={`bg-bg rounded-2xl p-6 border border-border mb-6 relative ${viewMode === 'grid' ? 'flex-1' : ''}`}>
                        <Sparkles className="w-4 h-4 text-purple-600 absolute -top-2 -left-2 bg-bg2 rounded-full p-0.5" />
                        <p className="text-text2 leading-relaxed text-base italic line-clamp-3">
                          {book.description || 'No description available for this book.'}
                        </p>
                      </div>

                      <div className={`flex items-center justify-between gap-4 ${viewMode === 'grid' ? 'flex-col items-start gap-4' : ''}`}>
                        <div className="flex items-center gap-6 text-[10px] font-bold text-text3 uppercase tracking-widest">
                          <span className="flex items-center gap-2"><BookOpen className="w-3.5 h-3.5" /> {book.total_pages || '?'} Pages</span>
                        </div>
                        <button className={`px-6 py-3 bg-text text-bg rounded-xl font-bold text-sm hover:bg-purple-700 hover:text-white transition-all flex items-center justify-center gap-2 shadow-lg ${viewMode === 'grid' ? 'w-full mt-2' : ''}`}>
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
              <div className="mt-12 flex justify-center">
                <button 
                  onClick={() => setVisibleCount(prev => prev + 20)}
                  className="px-8 py-3 bg-bg2 border border-border text-text rounded-xl font-bold text-sm hover:border-purple-300 hover:text-purple-600 hover:shadow-lg transition-all flex items-center gap-2"
                >
                  Load More Books
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Categories Section */}
        <section className="px-6 lg:px-12 pb-12 pt-12 border-t border-border bg-bg transition-colors duration-300">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="text-2xl font-display font-bold text-text mb-2">Browse by Category</h3>
                <p className="text-sm text-text3 font-medium">Explore our comprehensive library organized by topic</p>
              </div>
              <button className="hidden sm:flex items-center gap-2 text-purple-700 hover:text-cyan-600 transition-colors font-bold text-sm uppercase tracking-wider">
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {categories.map((cat, idx) => (
                <div 
                  key={idx} 
                  onClick={() => { 
                    if (onTopicSelect) {
                      onTopicSelect(cat.id);
                    } else {
                      setTopicFilter(cat.id); 
                      window.scrollTo({ top: 0, behavior: 'smooth' }); 
                    }
                  }}
                  className={`bg-bg2 rounded-[2rem] p-8 border ${cat.borderClass} shadow-sm hover:shadow-2xl hover:shadow-purple-500/10 transition-all group cursor-pointer text-center`}
                >
                  <div className={`w-16 h-16 rounded-3xl ${cat.bgClass} flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500 shadow-sm`}>
                    <cat.icon className={`w-8 h-8 ${cat.iconClass}`} />
                  </div>
                  <h4 className="text-xl font-display font-bold text-text mb-2 leading-tight">{cat.title}</h4>
                  <p className="text-sm font-medium text-text3 mb-6">{cat.count}</p>
                  <div className={`inline-flex items-center ${cat.iconClass} text-sm font-bold uppercase tracking-widest group-hover:gap-2 transition-all`}>
                    Explore
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default LibraryDashboardPage;


