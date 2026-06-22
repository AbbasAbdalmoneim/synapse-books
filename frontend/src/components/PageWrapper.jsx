import React, { useState, useEffect, useLayoutEffect, useRef, Suspense } from 'react';
import { flushSync } from 'react-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { apiFetch } from '../lib/api';
import DashboardLayout from './DashboardLayout';
import Toast from './Toast';

const HomePage = React.lazy(() => import('./HomePage'));
const RoadmapsPage = React.lazy(() => import('./RoadmapsPage'));
const CommunityPage = React.lazy(() => import('./CommunityPage'));
const LibraryDashboardPage = React.lazy(() => import('./LibraryDashboardPage'));
const AccountSettingsPage = React.lazy(() => import('./AccountSettingsPage'));
const CoreChapterReadingPage = React.lazy(() => import('./CoreChapterReadingPage'));
const ContactPage = React.lazy(() => import('./ContactPage'));
const CreatePostPage = React.lazy(() => import('./CreatePostPage'));
const LoginPage = React.lazy(() => import('./LoginPage'));
const PostDetailsPage = React.lazy(() => import('./PostDetailsPage'));
const ResetPasswordPage = React.lazy(() => import('./ResetPasswordPage'));
const SignUpPage = React.lazy(() => import('./SignUpPage'));
const UserDashboard = React.lazy(() => import('./UserDashboard'));
const AchievementsPage = React.lazy(() => import('./AchievementsPage'));
const NotesPage = React.lazy(() => import('./NotesPage'));
const AdminPage = React.lazy(() => import('./AdminPage'));
const BookInfoPage = React.lazy(() => import('./BookInfoPage'));
const LearningPathPage = React.lazy(() => import('./LearningPathPage'));
const NoteDetailPage = React.lazy(() => import('./NoteDetailPage'));
const OnboardingPage = React.lazy(() => import('./OnboardingPage'));
const PrivacyPolicyPage = React.lazy(() => import('./PrivacyPolicyPage'));
const TermsOfServicePage = React.lazy(() => import('./TermsOfServicePage'));
const YourLibraryPage = React.lazy(() => import('./YourLibraryPage'));

const PageLoading = () => (
  <div className="min-h-screen bg-bg flex flex-col items-center justify-center gap-4">
    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-lg shadow-purple-500/30 animate-pulse">
      <svg className="w-8 h-8 text-white animate-spin" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    </div>
    <p className="text-text2 text-sm font-medium animate-pulse">Loading...</p>
  </div>
);

import { 
  Layout, 
  Map, 
  Users, 
  Library, 
  Settings, 
  BookOpen, 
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
  Construction
  } from 'lucide-react';

// Pages that anyone can see without logging in
const PUBLIC_PAGES = ['Home', 'Login', 'Sign Up', 'ResetPassword', 'Contact', 'Library', 'Community', 'Learning Paths', 'Privacy Policy', 'Terms of Service'];

