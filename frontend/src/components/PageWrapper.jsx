import React, { useState, useEffect } from 'react';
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
import AdminPage from './AdminPage';
import BookInfoPage from './BookInfoPage';
import TopicPage from './TopicPage';
import LearningPathPage from './LearningPathPage';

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
  ShieldAlert
  } from 'lucide-react';

  const PageWrapper = () => {
  const [currentPage, setCurrentPage] = useState('Home');
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedLearningPathId, setSelectedLearningPathId] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme ? savedTheme === 'dark' : true;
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

  const pages = [
    { name: 'Home', icon: <Layout className="w-4 h-4" />, component: <HomePage /> },
    { name: 'Learning Paths', icon: <Map className="w-4 h-4" />, component: <RoadmapsPage onBookSelect={(bookId) => { setSelectedBookId(bookId); setCurrentPage('Book Info'); window.scrollTo(0,0); }} /> },
    { name: 'Community', icon: <Users className="w-4 h-4" />, component: <CommunityPage /> },
    { name: 'Library', icon: <Library className="w-4 h-4" />, component: <LibraryDashboardPage onBookSelect={(bookId) => { setSelectedBookId(bookId); setCurrentPage('Book Info'); window.scrollTo(0,0); }} onTopicSelect={(topicId) => { setSelectedTopic(topicId); setCurrentPage('Topic'); window.scrollTo(0,0); }} /> },
    { name: 'Reading', icon: <BookOpen className="w-4 h-4" />, component: <CoreChapterReadingPage bookId={selectedBookId} onBack={() => { setCurrentPage('Library'); setSelectedBookId(null); window.scrollTo(0,0); }} /> },
    { name: 'Editor', icon: <Code className="w-4 h-4" />, component: <CodeEditorPage /> },
    { name: 'Dashboard', icon: <BarChart className="w-4 h-4" />, component: <UserDashboard /> },
    { name: 'Admin', icon: <ShieldAlert className="w-4 h-4" />, component: <AdminPage onPathSelect={(pathId) => { setSelectedLearningPathId(pathId); setCurrentPage('Learning Path'); window.scrollTo(0,0); }} /> },
    { name: 'Book Info', icon: <BookOpen className="w-4 h-4" />, component: <BookInfoPage bookId={selectedBookId} onBack={() => { setCurrentPage('Library'); setSelectedBookId(null); window.scrollTo(0,0); }} onStartReading={() => { setCurrentPage('Reading'); window.scrollTo(0,0); }} /> },
    { name: 'Settings', icon: <Settings className="w-4 h-4" />, component: <AccountSettingsPage isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} /> },
    { name: 'Post Detail', icon: <MessageSquare className="w-4 h-4" />, component: <PostDetailsPage /> },
    { name: 'Create Post', icon: <PlusSquare className="w-4 h-4" />, component: <CreatePostPage /> },
    { name: 'Login', icon: <LogIn className="w-4 h-4" />, component: <LoginPage /> },
    { name: 'Sign Up', icon: <UserPlus className="w-4 h-4" />, component: <SignUpPage /> },
    { name: 'Reset Pass', icon: <Key className="w-4 h-4" />, component: <ResetPasswordPage /> },
    { name: 'Contact', icon: <Mail className="w-4 h-4" />, component: <ContactPage /> },
    { name: 'Topic', icon: <Library className="w-4 h-4" />, component: <TopicPage topicId={selectedTopic} onBookSelect={(bookId) => { setSelectedBookId(bookId); setCurrentPage('Book Info'); window.scrollTo(0,0); }} onBack={() => { setCurrentPage('Library'); setSelectedTopic(null); window.scrollTo(0,0); }} /> },
    { name: 'Learning Path', icon: <Map className="w-4 h-4" />, component: <LearningPathPage pathId={selectedLearningPathId} onBack={() => { setCurrentPage('Admin'); setSelectedLearningPathId(null); window.scrollTo(0,0); }} onBookSelect={(bookId) => { setSelectedBookId(bookId); setCurrentPage('Book Info'); window.scrollTo(0,0); }} /> },
  ];

  const CurrentComponent = pages.find(p => p.name === currentPage)?.component || <HomePage />;

  return (
    <div className="flex flex-col min-h-screen transition-colors duration-300">
      {/* Quick Switcher Floating Menu */}      <div className="fixed bottom-6 right-6 z-[9999]">
        <div className={`mb-4 flex flex-col items-end gap-2 transition-all duration-300 origin-bottom ${isMenuOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
          <div className="bg-bg2/95 backdrop-blur-xl border border-border rounded-[32px] p-6 shadow-2xl grid grid-cols-2 sm:grid-cols-3 gap-3 w-[320px] sm:w-[480px]">
            {pages.map((page) => (
              <button
                key={page.name}
                onClick={() => {
                  setCurrentPage(page.name);
                  setIsMenuOpen(false);
                  window.scrollTo(0, 0);
                }}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all border ${
                  currentPage === page.name 
                    ? 'bg-bg text-purple-700 border-border shadow-lg' 
                    : 'text-text2 hover:text-text hover:bg-bg border-transparent'
                }`}
              >
                <span className={currentPage === page.name ? 'text-purple-600' : 'text-purple-400'}>{page.icon}</span>
                {page.name}
              </button>
            ))}
          </div>
        </div>
        
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all border-4 border-white/20 ${
            isMenuOpen ? 'bg-bg text-purple-600 rotate-180' : 'bg-brand-turquoise text-white hover:scale-110 active:scale-95'
          }`}
        >
          {isMenuOpen ? <ChevronUp className="w-8 h-8 rotate-180" /> : <div className="flex flex-col items-center"><ChevronUp className="w-6 h-6 mb-[-8px]" /><span className="text-[10px] font-black uppercase mt-1">Menu</span></div>}
        </button>
      </div>

      {/* Page Content */}
      <div className="flex-1">
        {CurrentComponent}
      </div>

      {/* Welcome Banner */}
      {!isMenuOpen && currentPage === 'Home' && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[9999] bg-bg2/95 backdrop-blur shadow-2xl px-6 py-3 rounded-full border border-brand-turquoise/20 animate-in fade-in slide-in-from-top-4 duration-1000">
           <p className="text-sm font-bold text-text">
             ✨ Ready to explore? Use the <span className="text-brand-mauve">Menu</span> in the bottom right corner!
           </p>
        </div>
      )}
    </div>
  );
};

export default PageWrapper;


