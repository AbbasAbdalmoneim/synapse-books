import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings, LogOut, ChevronRight } from 'lucide-react';
import { toAbsoluteUrl } from '../lib/api';

const DashboardLayout = ({ children, currentPage, onNavigate }) => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleNav = (e, pageName) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(pageName);
    } else {
      window.location.href = '/' + pageName.toLowerCase().replace(' ', '-');
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-bg font-inter antialiased">
      {/* Left Sidebar */}
      <aside 
        id="sidebar" 
        className={`bg-bg2 border-r border-border flex flex-col flex-shrink-0 relative transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-72'}`}
      >
        {/* Collapse Toggle Button */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-12 bg-bg2 border border-border rounded-full flex items-center justify-center z-50 hover:bg-accent hover:text-white transition-all shadow-md group cursor-pointer"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${isCollapsed ? '' : 'rotate-180'}`} />
        </button>

        {/* Logo */}
        <div className={`h-20 flex items-center border-b border-border transition-all duration-300 ${isCollapsed ? 'justify-center px-0' : 'px-6'}`}>
          <div className="flex items-center gap-2 cursor-pointer group" onClick={(e) => handleNav(e, 'Dashboard')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm flex-shrink-0"><i className="fa-solid fa-brain text-white text-sm"></i></div>
            {!isCollapsed && <span className="font-display font-bold text-xl tracking-tight text-text">Synapse</span>}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className={`flex-1 py-6 space-y-2 overflow-x-hidden ${isCollapsed ? 'px-2' : 'px-4'}`}>
          <a href="#" onClick={(e) => handleNav(e, 'Dashboard')} className={`flex items-center gap-3 py-3 rounded-xl font-semibold transition-all ${isCollapsed ? 'justify-center px-0' : 'px-4'} ${currentPage === 'Dashboard' ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text'}`}>
            <i className="fa-solid fa-gauge-high text-lg"></i>
            {!isCollapsed && <span>Dashboard</span>}
          </a>
          <a href="#" onClick={(e) => handleNav(e, 'Learning Paths')} className={`flex items-center gap-3 py-3 rounded-xl font-semibold transition-all ${isCollapsed ? 'justify-center px-0' : 'px-4'} ${['Learning Paths', 'Learning Path'].includes(currentPage) ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text'}`}>
            <i className="fa-solid fa-road text-lg"></i>
            {!isCollapsed && <span>Learning Path</span>}
          </a>
          <a href="#" onClick={(e) => handleNav(e, 'Library')} className={`flex items-center gap-3 py-3 rounded-xl font-semibold transition-all ${isCollapsed ? 'justify-center px-0' : 'px-4'} ${currentPage === 'Library' ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text'}`}>
            <i className="fa-solid fa-book-open text-lg"></i>
            {!isCollapsed && <span>Library</span>}
          </a>
          <a href="#" onClick={(e) => handleNav(e, 'Community')} className={`flex items-center gap-3 py-3 rounded-xl font-semibold transition-all ${isCollapsed ? 'justify-center px-0' : 'px-4'} ${currentPage === 'Community' ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text'}`}>
            <i className="fa-solid fa-users text-lg"></i>
            {!isCollapsed && <span>Community</span>}
          </a>
          <a href="#" onClick={(e) => handleNav(e, 'Notes')} className={`flex items-center gap-3 py-3 rounded-xl font-semibold transition-all ${isCollapsed ? 'justify-center px-0' : 'px-4'} ${currentPage === 'Notes' ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text'}`}>
            <i className="fa-solid fa-file-lines text-lg"></i>
            {!isCollapsed && <span>Notes</span>}
          </a>
          <a href="#" onClick={(e) => handleNav(e, 'Achievements')} className={`flex items-center gap-3 py-3 rounded-xl font-semibold transition-all ${isCollapsed ? 'justify-center px-0' : 'px-4'} ${currentPage === 'Achievements' ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text'}`}>
            <i className="fa-solid fa-trophy text-lg"></i>
            {!isCollapsed && <span>Achievements</span>}
          </a>
          <a href="#" onClick={(e) => handleNav(e, 'Contact')} className={`flex items-center gap-3 py-3 rounded-xl font-semibold transition-all ${isCollapsed ? 'justify-center px-0' : 'px-4'} ${currentPage === 'Contact' ? 'bg-accent-soft text-purple-700 dark:text-purple-400' : 'text-text2 hover:bg-bg hover:text-text'}`}>
            <i className="fa-solid fa-envelope text-lg"></i>
            {!isCollapsed && <span>Contact</span>}
          </a>
        </nav>

        {/* User Menu Popup */}
        {showUserMenu && (
          <div className={`absolute bottom-20 bg-bg2 border border-border rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-bottom-2 ${isCollapsed ? 'left-16 w-48' : 'left-4 w-64'}`}>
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
            className={`flex items-center rounded-xl hover:bg-bg transition-all cursor-pointer relative ${isCollapsed ? 'justify-center p-2' : 'gap-3 p-3'}`}
          >
            {user?.avatar_url ? (
              <img src={toAbsoluteUrl(user.avatar_url)} alt={user?.full_name || "User"} className={`${isCollapsed ? 'w-10 h-10' : 'w-12 h-12'} rounded-full border-2 border-accent/20 shadow-sm object-cover`} />
            ) : (
              <div className={`${isCollapsed ? 'w-10 h-10' : 'w-12 h-12'} rounded-full border-2 border-accent/20 shadow-sm bg-accent-soft flex items-center justify-center flex-shrink-0`}>
                <span className="font-bold text-accent text-sm">{getInitials(user?.full_name)}</span>
              </div>
            )}
            {!isCollapsed && (
              <>
                <div className="flex-1 overflow-hidden">
                  <p className="text-text font-semibold text-sm truncate">{user?.full_name || "User"}</p>
                  <p className="text-text3 text-xs truncate">{user?.email}</p>
                </div>
                <ChevronRight className={`w-4 h-4 text-text3 transition-transform ${showUserMenu ? 'rotate-90' : ''}`} />
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
