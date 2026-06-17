import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

const UserDashboard = ({ onNavigate }) => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState({
    books: [],
    paths: [],
    streak: { current: 0, longest: 0 },
    notes: []
  });
  const [gamification, setGamification] = useState(null);
  const [dailyQuest, setDailyQuest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState('');
  const [dailyQuest, setDailyQuest] = useState(null);
  const [questCompleted, setQuestCompleted] = useState(false);
  const [questLoading, setQuestLoading] = useState(false);
  const [questsCompleted, setQuestsCompleted] = useState(0);

  const greetings = [
    "Welcome back",
    "Ready to learn?",
    "Great to see you",
    "Let's get started",
    "Happy learning"
  ];

  useEffect(() => {
    setGreeting(greetings[Math.floor(Math.random() * greetings.length)]);
    const fetchData = async () => {
      try {
        const [dashboardRes, profileRes, questRes] = await Promise.all([
          apiFetch('/api/progress/dashboard'),
          apiFetch(`/api/gamification/profile/${user?.id}`),
          apiFetch('/api/gamification/daily-quest/today')
        ]);
        if (dashboardRes.ok) {
          const data = await dashboardRes.json();
          setDashboardData(data);
        }
        if (profileRes.ok) {
          const data = await profileRes.json();
          setGamification(data.profile);
        }
        if (questRes.ok) {
          const data = await questRes.json();
          setDailyQuest(data);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) fetchData();
  }, [user?.id]);

  const handleCompleteQuest = async () => {
    if (questLoading || questCompleted) return;
    setQuestLoading(true);
    try {
      const res = await apiFetch('/api/gamification/daily-quest/complete', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setQuestCompleted(true);
        setQuestsCompleted(prev => prev + 1);
        // Award XP for completing the quest
        await apiFetch('/api/gamification/add-xp', {
          method: 'POST',
          body: JSON.stringify({ xpToAdd: data.reward || dailyQuest?.reward || dailyQuest?.reward_xp || 25, source: 'daily_quest' })
        });
      }
    } catch (err) {
      console.error('Failed to complete quest:', err);
    } finally {
      setQuestLoading(false);
    }
  };

  const { books: rawBooks, paths: rawPaths, streak, notes } = dashboardData;
  const books = rawBooks ? rawBooks.filter(b => b && b.books) : [];
  const paths = rawPaths ? rawPaths.filter(p => p && p.learning_paths) : [];
  const currentPath = paths.length > 0 ? paths[0] : null;

  const getNotePreview = (content) => {
    if (!content) return "Empty note";
    try {
      let parsed = content;
      if (typeof content === 'string') {
        if (content.trim().startsWith('[')) {
          parsed = JSON.parse(content);
        } else {
          return content;
        }
      }
      if (Array.isArray(parsed)) {
        let text = "";
        parsed.forEach(block => {
          if (block.content && Array.isArray(block.content)) {
            block.content.forEach(c => {
              if (c.type === 'text' && c.text) text += c.text + " ";
            });
          }
          text += " ";
        });
        return text.trim() || "Empty note";
      }
      if (typeof content === 'object') return JSON.stringify(content);
      return String(content);
    } catch (e) {
      if (typeof content === 'object') return JSON.stringify(content);
      return String(content);
    }
  };

  return (
    <>
        {/* Header */}
        <header id="header" className="h-20 bg-bg2 border-b border-border flex items-center justify-between px-8 sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <h1 className="text-2xl font-poppins font-bold text-text flex items-center gap-3">
              <i className="fa-solid fa-house-user text-purple-600"></i>
              {greeting}, {(user?.full_name || "User").split(' ')[0]} 👋
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {/* Search Bar */}
            <div className="relative">
              <input type="text" placeholder="Search courses, notes..." className="w-80 bg-bg border border-border rounded-full pl-11 pr-4 py-2.5 text-sm text-text placeholder:text-text3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
              <i className="fa-solid fa-search absolute left-4 top-1/2 -translate-y-1/2 text-text3"></i>
            </div>
            {/* Notification Bell */}
            <button className="relative w-11 h-11 rounded-full bg-bg hover:bg-bg2 hover:shadow-md flex items-center justify-center transition-all">
              <i className="fa-solid fa-bell text-text2 text-lg"></i>
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-bg2"></span>
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8 space-y-8">
          {/* Gamification Stats Row */}
          <section id="stats-section" className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total XP Card */}
            <div className="bg-bg2 rounded-2xl p-6 border border-border shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
                  <i className="fa-solid fa-star text-white text-xl"></i>
                </div>
                <span className="text-xs font-semibold text-text3 uppercase tracking-wider">Total XP</span>
              </div>
              <h3 className="text-3xl font-bold text-text mb-1">{user?.xp_points || 0}</h3>
              {gamification?.progress && (
                <div className="mt-2">
                  <div className="flex justify-between text-xs text-text3 mb-1">
                    <span>{gamification.progress.currentXp} / {gamification.progress.nextLevelXp}</span>
                    <span>{gamification.progress.remaining} to next level</span>
                  </div>
                  <div className="w-full bg-bg3 rounded-full h-2 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all" style={{ width: `${gamification.progress.percentage}%` }}></div>
                  </div>
                </div>
              )}
            </div>

            {/* Current Level Card */}
            <div className="bg-bg2 rounded-2xl p-6 border border-border shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="relative">
                  <svg className="w-12 h-12 transform -rotate-90">
                    <circle cx="24" cy="24" r="20" stroke="currentColor" className="text-border" strokeWidth="4" fill="none"></circle>
                    <circle cx="24" cy="24" r="20" stroke="url(#xp-gradient)" strokeWidth="4" fill="none" strokeDasharray="125.6" strokeDashoffset="25" strokeLinecap="round"></circle>
                    <defs>
                      <linearGradient id="xp-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#667eea" />
                        <stop offset="100%" stopColor="#764ba2" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-purple-600 dark:text-purple-400">{user?.level || 1}</span>
                </div>
                <span className="text-xs font-semibold text-text3 uppercase tracking-wider">Current Level</span>
              </div>
              <h3 className="text-3xl font-bold text-text mb-1">
                Level {user?.level || 1}
                {gamification?.tier && <span className="text-lg ml-2 text-text3">{gamification.tier.icon} {gamification.tier.name}</span>}
              </h3>
              {gamification?.rank && (
                <p className="text-sm text-text3">#{gamification.rank.position} of {gamification.rank.total} learners</p>
              )}
            </div>

            {/* Day Streak Card */}
            <div className="bg-bg2 rounded-2xl p-6 border border-border shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-lg">
                  <i className="fa-solid fa-fire text-white text-xl"></i>
                </div>
                <span className="text-xs font-semibold text-text3 uppercase tracking-wider">Day Streak</span>
              </div>
              <h3 className="text-3xl font-bold text-text mb-1">{Array.isArray(user?.streaks) ? user?.streaks[0]?.current_streak : user?.streaks?.current_streak || 0} Days</h3>
              {gamification?.streak_days >= 3 && (
                <p className="text-sm text-orange-500 font-semibold">
                  {gamification.streak_days >= 7 ? '1.5x XP bonus active!' : '1.2x XP bonus active!'}
                </p>
              )}
            </div>
          </section>

          {/* Main Content 65/35 Split */}
          <section id="main-content-section" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Current Learning Path (2 cols) */}
            <div className="lg:col-span-2 bg-bg2 rounded-2xl p-8 border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-poppins font-bold text-text">Current Learning Path{currentPath ? `: ${currentPath.learning_paths?.title}` : ''}</h2>
                {currentPath && (
                  <span className="px-3 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-full text-xs font-semibold border border-blue-500/20">
                    {currentPath.completed_count || 0}/{currentPath.total_count || 0} books
                  </span>
                )}
              </div>

              {!loading && currentPath ? (
                <>
                  <div className="flex flex-col md:flex-row gap-6 mb-6">
                    <div className="w-full md:w-40 h-56 rounded-xl shadow-lg overflow-hidden flex-shrink-0 bg-bg">
                      {currentPath.learning_paths?.cover_url ? (
                        <img src={currentPath.learning_paths.cover_url} alt="Cover" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-indigo-600 text-white p-4 text-center font-bold">
                          {currentPath.learning_paths?.title}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-2xl font-bold text-text mb-2">{currentPath.learning_paths?.title}</h3>
                        <p className="text-text2 mb-4 line-clamp-3">{currentPath.learning_paths?.description || 'No description available.'}</p>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold text-text2">Overall Progress</span>
                          <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{Math.round(currentPath.overall_progress || 0)}%</span>
                        </div>
                        <div className="w-full bg-bg3 rounded-full h-3 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full shadow-lg transition-all" style={{ width: `${Math.round(currentPath.overall_progress || 0)}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => onNavigate('Learning Path')} className="w-full py-4 gradient-brand text-white font-bold text-lg rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all">
                    Resume Learning
                    <i className="fa-solid fa-arrow-right ml-2"></i>
                  </button>
                </>
              ) : !loading ? (
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-bg mx-auto rounded-full flex items-center justify-center mb-4">
                    <i className="fa-solid fa-road text-3xl text-text3"></i>
                  </div>
                  <h3 className="text-lg font-bold text-text mb-2">No active learning paths</h3>
                  <p className="text-text2 mb-6">Start your journey by enrolling in a learning path.</p>
                  <button onClick={() => onNavigate('Learning Paths')} className="inline-block px-6 py-3 gradient-brand text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all">
                    Explore Paths
                  </button>
                </div>
              ) : (
                 <div className="animate-pulse flex gap-6">
                    <div className="w-40 h-56 bg-bg3 rounded-xl"></div>
                    <div className="flex-1 space-y-4">
                       <div className="h-8 bg-bg3 rounded w-1/2"></div>
                       <div className="h-4 bg-bg3 rounded w-full"></div>
                       <div className="h-4 bg-bg3 rounded w-3/4"></div>
                    </div>
                 </div>
              )}
            </div>

            {/* Right: Daily Quest (1 col) */}
            <div className="bg-bg2 rounded-2xl p-6 border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-poppins font-bold text-text">Today's Quest</h2>
                {dailyQuest && (
                  <div className="relative w-16 h-16">
                    <svg className="w-16 h-16 transform -rotate-90">
                      <circle cx="32" cy="32" r="28" stroke="currentColor" className="text-border" strokeWidth="5" fill="none"></circle>
                      <circle cx="32" cy="32" r="28" stroke="url(#goal-gradient)" strokeWidth="5" fill="none" strokeDasharray="175.84" strokeDashoffset={175.84 - (175.84 * (dailyQuest.progress.current / dailyQuest.progress.target))} strokeLinecap="round"></circle>
                      <defs>
                        <linearGradient id="goal-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#667eea" />
                          <stop offset="100%" stopColor="#764ba2" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-purple-600 dark:text-purple-400">{Math.round((dailyQuest.progress.current / dailyQuest.progress.target) * 100)}%</span>
                  </div>
                )}
              </div>

              {dailyQuest ? (
                <>
                  <div className="p-4 bg-bg rounded-xl border border-border mb-4">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">{dailyQuest.quest.icon || '🎯'}</span>
                      <div>
                        <p className="text-text font-semibold">{dailyQuest.quest.description}</p>
                        <p className="text-xs text-text3">
                          {dailyQuest.completed ? 'Completed!' : `${dailyQuest.progress.current} / ${dailyQuest.progress.target}`}
                        </p>
                      </div>
                    </div>
                    <div className="w-full bg-bg3 rounded-full h-2.5 overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${dailyQuest.completed ? 'bg-green-500' : 'bg-gradient-to-r from-purple-500 to-indigo-500'}`}
                        style={{ width: `${Math.min(100, (dailyQuest.progress.current / dailyQuest.progress.target) * 100)}%` }}>
                      </div>
                    </div>
                  </div>

                  {/* Reward Pill */}
                  <div className="bg-accent-soft border border-accent/20 rounded-xl p-4 text-center">
                    <p className="text-sm text-text2 mb-1">Quest Reward</p>
                    <div className="flex items-center justify-center gap-2">
                      <i className="fa-solid fa-star text-yellow-500 text-lg"></i>
                      <span className="text-xl font-bold gradient-brand bg-clip-text text-transparent">+{dailyQuest.quest.reward} XP</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-6 text-text3">
                  <p>Loading today's quest...</p>
                </div>
              )}
                </div>
              )}
            </div>
          </section>

          {/* Bottom Section: Your Books & Recent Notes */}
          <section id="bottom-section" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Your Books */}
            <div className="bg-bg2 rounded-2xl p-6 border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <i className="fa-solid fa-books text-purple-600"></i>
                  <h2 className="text-lg font-poppins font-bold text-text">Your Books</h2>
                </div>
                <button onClick={() => onNavigate('Your Library')} className="text-sm font-semibold text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 transition-colors">View All</button>
              </div>
              
              {!loading && books && books.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {books.map((b) => (
                    <div key={b.books.id} onClick={() => onNavigate('Book Info', b.books.id)} className="group cursor-pointer">
                      <div className="w-full aspect-[3/4] rounded-lg shadow-md overflow-hidden mb-3 transform group-hover:scale-105 transition-transform bg-bg">
                        {b.books.cover_url ? (
                          <img src={b.books.cover_url} alt={b.books.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 text-text3 p-2 text-center text-xs">
                            {b.books.title}
                          </div>
                        )}
                      </div>
                      <h4 className="text-sm font-semibold text-text mb-1 line-clamp-2">{b.books.title}</h4>
                      <div className="w-full bg-bg3 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${b.status === 'completed' ? 'bg-green-500' : 'bg-gradient-to-r from-blue-500 to-cyan-500'}`} style={{ width: `${Math.round((b.completion_pct || 0) * 100)}%` }}></div>
                      </div>
                      <p className="text-xs mt-1">{b.status === 'completed' ? (
                        <span className="text-green-600 font-medium">Completed</span>
                      ) : (
                        <span className="text-text3">{Math.round((b.completion_pct || 0) * 100)}% complete</span>
                      )}</p>
                    </div>
                  ))}
                </div>
              ) : !loading ? (
                <div className="text-center py-6 text-text3">
                  <p>You haven't added any books to your library yet.</p>
                  <button onClick={() => onNavigate('Library')} className="text-purple-600 mt-2 inline-block hover:underline">Browse Library</button>
                </div>
              ) : (
                <div className="animate-pulse grid grid-cols-3 gap-4">
                   <div className="w-full aspect-[3/4] bg-bg3 rounded-lg"></div>
                   <div className="w-full aspect-[3/4] bg-bg3 rounded-lg"></div>
                   <div className="w-full aspect-[3/4] bg-bg3 rounded-lg"></div>
                </div>
              )}
            </div>

            {/* Recent Notes */}
            <div className="bg-bg2 rounded-2xl p-6 border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-poppins font-bold text-text">Recent Notes</h2>
              </div>
              
              {!loading && notes && notes.length > 0 ? (
                <div className="space-y-4">
                  {notes.map((note) => (
                    <div key={note.id} className="p-4 bg-bg rounded-xl border border-border hover:border-accent/30 hover:bg-accent-soft transition-all cursor-pointer group">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-accent-soft flex items-center justify-center flex-shrink-0 group-hover:bg-accent/20 transition-colors">
                          <i className="fa-solid fa-highlighter text-purple-600 dark:text-purple-400 text-sm"></i>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-text font-medium mb-1 line-clamp-2">{getNotePreview(note.content)}</p>
                          <div className="flex items-center gap-3 text-xs text-text3">
                            <span className="truncate max-w-[150px]">{note.book_title || "Unknown Book"} {note.chapter_title ? `- ${note.chapter_title}` : ''}</span>
                            <span>•</span>
                            <span>{new Date(note.updated_at || note.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : !loading ? (
                <div className="text-center py-6 text-text3">
                  <p>No notes taken yet. Start reading and jot down your thoughts!</p>
                </div>
              ) : (
                <div className="space-y-4 animate-pulse">
                  <div className="h-16 bg-bg3 rounded-xl w-full"></div>
                  <div className="h-16 bg-bg3 rounded-xl w-full"></div>
                </div>
              )}
            </div>
          </section>
        </div>
    </>
  );
};

export default UserDashboard;
