import React, { useState } from 'react';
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
  Moon
  } from 'lucide-react';

  const PageWrapper = () => {
  const [currentPage, setCurrentPage] = useState('Home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const pages = [
    { name: 'Home', icon: <Layout className="w-4 h-4" />, component: <HomePage /> },
    { name: 'Roadmaps', icon: <Map className="w-4 h-4" />, component: <RoadmapsPage /> },
    { name: 'Community', icon: <Users className="w-4 h-4" />, component: <CommunityPage /> },
    { name: 'Library', icon: <Library className="w-4 h-4" />, component: <LibraryDashboardPage /> },
    { name: 'Reading', icon: <BookOpen className="w-4 h-4" />, component: <CoreChapterReadingPage /> },
    { name: 'Editor', icon: <Code className="w-4 h-4" />, component: <CodeEditorPage /> },
    { name: 'Dashboard', icon: <BarChart className="w-4 h-4" />, component: <UserDashboard /> },
    { name: 'Settings', icon: <Settings className="w-4 h-4" />, component: <AccountSettingsPage /> },
    { name: 'Post Detail', icon: <MessageSquare className="w-4 h-4" />, component: <PostDetailsPage /> },
    { name: 'Create Post', icon: <PlusSquare className="w-4 h-4" />, component: <CreatePostPage /> },
    { name: 'Login', icon: <LogIn className="w-4 h-4" />, component: <LoginPage /> },
    { name: 'Sign Up', icon: <UserPlus className="w-4 h-4" />, component: <SignUpPage /> },
    { name: 'Reset Pass', icon: <Key className="w-4 h-4" />, component: <ResetPasswordPage /> },
    { name: 'Contact', icon: <Mail className="w-4 h-4" />, component: <ContactPage /> },
  ];

  const CurrentComponent = pages.find(p => p.name === currentPage)?.component || <HomePage />;

  return (
    <div className={`${isDarkMode ? 'dark' : ''} flex flex-col min-h-screen transition-colors duration-300`}>
      {/* Global Theme Toggle - Positioned at top right, next to login area */}
      <div className="fixed top-3 right-80 z-[9999] hidden lg:block">
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full transition-all border shadow-lg ${
            isDarkMode 
              ? 'bg-bg2/80 border-border text-yellow-400 hover:bg-bg2' 
              : 'bg-bg2/80 border-border text-brand-mauve hover:bg-bg2'
          }`}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span className="text-[10px] font-black uppercase tracking-widest text-text">
            {isDarkMode ? 'Light' : 'Dark'}
          </span>
        </button>
      </div>

      {/* Quick Switcher Floating Menu */}      <div className="fixed bottom-6 right-6 z-[9999]">
        <div className={`mb-4 flex flex-col items-end gap-2 transition-all duration-300 origin-bottom ${isMenuOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
          <div className="bg-gray-900/95 backdrop-blur-xl border border-white/10 rounded-[32px] p-6 shadow-2xl grid grid-cols-2 sm:grid-cols-3 gap-3 w-[320px] sm:w-[480px]">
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
                    ? 'bg-bg2 text-black border-white shadow-lg' 
                    : 'text-white/70 hover:text-white hover:bg-bg2/10 border-white/5'
                }`}
              >
                <span className={currentPage === page.name ? 'text-black' : 'text-purple-400'}>{page.icon}</span>
                {page.name}
              </button>
            ))}
          </div>
        </div>
        
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all border-4 border-white/20 ${
            isMenuOpen ? 'bg-bg2 text-black rotate-180' : 'bg-brand-turquoise text-white hover:scale-110 active:scale-95'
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


