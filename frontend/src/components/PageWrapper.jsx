import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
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
  Trophy
  } from 'lucide-react';

// Pages that anyone can see without logging in
const PUBLIC_PAGES = ['Home', 'Login', 'Sign Up', 'Reset Pass', 'Contact'];

const PageWrapper = () => {
  const { user, loading, isAuthenticated, isAdmin, logout } = useAuth();

  const [currentPage, setCurrentPage] = useState(() => {
    const url = new URL(window.location);
    return url.searchParams.get('page') || 'Home';
  });
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedLearningPathId, setSelectedLearningPathId] = useState(null);
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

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
      }
    }
  }, [user]);

  const toggleGlobalTheme = async () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);

    if (user) {
      const profile = Array.isArray(user.user_profiles) ? user.user_profiles[0] : user.user_profiles;
      const currentPrefs = profile?.preferences || {};
      const newPrefs = { ...currentPrefs, theme: newTheme ? 'dark' : 'light' };
      
      try {
        const token = localStorage.getItem('synapse_token');
        await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/auth/profile`, {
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
        setSelectedBookId(null); setSelectedTopic(null); setSelectedLearningPathId(null); setSelectedNoteId(null);
      } else if (isAuthenticated) {
        if (sessionStorage.getItem('synapse_just_signed_up') === 'true') {
          sessionStorage.removeItem('synapse_just_signed_up');
          window.history.replaceState({ page: 'Onboarding' }, '', '?page=Onboarding');
          setCurrentPage('Onboarding');
          setSelectedBookId(null); setSelectedTopic(null); setSelectedLearningPathId(null); setSelectedNoteId(null);
        } else if (['Login', 'Sign Up', 'Reset Pass', 'Home'].includes(currentPage)) {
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
        noteId: selectedNoteId
      }, '', `?page=${encodeURIComponent(currentPage)}`);
    }
    return () => window.removeEventListener('popstate', handlePopState);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Centralized navigation handler
  const navigateTo = (page, bookId = null, topic = null, pathId = null, replace = false, noteId = null) => {
    let finalPage = page;
    let isReplace = replace;

    // Intercept auth
    if (!loading && !isAuthenticated && !PUBLIC_PAGES.includes(page)) {
      finalPage = 'Login';
      bookId = null; topic = null; pathId = null; noteId = null;
    } else if (!loading && isAuthenticated) {
      if (['Login', 'Sign Up', 'Reset Pass'].includes(page) || (isAdmin && page === 'Home')) {
        finalPage = isAdmin ? 'Admin' : 'Dashboard';
        bookId = null; topic = null; pathId = null; noteId = null;
      }
    }

    if (isReplace) {
      window.history.replaceState({ page: finalPage, bookId, topic, pathId, noteId }, '', `?page=${encodeURIComponent(finalPage)}`);
    } else {
      window.history.pushState({ page: finalPage, bookId, topic, pathId, noteId }, '', `?page=${encodeURIComponent(finalPage)}`);
    }

    setCurrentPage(finalPage);
    setSelectedBookId(bookId);
    setSelectedTopic(topic);
    setSelectedLearningPathId(pathId);
    setSelectedNoteId(noteId);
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
  ];

  // Auth pages (only show when NOT logged in)
  if (!isAuthenticated) {
    pages.push(
      { name: 'Login', icon: <LogIn className="w-4 h-4" />, public: true, component: <LoginPage onNavigate={navigate} /> },
      { name: 'Sign Up', icon: <UserPlus className="w-4 h-4" />, public: true, component: <SignUpPage onNavigate={navigate} /> },
      { name: 'Reset Pass', icon: <Key className="w-4 h-4" />, public: true, component: <ResetPasswordPage onNavigate={navigate} /> },
    );
  }

  // Authenticated pages (only available after login)
  if (isAuthenticated) {
    pages.push({
      name: 'Onboarding',
      component: <OnboardingPage onComplete={() => navigateTo('Dashboard')} />
    });

    if (isAdmin) {
      pages.push({ name: 'Admin', icon: <ShieldAlert className="w-4 h-4" />, component: <AdminPage onNavigate={navigate} isDarkMode={isDarkMode} onThemeToggle={toggleGlobalTheme} /> });
    } else {
      pages.push(
        { name: 'Dashboard', icon: <BarChart className="w-4 h-4" />, component: <UserDashboard onNavigate={navigateTo} /> },
        { name: 'Achievements', icon: <Trophy className="w-4 h-4" />, component: <AchievementsPage /> },
        { name: 'Library', icon: <Library className="w-4 h-4" />, component: <LibraryDashboardPage onNavigate={navigateTo} onBookSelect={(bookId) => navigateTo('Book Info', bookId)} onTopicSelect={(topicId) => navigateTo('Topic', null, topicId)} /> },
        { name: 'Notes', icon: <FileText className="w-4 h-4" />, component: <NotesPage onNavigate={navigateTo} /> },
        { name: 'Learning Paths', icon: <Map className="w-4 h-4" />, component: <RoadmapsPage onBookSelect={(bookId) => navigateTo('Book Info', bookId)} /> },
        { name: 'Community', icon: <Users className="w-4 h-4" />, component: <CommunityPage /> },
      );
    }

    pages.push(
      { name: 'Reading', icon: <BookOpen className="w-4 h-4" />, hidden: true, component: <CoreChapterReadingPage bookId={selectedBookId} onBack={() => handleBack('Library')} /> },
      { name: 'Editor', icon: <Code className="w-4 h-4" />, component: <CodeEditorPage /> },
      { name: 'Settings', icon: <Settings className="w-4 h-4" />, component: <AccountSettingsPage isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} /> },
      { name: 'Book Info', icon: <BookOpen className="w-4 h-4" />, hidden: true, component: <BookInfoPage bookId={selectedBookId} onBack={() => handleBack('Library')} onStartReading={() => navigateTo('Reading', selectedBookId)} /> },
      { name: 'Post Detail', icon: <MessageSquare className="w-4 h-4" />, hidden: true, component: <PostDetailsPage /> },
      { name: 'Create Post', icon: <PlusSquare className="w-4 h-4" />, hidden: true, component: <CreatePostPage /> },
      { name: 'Topic', icon: <Library className="w-4 h-4" />, hidden: true, component: <TopicPage topicId={selectedTopic} onBookSelect={(bookId) => navigateTo('Book Info', bookId)} onBack={() => handleBack('Library')} /> },
      { name: 'Learning Path', icon: <Map className="w-4 h-4" />, hidden: true, component: <LearningPathPage pathId={selectedLearningPathId} onBack={() => handleBack('Learning Paths')} onBookSelect={(bookId) => navigateTo('Book Info', bookId)} /> },
      { name: 'Note Detail', icon: <FileText className="w-4 h-4" />, hidden: true, component: <NoteDetailPage noteId={selectedNoteId} onBack={() => handleBack('Notes')} onNavigate={navigateTo} /> },
      { name: 'Your Library', icon: <BookOpen className="w-4 h-4" />, hidden: true, component: <YourLibraryPage onNavigate={navigateTo} /> },
    );
  }

  // Admin-only page
  if (isAdmin) {
    pages.push(
      { name: 'Admin', icon: <ShieldAlert className="w-4 h-4" />, component: <AdminPage onPathSelect={(pathId) => navigateTo('Learning Path', null, null, pathId)} isDarkMode={isDarkMode} onThemeToggle={toggleGlobalTheme} /> },
    );
  }

  const CurrentComponent = pages.find(p => p.name === currentPage)?.component || <HomePage onNavigate={navigate} />;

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
      {/* Page Content */}
      <div className="flex-1">
        {(['Dashboard', 'Achievements', 'Library', 'Learning Paths', 'Community', 'Settings', 'Learning Path', 'Topic', 'Book Info', 'Notes', 'Note Detail', 'Your Library'].includes(currentPage) || (isAuthenticated && currentPage === 'Contact')) ? (
          <DashboardLayout currentPage={currentPage} onNavigate={navigate}>
            {CurrentComponent}
          </DashboardLayout>
        ) : (
          CurrentComponent
        )}
      </div>

    </div>
  );
};

export default PageWrapper;
