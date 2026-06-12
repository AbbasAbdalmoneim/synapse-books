import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings, LogOut, ChevronRight } from 'lucide-react';

const DashboardLayout = ({ children, currentPage, onNavigate }) => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  // If onNavigate is not provided (e.g. standard a tag fallback), define a fallback
  const handleNav = (e, pageName) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(pageName);
    } else {
      // Fallback if needed, though we should pass onNavigate
      window.location.href = '/' + pageName.toLowerCase().replace(' ', '-');
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-bg font-inter antialiased">
      {/* Left Sidebar */}
      <aside id="sidebar" className="w-72 bg-bg2 border-r border-border flex flex-col flex-shrink-0 relative">
        {/* Logo */}
        <div className="h-20 flex items-center px-6 border-b border-border">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={(e) => handleNav(e, 'Dashboard')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm flex-shrink-0"><i className="fa-solid fa-brain text-white text-sm"></i></div><span className="font-display font-bold text-xl tracking-tight text-text">Synapse</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          <a href="#" onClick={(e) => handleNav(e, 'Dashboard')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${currentPage === 'Dashboard' ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text'}`}>
            <i className="fa-solid fa-gauge-high text-lg"></i>
            <span>Dashboard</span>
          </a>
          <a href="#" onClick={(e) => handleNav(e, 'Learning Paths')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${['Learning Paths', 'Learning Path'].includes(currentPage) ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text'}`}>
            <i className="fa-solid fa-road text-lg"></i>
            <span>Learning Path</span>
          </a>
          <a href="#" onClick={(e) => handleNav(e, 'Library')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${currentPage === 'Library' ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text'}`}>
            <i className="fa-solid fa-book-open text-lg"></i>
            <span>Library</span>
          </a>
          <a href="#" onClick={(e) => handleNav(e, 'Notes')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${currentPage === 'Notes' ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text'}`}>
            <i className="fa-solid fa-file-lines text-lg"></i>
            <span>Notes</span>
          </a>
          <a href="#" onClick={(e) => handleNav(e, 'Contact')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${currentPage === 'Contact' ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text'}`}>
            <i className="fa-solid fa-envelope text-lg"></i>
            <span>Contact</span>
          </a>
          <a href="#" onClick={(e) => e.preventDefault()} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${currentPage === 'Community' ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text cursor-not-allowed opacity-50'}`}>
            <i className="fa-solid fa-users text-lg"></i>
            <span>Community</span>
          </a>
        </nav>

        {/* User Menu Popup */}
        {showUserMenu && (
          <div className="absolute bottom-20 left-4 w-64 bg-bg2 border border-border rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
            <button onClick={(e) => { setShowUserMenu(false); handleNav(e, 'Settings'); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-text hover:bg-bg transition-colors">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
            <button onClick={() => { setShowUserMenu(false); logout(); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-500/10 transition-colors">
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
          </div>
        )}

        {/* User Profile */}
        <div className="p-4 border-t border-border">
          <div 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-bg transition-all cursor-pointer relative"
          >
            <img src={user?.avatar_url || "https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-8.jpg"} alt={user?.full_name || "User"} className="w-12 h-12 rounded-full border-2 border-accent/20 shadow-sm object-cover" />
            <div className="flex-1 overflow-hidden">
              <p className="text-text font-semibold text-sm truncate">{user?.full_name || "User"}</p>
              <p className="text-text3 text-xs truncate">{user?.email}</p>
            </div>
            <ChevronRight className={`w-4 h-4 text-text3 transition-transform ${showUserMenu ? 'rotate-90' : ''}`} />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
