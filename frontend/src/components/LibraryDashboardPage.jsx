import React from 'react';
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
  BookOpen
} from 'lucide-react';

const LibraryDashboardPage = () => {
  const categories = [
    { title: 'UI/UX Design', count: '234 resources', icon: Palette, bgClass: 'bg-purple-50', iconClass: 'text-purple-600', borderClass: 'border-purple-100' },
    { title: 'Backend Dev', count: '189 resources', icon: Server, bgClass: 'bg-cyan-50', iconClass: 'text-cyan-600', borderClass: 'border-cyan-100' },
    { title: 'AI & ML', count: '312 resources', icon: Brain, bgClass: 'bg-purple-50', iconClass: 'text-purple-600', borderClass: 'border-purple-100' },
    { title: 'Programming', count: '421 resources', icon: Code2, bgClass: 'bg-orange-50', iconClass: 'text-orange-600', borderClass: 'border-orange-100' },
  ];

  const searchResults = [
    {
      title: 'Algorithms Unlocked',
      chapter: 'Chapter 4: Recursion and Divide-and-Conquer',
      author: 'Thomas H. Cormen',
      rating: '4.8 (2.4k reviews)',
      match: '95% Match',
      pages: '87-104',
      time: '15 min read',
      snippet: 'Recursion is a programming technique where a function calls itself to solve a problem by breaking it down into smaller, similar subproblems. The key concept is that each recursive call works on a progressively smaller portion of the original problem until reaching a base case that can be solved directly.',
      bgClass: 'from-purple-100 to-purple-50',
      iconClass: 'text-purple-600',
      badgeClass: 'bg-purple-50 text-purple-700 border-purple-100'
    },
    {
      title: 'Python Deep Dive',
      chapter: 'Chapter 7: Recursive Functions in Python',
      author: 'David Beazley',
      rating: '4.9 (1.8k reviews)',
      match: '92% Match',
      pages: '142-165',
      time: '20 min read',
      snippet: 'In Python, recursion allows you to write clean, elegant solutions to complex problems. A recursive function must have two essential components: a base case that stops the recursion, and a recursive case that calls the function with modified arguments moving toward the base case.',
      bgClass: 'from-cyan-100 to-cyan-50',
      iconClass: 'text-cyan-600',
      badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-100'
    }
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 font-inter antialiased selection:bg-purple-100 selection:text-purple-900">
      
      {/* Left Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex-shrink-0 hidden lg:flex flex-col fixed h-full z-40">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-2 cursor-pointer group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <Zap className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="font-syne font-bold text-xl tracking-tight text-gray-900">Synapse</span>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-slate-50 rounded-xl transition-all group">
            <Home className="w-5 h-5 group-hover:text-cyan-600 transition-colors" />
            <span className="font-medium group-hover:text-gray-900">Dashboard</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 bg-purple-50 text-purple-700 rounded-xl transition-all shadow-sm border border-purple-100">
            <Book className="w-5 h-5" />
            <span className="font-bold">Library</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-slate-50 rounded-xl transition-all group">
            <ChartLine className="w-5 h-5 group-hover:text-cyan-600 transition-colors" />
            <span className="font-medium group-hover:text-gray-900">Progress</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-slate-50 rounded-xl transition-all group">
            <Users className="w-5 h-5 group-hover:text-cyan-600 transition-colors" />
            <span className="font-medium group-hover:text-gray-900">Community</span>
          </a>
          <div className="pt-4 border-t border-gray-100 mt-4">
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-slate-50 rounded-xl transition-all group">
              <Settings className="w-5 h-5 group-hover:text-cyan-600 transition-colors" />
              <span className="font-medium group-hover:text-gray-900">Settings</span>
            </a>
          </div>
        </nav>
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 transition-all cursor-pointer">
            <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg" alt="User" className="w-10 h-10 rounded-full shadow-sm" />
            <div className="flex-1">
              <p className="text-sm font-bold text-gray-900">Sarah Chen</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Pro Member</p>
            </div>
            <ChevronUp className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        
        {/* Top Header Bar */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
          <div className="px-6 lg:px-12 h-20 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button className="lg:hidden w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-slate-100 rounded-xl">
                <Menu className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-2xl font-syne font-bold text-gray-900">Library & AI Search</h1>
                <p className="text-xs text-gray-500 font-medium">Discover knowledge with semantic AI search</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-slate-100 rounded-xl relative transition-all">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-orange-500 rounded-full border-2 border-white"></span>
              </button>
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg" alt="User" className="w-10 h-10 rounded-full shadow-sm lg:hidden" />
            </div>
          </div>
        </header>

        {/* AI Search Section */}
        <section className="px-6 lg:px-12 pt-8 pb-6">
          <div className="max-w-5xl mx-auto">
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 border border-gray-200 shadow-xl shadow-purple-500/5 mb-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-syne font-bold text-gray-900 leading-tight">AI-Powered Semantic Search</h2>
                  <p className="text-sm text-gray-500">Ask anything and get intelligent answers from our library</p>
                </div>
              </div>
              <div className="relative">
                <div className="flex items-center gap-4 bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-5 focus-within:border-purple-300 focus-within:bg-white focus-within:shadow-xl focus-within:shadow-purple-500/5 transition-all">
                  <Sparkles className="w-6 h-6 text-purple-600 shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Ask anything... (e.g., What is recursion?)" 
                    defaultValue="What is recursion?"
                    className="flex-1 bg-transparent text-gray-900 text-lg font-medium placeholder:text-gray-400 focus:outline-none"
                  />
                  <button className="px-8 py-3 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-xl font-bold text-white shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all transform hover:-translate-y-0.5">
                    Search
                  </button>
                </div>
              </div>
            </div>

            {/* Filters Row */}
            <div className="flex flex-wrap items-center gap-3 mb-8">
              <div className="flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-xl text-xs font-bold text-gray-500 uppercase tracking-wider">
                <Filter className="w-3.5 h-3.5" />
                Filters
              </div>
              <select className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500/5 transition-all cursor-pointer">
                <option>Topic: Programming</option>
                <option>Topic: UI/UX Design</option>
              </select>
              <select className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500/5 transition-all cursor-pointer">
                <option>Level: All</option>
                <option>Level: Beginner</option>
              </select>
              <button className="ml-auto px-4 py-2 text-purple-600 hover:bg-purple-50 rounded-xl text-sm font-bold transition-all">
                Clear All
              </button>
            </div>
          </div>
        </section>

        {/* Search Results Section */}
        <section className="px-6 lg:px-12 pb-12">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-syne font-bold text-gray-900 flex items-center gap-2">
                <Search className="w-5 h-5 text-cyan-600" />
                AI Results for: <span className="text-purple-700 italic">"What is recursion?"</span>
              </h3>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">3 results found (0.42s)</span>
            </div>

            <div className="space-y-6">
              {searchResults.map((result, idx) => (
                <div key={idx} className="bg-white rounded-3xl p-8 border border-gray-200 hover:border-purple-300 hover:shadow-2xl hover:shadow-purple-500/5 transition-all group">
                  <div className="flex flex-col md:flex-row gap-8">
                    {/* Thumbnail */}
                    <div className="shrink-0 flex justify-center">
                      <div className={`w-32 h-44 rounded-2xl overflow-hidden shadow-xl bg-gradient-to-br ${result.bgClass} flex items-center justify-center border border-slate-100 group-hover:scale-105 transition-transform duration-500`}>
                        <div className="text-center p-4">
                          <BookOpen className={`w-12 h-12 ${result.iconClass} mb-2 mx-auto`} />
                          <p className="text-[10px] font-bold text-gray-700 uppercase leading-tight">{result.title}</p>
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="mb-6">
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                          <h4 className="text-2xl font-syne font-bold text-gray-900">{result.title}</h4>
                          <span className={`px-2.5 py-1 ${result.badgeClass} rounded-lg text-[10px] font-bold border uppercase tracking-wider`}>
                            {result.match}
                          </span>
                        </div>
                        <p className="text-cyan-600 font-bold text-sm mb-3 uppercase tracking-tight">{result.chapter}</p>
                        <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-tighter">
                          <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {result.author}</span>
                          <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5 text-orange-500 fill-current" /> {result.rating}</span>
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 mb-6 relative">
                        <Sparkles className="w-4 h-4 text-purple-600 absolute -top-2 -left-2 bg-white rounded-full p-0.5" />
                        <p className="text-gray-700 leading-relaxed text-base italic">
                          {result.snippet}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-6 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                          <span className="flex items-center gap-2"><BookOpen className="w-3.5 h-3.5" /> {result.pages}</span>
                          <span className="flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> {result.time}</span>
                        </div>
                        <button className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-purple-700 transition-all flex items-center gap-2 shadow-lg shadow-slate-900/10">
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
        </section>

        {/* Categories Section */}
        <section className="px-6 lg:px-12 pb-12 pt-12 border-t border-gray-200 bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="text-2xl font-syne font-bold text-gray-900 mb-2">Browse by Category</h3>
                <p className="text-sm text-gray-500 font-medium">Explore our comprehensive library organized by topic</p>
              </div>
              <button className="hidden sm:flex items-center gap-2 text-purple-700 hover:text-cyan-600 transition-colors font-bold text-sm uppercase tracking-wider">
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((cat, idx) => (
                <div key={idx} className={`bg-white rounded-[2rem] p-8 border ${cat.borderClass} shadow-sm hover:shadow-2xl hover:shadow-purple-500/10 transition-all group cursor-pointer text-center`}>
                  <div className={`w-16 h-16 rounded-3xl ${cat.bgClass} flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500 shadow-sm`}>
                    <cat.icon className={`w-8 h-8 ${cat.iconClass}`} />
                  </div>
                  <h4 className="text-xl font-syne font-bold text-gray-900 mb-2 leading-tight">{cat.title}</h4>
                  <p className="text-sm font-medium text-gray-500 mb-6">{cat.count}</p>
                  <div className={`inline-flex items-center ${cat.iconClass} text-sm font-bold uppercase tracking-widest group-hover:gap-2 transition-all`}>
                    Explore
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LibraryDashboardPage;