const PageWrapper = () => {
  const { user, loading, isAuthenticated, isAdmin, logout, refreshUser } = useAuth();
  const { platform_name, maintenance_mode } = useSettings();

  const [currentPage, setCurrentPage] = useState(() => {
    const url = new URL(window.location);
    return url.searchParams.get('page') || 'Home';
  });
  const [selectedBookId, setSelectedBookId] = useState(() => {
    const url = new URL(window.location);
    return url.searchParams.get('bookId') || null;
  });
  const [selectedTopic, setSelectedTopic] = useState(() => {
    const url = new URL(window.location);
    return url.searchParams.get('topic') || null;
  });
  const [selectedLearningPathId, setSelectedLearningPathId] = useState(() => {
    const url = new URL(window.location);
    return url.searchParams.get('pathId') || null;
  });
  const [selectedNoteId, setSelectedNoteId] = useState(() => {
    const url = new URL(window.location);
    return url.searchParams.get('noteId') || null;
  });
  const [selectedPostId, setSelectedPostId] = useState(() => {
    const url = new URL(window.location);
    return url.searchParams.get('postId') || null;
  });
  const [toastMessage, setToastMessage] = useState(null);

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

  const toggleGlobalTheme = async (e) => {
    const newTheme = !isDarkMode;

    const applyTheme = () => {
      setIsDarkMode(newTheme);
    };

    if (document.startViewTransition) {
      document.documentElement.classList.add('theme-transitioning');

      const transition = document.startViewTransition(() => {
        flushSync(() => applyTheme());
      });

      transition.finished.then(() => {
        document.documentElement.classList.remove('theme-transitioning');
      });
    } else {
      applyTheme();
    }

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

  // Initial auth checks — run before paint to prevent flash
  useLayoutEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        if (!PUBLIC_PAGES.includes(currentPage)) {
          window.history.replaceState({ page: 'Login' }, '', '?page=Login');
          setCurrentPage('Login');
        }
        setSelectedBookId(null); setSelectedTopic(null); setSelectedLearningPathId(null); setSelectedNoteId(null); setSelectedPostId(null);
      } else if (isAuthenticated) {
        const profile = Array.isArray(user?.user_profiles) ? user.user_profiles[0] : user?.user_profiles;
        
        // Admin and accounts created more than 5 mins ago (or with active XP) bypass onboarding
        const isUserAdmin = user?.role === 'admin';
        const isExistingUser = (() => {
          if (!user) return false;
          if (user.xp_points > 0 || user.level > 1) return true;
          if (user.created_at) {
            const ageMs = Date.now() - new Date(user.created_at).getTime();
            if (ageMs > 5 * 60 * 1000) return true;
          }
          return false;
        })();

        const hasOnboarded = isUserAdmin || isExistingUser || !!(
          profile?.preferences?.onboarded || 
          (profile?.interests && profile.interests.length > 0) || 
          profile?.preferences?.theme
        );

        if (!hasOnboarded) {
          if (currentPage !== 'Onboarding') {
            window.history.replaceState({ page: 'Onboarding' }, '', '?page=Onboarding');
            setCurrentPage('Onboarding');
            setSelectedBookId(null); setSelectedTopic(null); setSelectedLearningPathId(null); setSelectedNoteId(null); setSelectedPostId(null);
          }
        } else {
          if (['Login', 'Sign Up', 'ResetPassword', 'Home', 'Onboarding'].includes(currentPage)) {
            const target = isAdmin ? 'Admin' : 'Dashboard';
            window.history.replaceState({ page: target }, '', `?page=${target}`);
            setCurrentPage(target);
            setSelectedBookId(null); setSelectedTopic(null); setSelectedLearningPathId(null);
          }
        }
      }
    }
  }, [loading, isAuthenticated, isAdmin, currentPage, user]);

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
        setSelectedBookId(url.searchParams.get('bookId') || null);
        setSelectedTopic(url.searchParams.get('topic') || null);
        setSelectedLearningPathId(url.searchParams.get('pathId') || null);
        setSelectedNoteId(url.searchParams.get('noteId') || null);
        setSelectedPostId(url.searchParams.get('postId') || null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    
    // Set initial state for history if missing
    if (!window.history.state) {
      const params = new URLSearchParams(window.location.search);
      params.set('page', currentPage);
      if (selectedBookId) params.set('bookId', selectedBookId);
      if (selectedTopic) params.set('topic', selectedTopic);
      if (selectedLearningPathId) params.set('pathId', selectedLearningPathId);
      if (selectedNoteId) params.set('noteId', selectedNoteId);
      if (selectedPostId) params.set('postId', selectedPostId);
      window.history.replaceState({ 
        page: currentPage,
        bookId: selectedBookId,
        topic: selectedTopic,
        pathId: selectedLearningPathId,
        noteId: selectedNoteId,
        postId: selectedPostId
      }, '', `?${params.toString()}`);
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
      const profile = Array.isArray(user?.user_profiles) ? user.user_profiles[0] : user?.user_profiles;
      
      const isUserAdmin = user?.role === 'admin';
      const isExistingUser = (() => {
        if (!user) return false;
        if (user.xp_points > 0 || user.level > 1) return true;
        if (user.created_at) {
          const ageMs = Date.now() - new Date(user.created_at).getTime();
          if (ageMs > 5 * 60 * 1000) return true;
        }
        return false;
      })();

      const hasOnboarded = isUserAdmin || isExistingUser || !!(
        profile?.preferences?.onboarded || 
        (profile?.interests && profile.interests.length > 0) || 
        profile?.preferences?.theme
      );

      if (!hasOnboarded) {
        finalPage = 'Onboarding';
        bookId = null; topic = null; pathId = null; noteId = null; postId = null;
      } else if (['Login', 'Sign Up', 'ResetPassword', 'Onboarding'].includes(page) || (isAdmin && page === 'Home')) {
        finalPage = isAdmin ? 'Admin' : 'Dashboard';
        bookId = null; topic = null; pathId = null; noteId = null; postId = null;
      }
    }

    const buildUrl = (page, bookId, topic, pathId, noteId, postId) => {
      const params = new URLSearchParams();
      params.set('page', page);
      if (bookId) params.set('bookId', bookId);
      if (topic) params.set('topic', topic);
      if (pathId) params.set('pathId', pathId);
      if (noteId) params.set('noteId', noteId);
      if (postId) params.set('postId', postId);
      return `?${params.toString()}`;
    };

    if (isReplace) {
      window.history.replaceState({ page: finalPage, bookId, topic, pathId, noteId, postId }, '', buildUrl(finalPage, bookId, topic, pathId, noteId, postId));
    } else {
      window.history.pushState({ page: finalPage, bookId, topic, pathId, noteId, postId }, '', buildUrl(finalPage, bookId, topic, pathId, noteId, postId));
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

  const navigate = (pageName, ...rest) => navigateTo(pageName, ...rest);

  // ── Build the pages array ──────────────────────────────────
  // Public pages (visible to everyone)
  const pages = [
    { name: 'Home', icon: <Layout className="w-4 h-4" />, public: true, component: <HomePage onNavigate={navigate} isDarkMode={isDarkMode} onThemeToggle={toggleGlobalTheme} /> },
    { name: 'Contact', icon: <Mail className="w-4 h-4" />, public: true, component: <ContactPage onNavigate={navigate} /> },
    { name: 'Privacy Policy', icon: <FileText className="w-4 h-4" />, public: true, hidden: true, component: <PrivacyPolicyPage onNavigate={navigate} /> },
    { name: 'Terms of Service', icon: <FileText className="w-4 h-4" />, public: true, hidden: true, component: <TermsOfServicePage onNavigate={navigate} /> },
    { name: 'Library', icon: <Library className="w-4 h-4" />, public: true, component: <LibraryDashboardPage onNavigate={navigateTo} onBookSelect={(bookId) => { if (!isAuthenticated) { notify('Please log in to read this book.'); return; } navigateTo('Book Info', bookId); }} onTopicSelect={(topicId) => { if (!isAuthenticated) { notify('Please log in to explore this topic.'); return; } navigateTo('Topic', null, topicId); }} onNotify={notify} /> },
    { name: 'Learning Paths', icon: <Map className="w-4 h-4" />, public: true, component: <RoadmapsPage onNavigate={navigate} onBookSelect={(bookId) => { if (!isAuthenticated) { notify('Please log in to read this book.'); return; } navigateTo('Book Info', bookId); }} onNotify={notify} /> },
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
      component: <OnboardingPage onComplete={async () => {
        await refreshUser();
        navigateTo('Dashboard');
      }} onThemeChange={setIsDarkMode} />
    });

    pages.push(
      { name: 'Dashboard', icon: <BarChart className="w-4 h-4" />, component: <UserDashboard onNavigate={navigateTo} /> },
      { name: 'Achievements', icon: <Trophy className="w-4 h-4" />, component: <AchievementsPage /> },
      { name: 'Notes', icon: <FileText className="w-4 h-4" />, component: <NotesPage onNavigate={navigateTo} /> },
    );

    pages.push(
      { name: 'Reading', icon: <BookOpen className="w-4 h-4" />, hidden: true, component: <CoreChapterReadingPage bookId={selectedBookId} onBack={() => handleBack('Library')} /> },
      { name: 'Settings', icon: <Settings className="w-4 h-4" />, component: <AccountSettingsPage isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} onNavigate={navigate} /> },
      { name: 'Book Info', icon: <BookOpen className="w-4 h-4" />, hidden: true, component: <BookInfoPage bookId={selectedBookId} onBack={() => navigateTo('Library')} onStartReading={() => navigateTo('Reading', selectedBookId)} onNavigate={navigateTo} /> },
      { name: 'Post Detail', icon: <MessageSquare className="w-4 h-4" />, hidden: true, component: <PostDetailsPage postId={selectedPostId} onBack={() => handleBack('Community')} onNavigate={navigateTo} /> },
      { name: 'Create Post', icon: <PlusSquare className="w-4 h-4" />, hidden: true, component: <CreatePostPage onBack={() => handleBack('Community')} onNavigate={navigateTo} /> },
      { name: 'Learning Path', icon: <Map className="w-4 h-4" />, hidden: true, component: <LearningPathPage pathId={selectedLearningPathId} onBack={() => navigateTo('Learning Paths')} onBookSelect={(bookId) => navigateTo('Book Info', bookId)} /> },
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

  const PLACEHOLDER_PAGES = [];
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
      {/* Guest top navbar for browseable pages */}
      {!isAuthenticated && ['Library', 'Community', 'Learning Paths', 'Contact'].includes(currentPage) && (
        <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-8 h-16 bg-bg/95 backdrop-blur-xl border-b border-border">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => navigate('Home')}>
            <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
              <img src="/brand/logo-purple.png" className="w-full h-full object-contain logo-light-theme" alt={platform_name} />
              <img src="/brand/logo-white.png" className="w-full h-full object-contain logo-dark-theme" alt={platform_name} />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>
          </div>
          <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center gap-10">
            {[
              { name: 'Home', target: 'Home' },
              { name: 'Library', target: 'Library' },
              { name: 'Learning Paths', target: 'Learning Paths' },
              { name: 'Community', target: 'Community' },
              { name: 'Contact', target: 'Contact' },
            ].map((item) => (
              <button
                key={item.name}
                onClick={() => navigate(item.target)}
                className={`flex items-center gap-2 text-sm font-bold transition-all uppercase tracking-widest ${currentPage === item.target ? 'text-accent' : 'text-text2 hover:text-accent'}`}
              >
                {item.name}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('Login')} className="text-text2 hover:text-text text-sm font-bold transition-all px-4 py-2 uppercase tracking-widest">Login</button>
            <button onClick={() => navigate('Sign Up')} className="bg-text text-bg text-sm font-extrabold px-6 py-2.5 rounded-full shadow-glow2 hover:scale-105 transition-all tracking-wide">Sign Up</button>
          </div>
        </nav>
      )}

      {/* Page Content */}
      <div className="flex-1">
        <Suspense fallback={<PageLoading />}>
          {(['Dashboard', 'Achievements', 'Settings', 'Learning Path', 'Topic', 'Book Info', 'Notes', 'Note Detail', 'Your Library', 'Post Detail', 'Create Post'].includes(currentPage) || (isAuthenticated && ['Library', 'Learning Paths', 'Community', 'Contact'].includes(currentPage))) ? (
            <DashboardLayout currentPage={currentPage} onNavigate={navigate}>
              {renderComponent}
            </DashboardLayout>
          ) : (
            <div id="main-content" className={!isAuthenticated && ['Library', 'Community', 'Learning Paths', 'Contact'].includes(currentPage) ? 'pt-16' : ''}>
              {renderComponent}
            </div>
          )}
        </Suspense>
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
