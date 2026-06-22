import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { apiFetch } from '../lib/api';

const UserDashboard = ({ onNavigate }) => {
  const { user } = useAuth();
  const { toggleNotifications, notifUnreadCount, setPanelPosition, setTriggerEl } = useNotifications();
  const notifBtnRef = useRef(null);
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
  const [timeLeft, setTimeLeft] = useState('');
  const [fetchTrigger, setFetchTrigger] = useState(0);

  const greetings = [
    "Welcome back",
    "Ready to learn?",
    "Great to see you",
    "Let's get started",
    "Happy learning"
  ];

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const nextUtcMidnight = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
      const diffMs = nextUtcMidnight - now;

      if (diffMs <= 0) {
        setFetchTrigger(prev => prev + 1);
        return "00:00:00";
      }

      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

      const formatNum = (num) => String(num).padStart(2, '0');

      return `${formatNum(hours)}:${formatNum(minutes)}:${formatNum(seconds)}`;
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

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
  }, [user?.id, fetchTrigger]);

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
        } else if (content.trim().startsWith('{')) {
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
      if (parsed && typeof parsed === 'object') {
        if (parsed.title) return parsed.title + (parsed.body ? ' — ' + parsed.body.slice(0, 80) : '');
        if (parsed.body) return parsed.body.slice(0, 100);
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
        {/* Dashboard Content */}
        <div className="p-4 md:p-8 space-y-6 md:space-y-8">
          {/* Welcome Greeting */}
          <div className="flex items-start justify-between gap-4 pb-2">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl md:text-3xl font-display font-bold text-text flex items-center gap-3">
                <i className="fa-solid fa-house-user text-purple-600 shrink-0 text-xl md:text-2xl"></i>
                <span>{greeting}, {(user?.full_name || "User").split(' ')[0]} 👋</span>
              </h1>
              <p className="text-xs md:text-sm text-text3 font-medium">Here is an overview of your progress and learning achievements today.</p>
            </div>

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
              className="relative w-10 h-10 rounded-full bg-bg2 border border-border hover:bg-bg3 hover:shadow-md flex items-center justify-center transition-all cursor-pointer flex-shrink-0"
            >
              <i className="fa-solid fa-bell text-text2 text-lg"></i>
              {notifUnreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-bg2"></span>
              )}
            </button>
          </div>
          {/* Gamification Stats Row */}
          <section id="stats-section" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {/* Total XP Card */}
            <div className="bg-bg2 rounded-2xl p-5 md:p-6 border border-border shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
                  <i className="fa-solid fa-star text-white text-lg md:text-xl"></i>
                </div>
                <span className="text-[10px] md:text-xs font-semibold text-text3 uppercase tracking-wider">Total XP</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-text mb-1">{user?.xp_points || 0}</h3>
              {gamification?.progress && (
                <div className="mt-2">
                  <div className="flex justify-between text-[10px] md:text-xs text-text3 mb-1">
                    <span>{gamification.progress.currentXp} / {gamification.progress.nextLevelXp}</span>
                    <span>{gamification.progress.remaining} to next level</span>
                  </div>
                  <div className="w-full bg-bg3 rounded-full h-1.5 md:h-2 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all" style={{ width: `${gamification.progress.percentage}%` }}></div>
                  </div>
                </div>
              )}
            </div>

            {/* Current Level Card */}
            <div className="bg-bg2 rounded-2xl p-5 md:p-6 border border-border shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className="relative">
                  <svg viewBox="0 0 48 48" className="w-10 h-10 md:w-12 md:h-12 transform -rotate-90">
                    <circle cx="24" cy="24" r="20" stroke="currentColor" className="text-border" strokeWidth="4" fill="none"></circle>
                    <circle cx="24" cy="24" r="20" stroke="url(#xp-gradient)" strokeWidth="4" fill="none" strokeDasharray="125.6" strokeDashoffset="25" strokeLinecap="round"></circle>
                    <defs>
                      <linearGradient id="xp-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#667eea" />
                        <stop offset="100%" stopColor="#764ba2" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] md:text-xs font-bold text-purple-600 dark:text-purple-400">{user?.level || 1}</span>
                </div>
                <span className="text-[10px] md:text-xs font-semibold text-text3 uppercase tracking-wider">Current Level</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-text mb-1">
                Level {user?.level || 1}
                {gamification?.tier && <span className="text-sm md:text-lg ml-2 text-text3">{gamification.tier.icon} {gamification.tier.name}</span>}
              </h3>
              {gamification?.rank && (
                <p className="text-xs md:text-sm text-text3">#{gamification.rank.position} of {gamification.rank.total} learners</p>
              )}
            </div>

            {/* Day Streak Card */}
            <div className="bg-bg2 rounded-2xl p-5 md:p-6 border border-border shadow-sm hover:shadow-md transition-all sm:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-lg">
                  <i className="fa-solid fa-fire text-white text-lg md:text-xl"></i>
                </div>
                <span className="text-[10px] md:text-xs font-semibold text-text3 uppercase tracking-wider">Day Streak</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-text mb-1">{Array.isArray(user?.streaks) ? user?.streaks[0]?.current_streak : user?.streaks?.current_streak || 0} Days</h3>
              {gamification?.streak_days >= 3 && (
                <p className="text-xs md:text-sm text-orange-500 font-semibold">
                  {gamification.streak_days >= 7 ? '1.5x XP bonus active! 🔥' : '1.2x XP bonus active! 🔥'}
                </p>
              )}
            </div>
          </section>

          {/* Main Content 65/35 Split */}
          <section id="main-content-section" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Current Learning Path (2 cols) */}
            <div className="lg:col-span-2 bg-bg2 rounded-2xl p-5 md:p-8 border border-border shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <h2 className="text-lg md:text-xl font-poppins font-bold text-text line-clamp-1">Current Learning Path{currentPath ? `: ${currentPath.learning_paths?.title}` : ''}</h2>
                {currentPath && (
                  <span className="px-3 py-1 bg-accent-soft text-purple-700 dark:text-purple-400 rounded-full text-xs font-semibold border border-accent/10 whitespace-nowrap">
                    {currentPath.completed_count || 0}/{currentPath.total_count || 0} books
                  </span>
                )}
              </div>

              {!loading && currentPath ? (
                <>
                  <div className="flex flex-col md:flex-row gap-6 mb-6">
                    <div className="w-full md:w-40 h-48 md:h-56 rounded-xl shadow-lg overflow-hidden flex-shrink-0 bg-bg">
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
                        <h3 className="text-xl md:text-2xl font-bold text-text mb-2">{currentPath.learning_paths?.title}</h3>
                        <p className="text-sm md:text-base text-text2 mb-4 line-clamp-3">{currentPath.learning_paths?.description || 'No description available.'}</p>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs md:text-sm font-semibold text-text2">Overall Progress</span>
                          <span className="text-lg md:text-xl font-bold text-blue-600 dark:text-blue-400">{Math.round(currentPath.overall_progress || 0)}%</span>
                        </div>
                        <div className="w-full bg-bg3 rounded-full h-2 md:h-2.5 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full shadow-lg transition-all" style={{ width: `${Math.round(currentPath.overall_progress || 0)}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => onNavigate('Learning Path', null, null, currentPath.learning_paths?.id)}
                    className="w-full py-3 md:py-4 gradient-brand text-white font-bold text-base md:text-lg rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all"
                  >
                    Resume Learning
                    <i className="fa-solid fa-arrow-right ml-2"></i>
                  </button>
                </>
              ) : !loading ? (
                <div className="text-center py-6 md:py-8">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-bg mx-auto rounded-full flex items-center justify-center mb-4">
                    <i className="fa-solid fa-road text-2xl md:text-3xl text-text3"></i>
                  </div>
                  <h3 className="text-base md:text-lg font-bold text-text mb-2">No active learning paths</h3>
                  <p className="text-sm text-text2 mb-6">Start your journey by enrolling in a learning path.</p>
                  <button onClick={() => onNavigate('Learning Paths')} className="inline-block px-6 py-2.5 md:py-3 gradient-brand text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all">
                    Explore Paths
                  </button>
                </div>
              ) : (
                 <div className="animate-pulse flex flex-col md:flex-row gap-6">
                    <div className="w-full md:w-40 h-48 md:h-56 bg-bg3 rounded-xl"></div>
                    <div className="flex-1 space-y-4">
                       <div className="h-8 bg-bg3 rounded w-1/2"></div>
                       <div className="h-4 bg-bg3 rounded w-full"></div>
                       <div className="h-4 bg-bg3 rounded w-3/4"></div>
                    </div>
                 </div>
              )}
            </div>

            {/* Right: Daily Quest (1 col) */}
            <div className="bg-bg2 rounded-2xl p-5 md:p-6 border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-poppins font-bold text-text">Today's Quest</h2>
                  {timeLeft && (
                    <div className="flex items-center gap-1.5 mt-1 text-xs text-text2 bg-bg3/50 px-2 py-0.5 rounded-md border border-border/50 w-fit">
                      <i className="fa-regular fa-clock text-purple-500 dark:text-purple-400 animate-pulse"></i>
                      <span className="font-medium">New quest in <span className="text-purple-600 dark:text-purple-400 font-mono font-semibold">{timeLeft}</span></span>
                    </div>
                  )}
                </div>
                {dailyQuest && (
                  <div className="relative w-14 h-14 md:w-16 md:h-16">
                    <svg viewBox="0 0 56 56" className="w-14 h-14 md:w-16 md:h-16 transform -rotate-90">
                      <circle cx="28" cy="28" r="24" stroke="currentColor" className="text-border" strokeWidth="5" fill="none"></circle>
                      <circle cx="28" cy="28" r="24" stroke="url(#goal-gradient)" strokeWidth="5" fill="none" strokeDasharray="150.72" strokeDashoffset={150.72 - (150.72 * (dailyQuest.progress.current / dailyQuest.progress.target))} strokeLinecap="round"></circle>
                      <defs>
                        <linearGradient id="goal-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#667eea" />
                          <stop offset="100%" stopColor="#764ba2" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-xs md:text-sm font-bold text-purple-600 dark:text-purple-400">{Math.round((dailyQuest.progress.current / dailyQuest.progress.target) * 100)}%</span>
                  </div>
                )}
              </div>

              {dailyQuest ? (
                <>
                  <div className="p-4 bg-bg rounded-xl border border-border mb-4">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-xl md:text-2xl">{dailyQuest.quest.icon || '🎯'}</span>
                      <div>
                        <p className="text-text font-semibold text-sm md:text-base">{dailyQuest.quest.description}</p>
                        <p className="text-[10px] md:text-xs text-text3">
                          {dailyQuest.progress.current >= dailyQuest.progress.target ? 'Completed!' : `${dailyQuest.progress.current} / ${dailyQuest.progress.target}`}
                        </p>
                      </div>
                    </div>
                    <div className="w-full bg-bg3 rounded-full h-2 overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${dailyQuest.progress.current >= dailyQuest.progress.target ? 'bg-green-500' : 'bg-gradient-to-r from-purple-500 to-indigo-500'}`}
                        style={{ width: `${Math.min(100, (dailyQuest.progress.current / dailyQuest.progress.target) * 100)}%` }}>
                      </div>
                    </div>
                  </div>

                  {/* Reward Pill */}
                  <div className="bg-accent-soft border border-accent/20 rounded-xl p-3 md:p-4 text-center">
                    <p className="text-xs md:text-sm text-text2 mb-1">Quest Reward</p>
                    <div className="flex items-center justify-center gap-2">
                      <i className="fa-solid fa-star text-yellow-500 text-base md:text-lg"></i>
                      <span className="text-lg md:text-xl font-bold bg-gradient-brand bg-clip-text text-transparent">+{dailyQuest.quest.reward} XP</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-6 text-text3">
                  <p className="text-sm">Loading today's quest...</p>
                </div>
              )}
            </div>
          </section>

          {/* Bottom Section: Your Books & Recent Notes */}
          <section id="bottom-section" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Your Books */}
            <div className="bg-bg2 rounded-2xl p-5 md:p-6 border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <i className="fa-solid fa-books text-purple-600"></i>
                  <h2 className="text-lg font-poppins font-bold text-text">Your Books</h2>
                </div>
                <button onClick={() => onNavigate('Your Library')} className="text-sm font-semibold text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 transition-colors">View All</button>
              </div>
              
              {!loading && books && books.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {books.map((b) => (
                    <div key={b.books.id} onClick={() => onNavigate('Book Info', b.books.id)} className="group cursor-pointer">
                      <div className="w-full aspect-[3/4] rounded-lg shadow-md overflow-hidden mb-3 transform group-hover:scale-105 transition-transform bg-bg">
                        {b.books.cover_url ? (
                          <img src={b.books.cover_url} alt={b.books.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 text-text3 p-2 text-center text-[10px] md:text-xs">
                            {b.books.title}
                          </div>
                        )}
                      </div>
                      <h4 className="text-xs md:text-sm font-semibold text-text mb-1 line-clamp-1 md:line-clamp-2">{b.books.title}</h4>
                      <div className="w-full bg-bg3 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${b.status === 'completed' ? 'bg-green-500' : 'bg-gradient-to-r from-blue-500 to-cyan-500'}`} style={{ width: `${Math.round((b.completion_pct || 0) * 100)}%` }}></div>
                      </div>
                      <p className="text-[10px] md:text-xs mt-1">{b.status === 'completed' ? (
                        <span className="text-green-600 font-medium">Completed</span>
                      ) : (
                        <span className="text-text3">{Math.round((b.completion_pct || 0) * 100)}% complete</span>
                      )}</p>
                    </div>
                  ))}
                </div>
              ) : !loading ? (
                <div className="text-center py-6 text-text3">
                  <p className="text-sm">You haven't added any books yet.</p>
                  <button onClick={() => onNavigate('Library')} className="text-purple-600 mt-2 inline-block hover:underline text-sm">Browse Library</button>
                </div>
              ) : (
                <div className="animate-pulse grid grid-cols-2 sm:grid-cols-3 gap-4">
                   <div className="w-full aspect-[3/4] bg-bg3 rounded-lg"></div>
                   <div className="w-full aspect-[3/4] bg-bg3 rounded-lg"></div>
                   <div className="w-full aspect-[3/4] bg-bg3 rounded-lg hidden sm:block"></div>
                </div>
              )}
            </div>

            {/* Recent Notes */}
            <div className="bg-bg2 rounded-2xl p-5 md:p-6 border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-poppins font-bold text-text">Recent Notes</h2>
              </div>
              
              {!loading && notes && notes.length > 0 ? (
                <div className="space-y-4">
                  {notes.map((note) => (
                    <div key={note.id} onClick={() => onNavigate('Note Detail', null, null, null, false, note.id)} className="p-3 md:p-4 bg-bg rounded-xl border border-border hover:border-accent/30 hover:bg-accent-soft transition-all cursor-pointer group">
                      <div className="flex items-start gap-3">
                        <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-accent-soft flex items-center justify-center flex-shrink-0 group-hover:bg-accent/20 transition-colors">
                          <i className="fa-solid fa-highlighter text-purple-600 dark:text-purple-400 text-xs md:text-sm"></i>
                        </div>
                        <div className="flex-1 min-w-0">
                          {(() => {
                            let title = '';
                            let body = '';
                            try {
                              const parsed = typeof note.content === 'string' ? JSON.parse(note.content) : note.content;
                              if (Array.isArray(parsed)) {
                                const text = parsed.map(b => (b.content || []).map(c => c.text).join('')).join('\n');
                                title = text.split('\n')[0] || '';
                                body = text.split('\n').slice(1).join('\n');
                              } else if (parsed && typeof parsed === 'object') {
                                title = parsed.title || '';
                                body = parsed.body || '';
                                if (Array.isArray(body)) {
                                  body = body.map(b => (b.content && Array.isArray(b.content) ? b.content.map(c => c.text || '').join('') : '')).join(' ').trim();
                                }
                              } else {
                                body = String(note.content);
                              }
                            } catch { body = String(note.content); }
                            return (
                              <div className="flex flex-col">
                                {title && <p className="text-sm font-bold text-text truncate">{title}</p>}
                                {body && <p className="text-xs text-text2 mt-0.5 line-clamp-2">{body}</p>}
                                {!title && !body && <p className="text-xs text-text3 italic">Empty note</p>}
                              </div>
                            );
                          })()}
                          <div className="flex flex-wrap items-center gap-2 md:gap-3 text-[10px] md:text-xs text-text3 mt-2">
                            <span className="truncate max-w-[120px] md:max-w-[150px]">{note.book_title || "Unknown Book"}</span>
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
                  <p className="text-sm">No notes taken yet.</p>
                </div>
              ) : (
                <div className="space-y-4 animate-pulse">
                  <div className="h-14 md:h-16 bg-bg3 rounded-xl w-full"></div>
                  <div className="h-14 md:h-16 bg-bg3 rounded-xl w-full"></div>
                </div>
              )}
            </div>
          </section>
        </div>
    </>
  );
};

export default UserDashboard;
