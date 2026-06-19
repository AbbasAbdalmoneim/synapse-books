import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { apiFetch } from '../lib/api';
import HomePage from './HomePage';
import RoadmapsPage from './RoadmapsPage';
import CommunityPage from './CommunityPage';
import LibraryDashboardPage from './LibraryDashboardPage';
import AccountSettingsPage from './AccountSettingsPage';
import CoreChapterReadingPage from './CoreChapterReadingPage';
import CodeEditorPage from './CodeEditorPage';
import ContactPage from './ContactPage';
import CreatePostPage from './CreatePostPage';
import LoginPage from './LoginPage';
import PostDetailsPage from './PostDetailsPage';
import ResetPasswordPage from './ResetPasswordPage';
import SignUpPage from './SignUpPage';
import UserDashboard from './UserDashboard';
import AchievementsPage from './AchievementsPage';
import NotesPage from './NotesPage';
import AdminPage from './AdminPage';
import BookInfoPage from './BookInfoPage';
import TopicPage from './TopicPage';
import LearningPathPage from './LearningPathPage';
import DashboardLayout from './DashboardLayout';
import NoteDetailPage from './NoteDetailPage';
import OnboardingPage from './OnboardingPage';
import YourLibraryPage from './YourLibraryPage';
import Toast from './Toast';

import { 
  Layout, 
  Map, 
  Users, 
  Library, 
  Settings, 
  BookOpen, 
  Code, 
  Mail, 
  PlusSquare, 
  LogIn, 
  MessageSquare, 
  Key,
  UserPlus,
  BarChart,
  ChevronUp,
  Sun,
  Moon,
  ShieldAlert,
  LogOut,
  Loader2,
  FileText,
  Trophy,
  Construction,
  Menu,
  X
  } from 'lucide-react';

// Pages that anyone can see without logging in
const PUBLIC_PAGES = ['Home', 'Login', 'Sign Up', 'ResetPassword', 'Contact', 'Library', 'Community', 'Learning Paths'];

