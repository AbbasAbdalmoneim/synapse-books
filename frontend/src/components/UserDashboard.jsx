import React from 'react';

const UserDashboard = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-inter antialiased">
      {/* Left Sidebar */}
      <aside id="sidebar" className="w-72 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
        {/* Logo */}
        <div className="h-20 flex items-center px-6 border-b border-gray-100">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg">
              <i className="fa-solid fa-brain text-white text-lg"></i>
            </div>
            <span className="font-poppins font-bold text-xl tracking-tight text-gray-900">Synapse</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          <a href="#" id="nav-dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-purple-50 to-blue-50 text-purple-700 font-semibold transition-all">
            <i className="fa-solid fa-gauge-high text-lg"></i>
            <span>Dashboard</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium transition-all">
            <i className="fa-solid fa-road text-lg"></i>
            <span>Learning Path</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium transition-all">
            <i className="fa-solid fa-book-open text-lg"></i>
            <span>Library</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium transition-all">
            <i className="fa-solid fa-users text-lg"></i>
            <span>Community</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium transition-all">
            <i className="fa-solid fa-gear text-lg"></i>
            <span>Settings</span>
          </a>
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-all cursor-pointer">
            <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-8.jpg" alt="Ahmed" className="w-12 h-12 rounded-full border-2 border-purple-200 shadow-sm" />
            <div className="flex-1">
              <p className="text-gray-900 font-semibold text-sm">Ahmed</p>
              <p className="text-gray-500 text-xs">ahmed@synapse.ai</p>
            </div>
            <i className="fa-solid fa-chevron-right text-gray-400 text-sm"></i>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header id="header" className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <h1 className="text-2xl font-poppins font-bold text-gray-900 flex items-center gap-3">
              <i className="fa-solid fa-house-user text-purple-600"></i>
              Welcome back, Ahmed 👋
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {/* Search Bar */}
            <div className="relative">
              <input type="text" placeholder="Search courses, notes..." className="w-80 bg-gray-50 border border-gray-200 rounded-full pl-11 pr-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
              <i className="fa-solid fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
            </div>
            {/* Notification Bell */}
            <button className="relative w-11 h-11 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-all">
              <i className="fa-solid fa-bell text-gray-600 text-lg"></i>
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8 space-y-8">
          {/* Gamification Stats Row */}
          <section id="stats-section" className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total XP Card */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
                  <i className="fa-solid fa-star text-white text-xl"></i>
                </div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total XP</span>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-1">2,400</h3>
              <p className="text-sm text-gray-500">+150 this week</p>
            </div>

            {/* Current Level Card */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="relative">
                  <svg className="w-12 h-12 transform -rotate-90">
                    <circle cx="24" cy="24" r="20" stroke="#E5E7EB" strokeWidth="4" fill="none"></circle>
                    <circle cx="24" cy="24" r="20" stroke="url(#xp-gradient)" strokeWidth="4" fill="none" strokeDasharray="125.6" strokeDashoffset="25" strokeLinecap="round"></circle>
                    <defs>
                      <linearGradient id="xp-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#667eea" />
                        <stop offset="100%" stopColor="#764ba2" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-purple-700">5</span>
                </div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Current Level</span>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-1">Level 5</h3>
              <p className="text-sm text-gray-500">400 XP to Level 6</p>
            </div>

            {/* Day Streak Card */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-lg">
                  <i className="fa-solid fa-fire text-white text-xl"></i>
                </div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Day Streak</span>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-1">7 Days</h3>
              <p className="text-sm text-gray-500">Keep it going! 🔥</p>
            </div>
          </section>

          {/* Main Content 65/35 Split */}
          <section id="main-content-section" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Current Learning Path (2 cols) */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-8 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-poppins font-bold text-gray-900">Current Learning Path: Full-Stack Web Dev</h2>
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">In Progress</span>
              </div>
              {/* Book Cover & Progress */}
              <div className="flex flex-col md:flex-row gap-6 mb-6">
                <div className="w-full md:w-40 h-56 rounded-xl shadow-lg overflow-hidden flex-shrink-0">
                  <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/d722e93b80-e6e7bc4d29f5b76aef06.png" alt="CSS Mastery book cover" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">CSS Mastery</h3>
                    <p className="text-gray-600 mb-4">Advanced styling techniques and modern CSS architecture patterns</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                      <span className="flex items-center gap-2">
                        <i className="fa-solid fa-book-open"></i> Chapter 8 of 20
                      </span>
                      <span className="flex items-center gap-2">
                        <i className="fa-solid fa-clock"></i> 4h 30m remaining
                      </span>
                    </div>
                  </div>
                  {/* Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-700">Overall Progress</span>
                      <span className="text-2xl font-bold gradient-brand bg-clip-text text-transparent">40%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div className="h-full gradient-brand rounded-full shadow-lg transition-all w-[40%]"></div>
                    </div>
                  </div>
                </div>
              </div>
              {/* Resume Learning Button */}
              <button className="w-full py-4 gradient-brand text-white font-bold text-lg rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all">
                Resume Learning
                <i className="fa-solid fa-arrow-right ml-2"></i>
              </button>
            </div>

            {/* Right: Daily Goals (1 col) */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-poppins font-bold text-gray-900">Today's Goals</h2>
                <div className="relative w-16 h-16">
                  <svg className="w-16 h-16 transform -rotate-90">
                    <circle cx="32" cy="32" r="28" stroke="#E5E7EB" strokeWidth="5" fill="none"></circle>
                    <circle cx="32" cy="32" r="28" stroke="url(#goal-gradient)" strokeWidth="5" fill="none" strokeDasharray="175.84" strokeDashoffset="123" strokeLinecap="round"></circle>
                    <defs>
                      <linearGradient id="goal-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#667eea" />
                        <stop offset="100%" stopColor="#764ba2" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-purple-700">30%</span>
                </div>
              </div>
              {/* Goals Checklist */}
              <div className="space-y-4 mb-6">
                <label className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-all cursor-pointer group">
                  <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-gray-900 font-medium group-hover:text-purple-700 transition-colors">Read 1 Chapter</p>
                    <p className="text-xs text-gray-500 mt-0.5">CSS Grid & Flexbox</p>
                  </div>
                </label>
                <label className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-all cursor-pointer group">
                  <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500 mt-0.5" />
                  <div className="flex-1 opacity-50">
                    <p className="text-gray-900 font-medium line-through">Complete Practice Quiz</p>
                    <p className="text-xs text-gray-500 mt-0.5">Selectors & Specificity</p>
                  </div>
                </label>
                <label className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-all cursor-pointer group">
                  <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-gray-900 font-medium group-hover:text-purple-700 transition-colors">Write Code Exercise</p>
                    <p className="text-xs text-gray-500 mt-0.5">Build responsive layout</p>
                  </div>
                </label>
              </div>
              {/* Reward Pill */}
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-orange-200 rounded-xl p-4 text-center">
                <p className="text-sm text-gray-600 mb-1">Daily Goal Reward</p>
                <div className="flex items-center justify-center gap-2">
                  <i className="fa-solid fa-star text-yellow-500 text-lg"></i>
                  <span className="text-xl font-bold gradient-brand bg-clip-text text-transparent">+50 XP</span>
                </div>
              </div>
            </div>
          </section>

          {/* Bottom Section: Your Books & Recent Notes */}
          <section id="bottom-section" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Your Books */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <i className="fa-solid fa-books text-purple-600"></i>
                  <h2 className="text-lg font-poppins font-bold text-gray-900">Your Books</h2>
                </div>
                <a href="#" className="text-sm font-semibold text-purple-600 hover:text-purple-700 transition-colors">View All</a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Book 1 */}
                <div className="group cursor-pointer">
                  <div className="w-full aspect-[3/4] rounded-lg shadow-md overflow-hidden mb-3 transform group-hover:scale-105 transition-transform">
                    <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/10b287d2b2-7a5619d1d234279c1777.png" alt="JavaScript Guide" className="w-full h-full object-cover" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2">JavaScript Guide</h4>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-1.5 rounded-full w-[65%]"></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">65% complete</p>
                </div>
                {/* Book 2 */}
                <div className="group cursor-pointer">
                  <div className="w-full aspect-[3/4] rounded-lg shadow-md overflow-hidden mb-3 transform group-hover:scale-105 transition-transform">
                    <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/d722e93b80-41d674ab65b6a3685a9c.png" alt="CSS Mastery" className="w-full h-full object-cover" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2">CSS Mastery</h4>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 rounded-full w-[40%]"></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">40% complete</p>
                </div>
                {/* Book 3 */}
                <div className="group cursor-pointer">
                  <div className="w-full aspect-[3/4] rounded-lg shadow-md overflow-hidden mb-3 transform group-hover:scale-105 transition-transform">
                    <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/ce87820b35-04110d3cadab44ad8871.png" alt="React Patterns" className="w-full h-full object-cover" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2">React Patterns</h4>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-gradient-to-r from-green-500 to-teal-500 h-1.5 rounded-full w-[22%]"></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">22% complete</p>
                </div>
              </div>
            </div>

            {/* Recent Notes */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-poppins font-bold text-gray-900">Recent Notes</h2>
                <a href="#" className="text-sm font-semibold text-purple-600 hover:text-purple-700 transition-colors">View All</a>
              </div>
              <div className="space-y-4">
                {/* Note 1 */}
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all cursor-pointer group">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0 group-hover:bg-purple-200 transition-colors">
                      <i className="fa-solid fa-highlighter text-purple-600 text-sm"></i>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900 font-medium mb-1 line-clamp-2">CSS Grid is incredibly powerful for creating complex layouts without nested containers</p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>CSS Mastery - Ch. 7</span><span>•</span><span>2 hours ago</span>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Note 2 */}
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all cursor-pointer group">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-200 transition-colors">
                      <i className="fa-solid fa-bookmark text-blue-600 text-sm"></i>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900 font-medium mb-1 line-clamp-2">Remember: Use flexbox for 1D layouts, Grid for 2D layouts</p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>CSS Mastery - Ch. 6</span><span>•</span><span>Yesterday</span>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Note 3 */}
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all cursor-pointer group">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0 group-hover:bg-orange-200 transition-colors">
                      <i className="fa-solid fa-lightbulb text-orange-600 text-sm"></i>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900 font-medium mb-1 line-clamp-2">Custom properties (CSS variables) make theming so much easier!</p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>CSS Mastery - Ch. 5</span><span>•</span><span>2 days ago</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;