const PageWrapper = () => {
  const { user, loading, isAuthenticated, isAdmin, logout } = useAuth();
  const { platform_name, maintenance_mode } = useSettings();

  const [currentPage, setCurrentPage] = useState(() => {
    const url = new URL(window.location);
    return url.searchParams.get('page') || 'Home';
  });
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedLearningPathId, setSelectedLearningPathId] = useState(null);
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const notify = (msg) => setToastMessage(msg);
  const closeToast = () => setToastMessage(null);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme ? savedTheme === 'dark' : false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Sync theme with user preferences when user logs in
  useEffect(() => {
    if (user) {
      const profile = Array.isArray(user.user_profiles) ? user.user_profiles[0] : user.user_profiles;
      if (profile?.preferences?.theme) {
        setIsDarkMode(profile.preferences.theme === 'dark');
      } else {
        const stored = localStorage.getItem('theme');
        if (stored) setIsDarkMode(stored === 'dark');
      }
    }
  }, [user]);

  const visitLogged = useRef(false);
  useEffect(() => {
    if (isAuthenticated && !visitLogged.current) {
      visitLogged.current = true;
      apiFetch('/api/visit', { method: 'POST' }).catch(() => {});
    }
  }, [isAuthenticated]);

  const toggleGlobalTheme = async () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);

    if (user) {
      const profile = Array.isArray(user.user_profiles) ? user.user_profiles[0] : user.user_profiles;
      const currentPrefs = profile?.preferences || {};
      const newPrefs = { ...currentPrefs, theme: newTheme ? 'dark' : 'light' };
      
      try {
        const token = localStorage.getItem('synapse_token');
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
        await fetch(`${apiUrl}/api/auth/profile`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ preferences: newPrefs })
        });
      } catch (err) {
        console.error('Failed to sync theme preference:', err);
      }
    }
  };

  // Initial auth checks (only runs when auth state finishes loading)
  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated && !PUBLIC_PAGES.includes(currentPage)) {
        window.history.replaceState({ page: 'Login' }, '', '?page=Login');
        setCurrentPage('Login');
        setSelectedBookId(null); setSelectedTopic(null); setSelectedLearningPathId(null); setSelectedNoteId(null); setSelectedPostId(null);
      } else if (isAuthenticated) {
        if (sessionStorage.getItem('synapse_just_signed_up') === 'true') {
          sessionStorage.removeItem('synapse_just_signed_up');
          window.history.replaceState({ page: 'Onboarding' }, '', '?page=Onboarding');
          setCurrentPage('Onboarding');
          setSelectedBookId(null); setSelectedTopic(null); setSelectedLearningPathId(null); setSelectedNoteId(null); setSelectedPostId(null);
        } else if (['Login', 'Sign Up', 'ResetPassword', 'Home'].includes(currentPage)) {
          const target = isAdmin ? 'Admin' : 'Dashboard';
          window.history.replaceState({ page: target }, '', `?page=${target}`);
          setCurrentPage(target);
          setSelectedBookId(null); setSelectedTopic(null); setSelectedLearningPathId(null);
        }
      }
    }
  }, [loading, isAuthenticated, isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const handlePopState = (e) => {
      if (e.state) {
        if (e.state.page) setCurrentPage(e.state.page);
        setSelectedBookId(e.state.bookId || null);
        setSelectedTopic(e.state.topic || null);
        setSelectedLearningPathId(e.state.pathId || null);
        setSelectedNoteId(e.state.noteId || null);
        setSelectedPostId(e.state.postId || null);
      } else {
        const url = new URL(window.location);
        setCurrentPage(url.searchParams.get('page') || 'Home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    
    // Set initial state for history if missing
    if (!window.history.state) {
      window.history.replaceState({ 
        page: currentPage,
        bookId: selectedBookId,
        topic: selectedTopic,
        pathId: selectedLearningPathId,
        noteId: selectedNoteId,
        postId: selectedPostId
      }, '', `${window.location.pathname}?page=${encodeURIComponent(currentPage)}${window.location.hash}`);
    }
    return () => window.removeEventListener('popstate', handlePopState);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Centralized navigation handler
  const navigateTo = (page, bookId = null, topic = null, pathId = null, replace = false, noteId = null, postId = null) => {
    document.getElementById('main-content')?.scrollTo(0, 0);
    window.scrollTo(0, 0);
    let finalPage = page;
    let isReplace = replace;

    // Intercept auth
    if (!loading && !isAuthenticated && !PUBLIC_PAGES.includes(page)) {
      finalPage = 'Login';
      bookId = null; topic = null; pathId = null; noteId = null; postId = null;
    } else if (!loading && isAuthenticated) {
      if (['Login', 'Sign Up', 'ResetPassword'].includes(page) || (isAdmin && page === 'Home')) {
        finalPage = isAdmin ? 'Admin' : 'Dashboard';
        bookId = null; topic = null; pathId = null; noteId = null; postId = null;
      }
    }

    if (isReplace) {
      window.history.replaceState({ page: finalPage, bookId, topic, pathId, noteId, postId }, '', `?page=${encodeURIComponent(finalPage)}`);
    } else {
      window.history.pushState({ page: finalPage, bookId, topic, pathId, noteId, postId }, '', `?page=${encodeURIComponent(finalPage)}`);
    }

    setCurrentPage(finalPage);
    setSelectedBookId(bookId);
    setSelectedTopic(topic);
    setSelectedLearningPathId(pathId);
    setSelectedNoteId(noteId);
    setSelectedPostId(postId);
    document.getElementById('main-content')?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  };

  const handleBack = (fallbackPage) => {
    if (window.history.length > 2 || (window.history.state && window.history.state.page !== currentPage)) {
      window.history.back();
    } else {
      navigateTo(fallbackPage);
    }
  };

  const navigate = (pageName) => navigateTo(pageName);

  // ── Build the pages array ──────────────────────────────────
  // Public pages (visible to everyone)
  const pages = [
    { name: 'Home', icon: <Layout className="w-4 h-4" />, public: true, component: <HomePage onNavigate={navigate} /> },
    { name: 'Contact', icon: <Mail className="w-4 h-4" />, public: true, component: <ContactPage onNavigate={navigate} /> },
    { name: 'Library', icon: <Library className="w-4 h-4" />, public: true, component: <LibraryDashboardPage onNavigate={navigateTo} onBookSelect={(bookId) => { if (!isAuthenticated) { notify('Please log in to read this book.'); return; } navigateTo('Book Info', bookId); }} onTopicSelect={(topicId) => { if (!isAuthenticated) { notify('Please log in to explore this topic.'); return; } navigateTo('Topic', null, topicId); }} onNotify={notify} /> },
    { name: 'Learning Paths', icon: <Map className="w-4 h-4" />, public: true, component: <RoadmapsPage onBookSelect={(bookId) => { if (!isAuthenticated) { notify('Please log in to read this book.'); return; } navigateTo('Book Info', bookId); }} onNotify={notify} /> },
    { name: 'Community', icon: <Users className="w-4 h-4" />, public: true, component: <CommunityPage onNotify={notify} onNavigate={navigateTo} /> },
  ];

  // Auth pages (only show when NOT logged in)
  if (!isAuthenticated) {
    pages.push(
      { name: 'Login', icon: <LogIn className="w-4 h-4" />, public: true, component: <LoginPage onNavigate={navigate} /> },
      { name: 'Sign Up', icon: <UserPlus className="w-4 h-4" />, public: true, component: <SignUpPage onNavigate={navigate} /> },
      { name: 'ResetPassword', icon: <Key className="w-4 h-4" />, public: true, component: <ResetPasswordPage onNavigate={navigate} /> },
    );
  }

  // Authenticated-only pages
  if (isAuthenticated) {
    pages.push({
      name: 'Onboarding',
      component: <OnboardingPage onComplete={() => navigateTo('Dashboard')} onThemeChange={setIsDarkMode} />
    });

    if (isAdmin) {
      pages.push({ name: 'Admin', icon: <ShieldAlert className="w-4 h-4" />, component: <AdminPage onNavigate={navigateTo} onPathSelect={(pathId) => navigateTo('Learning Path', null, null, pathId)} isDarkMode={isDarkMode} onThemeToggle={toggleGlobalTheme} /> });
    } else {
      pages.push(
        { name: 'Dashboard', icon: <BarChart className="w-4 h-4" />, component: <UserDashboard onNavigate={navigateTo} /> },
        { name: 'Achievements', icon: <Trophy className="w-4 h-4" />, component: <AchievementsPage /> },
        { name: 'Notes', icon: <FileText className="w-4 h-4" />, component: <NotesPage onNavigate={navigateTo} /> },
      );
    }

    pages.push(
      { name: 'Reading', icon: <BookOpen className="w-4 h-4" />, hidden: true, component: <CoreChapterReadingPage bookId={selectedBookId} onBack={() => handleBack('Library')} /> },
      { name: 'Editor', icon: <Code className="w-4 h-4" />, component: <CodeEditorPage /> },
      { name: 'Settings', icon: <Settings className="w-4 h-4" />, component: <AccountSettingsPage isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} onNavigate={navigate} /> },
      { name: 'Book Info', icon: <BookOpen className="w-4 h-4" />, hidden: true, component: <BookInfoPage bookId={selectedBookId} onBack={() => handleBack('Library')} onStartReading={() => navigateTo('Reading', selectedBookId)} onNavigate={navigateTo} /> },
      { name: 'Post Detail', icon: <MessageSquare className="w-4 h-4" />, hidden: true, component: <PostDetailsPage postId={selectedPostId} onBack={() => handleBack('Community')} onNavigate={navigateTo} /> },
      { name: 'Create Post', icon: <PlusSquare className="w-4 h-4" />, hidden: true, component: <CreatePostPage onBack={() => handleBack('Community')} onNavigate={navigateTo} /> },
      { name: 'Topic', icon: <Library className="w-4 h-4" />, hidden: true, component: <TopicPage topicId={selectedTopic} onBookSelect={(bookId) => navigateTo('Book Info', bookId)} onBack={() => handleBack('Library')} /> },
      { name: 'Learning Path', icon: <Map className="w-4 h-4" />, hidden: true, component: <LearningPathPage pathId={selectedLearningPathId} onBack={() => handleBack('Learning Paths')} onBookSelect={(bookId) => navigateTo('Book Info', bookId)} /> },
      { name: 'Note Detail', icon: <FileText className="w-4 h-4" />, hidden: true, component: <NoteDetailPage noteId={selectedNoteId} onBack={() => handleBack('Notes')} onNavigate={navigateTo} /> },
      { name: 'Your Library', icon: <BookOpen className="w-4 h-4" />, hidden: true, component: <YourLibraryPage onNavigate={navigateTo} /> },
    );
  }

  // Admin-only page
  if (isAdmin) {
    pages.push(
      { name: 'Admin', icon: <ShieldAlert className="w-4 h-4" />, component: <AdminPage onNavigate={navigateTo} onPathSelect={(pathId) => navigateTo('Learning Path', null, null, pathId)} isDarkMode={isDarkMode} onThemeToggle={toggleGlobalTheme} /> },
    );
  }

  const PLACEHOLDER_PAGES = ['Editor'];
  const isPlaceholder = PLACEHOLDER_PAGES.includes(currentPage);
  const CurrentComponent = pages.find(p => p.name === currentPage)?.component || <HomePage onNavigate={navigate} />;
  const renderComponent = isPlaceholder ? (
    <div className="relative">
      <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-bg/80 backdrop-blur-sm">
        <div className="bg-bg2/90 backdrop-blur-xl border border-border rounded-[32px] p-12 max-w-md mx-6 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Construction className="w-8 h-8 text-white" />
          </div>
          <h2 className="font-display text-2xl font-bold text-text mb-3">Coming Soon</h2>
          <p className="text-text2 text-base leading-relaxed mb-8">This feature is under construction and will be available in a future update.</p>
          <button onClick={() => navigateTo('Dashboard')} className="bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-8 py-3 rounded-2xl font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all">
            Back to Dashboard
          </button>
        </div>
      </div>
      {CurrentComponent}
    </div>
  ) : CurrentComponent;

  // ── Maintenance mode ──────────────────────────────────────
  if (maintenance_mode && !isAdmin) {
    return (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center gap-6 px-4">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-xl shadow-purple-500/20">
          <Construction className="w-10 h-10 text-white" />
        </div>
        <h1 className="font-display font-bold text-4xl text-text text-center">{platform_name}</h1>
        <p className="text-text2 text-lg text-center max-w-md">
          We're currently performing scheduled maintenance. The site will be back shortly.
        </p>
      </div>
    );
  }

  // ── Loading screen ─────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-lg shadow-purple-500/30 animate-pulse">
          <Loader2 className="w-8 h-8 text-white animate-spin" />
        </div>
        <p className="text-text2 text-sm font-medium animate-pulse">Loading Synapse...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen transition-colors duration-300">
      {/* Guest sidebar for browseable pages */}
      {!isAuthenticated && ['Library', 'Community', 'Learning Paths', 'Contact'].includes(currentPage) && (
        <>
          <style>{`
            @keyframes gradient-shift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
            @keyframes sidebar-glow { 0%, 100% { box-shadow: 0 0 20px rgba(124,109,250,0.15); } 50% { box-shadow: 0 0 40px rgba(124,109,250,0.3); } }
            .animate-gradient { background-size: 200% 200%; animation: gradient-shift 8s ease infinite; }
          `}</style>

          {/* Mobile top bar */}
          <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-bg/95 backdrop-blur-xl border-b border-border/50 flex items-center justify-between px-4 z-[110]">
            <button onClick={() => setIsMobileSidebarOpen(true)} className="p-2 text-text hover:bg-bg2 rounded-lg transition-colors">
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('Home')}>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm">
                <i className="fa-solid fa-brain text-white text-sm"></i>
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button onClick={() => navigate('Login')} className="flex items-center gap-1.5 text-text3 hover:text-text text-[10px] font-bold px-2.5 py-1.5 uppercase tracking-widest transition-colors rounded-lg hover:bg-bg2/50">
                <i className="fa-solid fa-right-to-bracket text-[9px]" />
                Login
              </button>
              <button onClick={() => navigate('Sign Up')} className="flex items-center gap-1.5 bg-gradient-to-r from-accent to-purple-600 text-white text-[10px] font-extrabold px-3.5 py-1.5 rounded-full shadow-glow2 hover:scale-105 transition-all duration-200 tracking-wide">
                <i className="fa-solid fa-user-plus text-[9px]" />
                Sign Up
              </button>
            </div>
          </div>

          {/* Mobile overlay */}
          {isMobileSidebarOpen && (
            <div className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[105]" onClick={() => setIsMobileSidebarOpen(false)} />
          )}

          {/* Sidebar */}
          <aside className={`fixed left-0 top-0 h-full w-64 z-[110] flex flex-col bg-bg/60 backdrop-blur-2xl border-r border-border/20 shadow-2xl transition-transform duration-300 ease-in-out ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>

            {/* Animated gradient border */}
            <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-accent via-accent2 to-purple-600 animate-gradient" />

            {/* Logo */}
            <div className="h-20 flex items-center gap-3 px-6 border-b border-border/20 relative">
              <button className="lg:hidden absolute -right-12 top-1/2 -translate-y-1/2 w-8 h-8 bg-bg/80 backdrop-blur rounded-lg border border-border/30 flex items-center justify-center text-text3 hover:text-text transition-colors" onClick={() => setIsMobileSidebarOpen(false)}>
                <X className="w-4 h-4" />
              </button>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm shrink-0">
                <i className="fa-solid fa-brain text-white text-sm"></i>
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>
            </div>

            {/* Nav items */}
            <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto overflow-x-hidden">
              {[
                { name: 'Home', target: 'Home', icon: 'fa-house' },
                { name: 'Library', target: 'Library', icon: 'fa-book-open' },
                { name: 'Roadmaps', target: 'Learning Paths', icon: 'fa-road' },
                { name: 'Community', target: 'Community', icon: 'fa-users' },
                { name: 'Contact', target: 'Contact', icon: 'fa-envelope' },
              ].map((item, i) => {
                const isActive = currentPage === item.target;
                return (
                  <button
                    key={item.name}
                    onClick={() => { setIsMobileSidebarOpen(false); navigate(item.target); }}
                    style={{ animationDelay: `${i * 80}ms` }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all duration-300 text-sm uppercase tracking-widest group relative overflow-hidden
                      ${isActive 
                        ? 'text-accent bg-gradient-to-r from-accent/20 to-transparent shadow-[0_0_20px_-5px_rgba(124,109,250,0.3)]' 
                        : 'text-text2 hover:text-accent hover:bg-accent/5 hover:scale-[1.02]'
                      }
                      animate-in fade-in slide-in-from-left-4 fill-mode-both`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full bg-gradient-to-b from-accent to-accent2 shadow-[0_0_8px_rgba(124,109,250,0.5)]" />
                    )}
                    <i className={`fa-solid ${item.icon} text-base w-6 text-center transition-all duration-300 group-hover:scale-110 ${isActive ? 'drop-shadow-[0_0_8px_rgba(124,109,250,0.5)]' : ''}`} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>

            {/* Auth buttons */}
            <div className="px-4 py-5 border-t border-border/20 space-y-3">
              <p className="text-[9px] font-bold text-text3 uppercase tracking-[0.3em] text-center">Account</p>
              <button onClick={() => navigate('Login')} className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl border border-border/40 text-text3 hover:text-accent hover:border-accent/40 hover:bg-accent/5 hover:scale-[1.02] transition-all duration-200 text-[11px] font-bold uppercase tracking-[0.2em] group">
                <i className="fa-solid fa-right-to-bracket text-xs transition-transform group-hover:-translate-x-0.5" />
                Login
              </button>
              <button onClick={() => navigate('Sign Up')} className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl bg-gradient-to-r from-accent via-accent to-purple-600 text-white font-extrabold text-[11px] uppercase tracking-[0.2em] shadow-lg hover:shadow-[0_0_30px_-5px_rgba(124,109,250,0.6)] hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 group">
                <i className="fa-solid fa-user-plus text-xs transition-transform group-hover:scale-110" />
                Sign Up
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Page Content */}
      <div className={`flex-1 ${!isAuthenticated && ['Library', 'Community', 'Learning Paths', 'Contact'].includes(currentPage) ? 'lg:ml-64' : ''}`}>
        {(['Dashboard', 'Achievements', 'Settings', 'Learning Path', 'Topic', 'Book Info', 'Notes', 'Note Detail', 'Your Library', 'Post Detail', 'Create Post'].includes(currentPage) || (isAuthenticated && ['Library', 'Learning Paths', 'Community', 'Contact'].includes(currentPage))) ? (
          <DashboardLayout currentPage={currentPage} onNavigate={navigate}>
            {renderComponent}
          </DashboardLayout>
        ) : (
          <div id="main-content" className={!isAuthenticated && ['Library', 'Community', 'Learning Paths', 'Contact'].includes(currentPage) ? 'pt-16 lg:pt-0' : ''}>
            {renderComponent}
          </div>
        )}
      </div>

      <Toast
        message={toastMessage}
        onLogin={() => { closeToast(); navigate('Login'); }}
        onSignUp={() => { closeToast(); navigate('Sign Up'); }}
        onClose={closeToast}
      />
    </div>
  );
};

export default PageWrapper;
