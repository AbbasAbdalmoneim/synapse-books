import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useNotifications } from '../context/NotificationContext';
import { Settings, LogOut, ChevronRight, Menu, X, Mail, Bell, ShieldAlert } from 'lucide-react';
import NotificationPanel from './NotificationPanel';

const DashboardLayout = ({ children, currentPage, onNavigate }) => {
  const { user, logout, isAdmin } = useAuth();
  const { platform_name } = useSettings();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  const notifBtnRef = useRef(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Local state for dynamic avatar update
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url);

  // Close mobile menu when page changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [currentPage]);

  // Listen for avatar updates
  useEffect(() => {
    const handleAvatarUpdate = (e) => {
      setAvatarUrl(e.detail);
    };
    window.addEventListener('avatarUpdated', handleAvatarUpdate);
    return () => window.removeEventListener('avatarUpdated', handleAvatarUpdate);
  }, []);

  // Sync with auth user changes
  useEffect(() => {
    setAvatarUrl(user?.avatar_url);
  }, [user?.avatar_url]);

  // Collapse sidebar when create post modal opens in Community
  useEffect(() => {
    const handler = () => setIsCollapsed(true);
    window.addEventListener('sidebar:collapse', handler);
    return () => window.removeEventListener('sidebar:collapse', handler);
  }, []);

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showUserMenu]);

  const { showNotifications, notifUnreadCount, newNotifToast, panelPosition, toggleNotifications, closeNotifications, setPanelPosition, setTriggerEl } = useNotifications();

  // If onNavigate is not provided (e.g. standard a tag fallback), define a fallback
  const handleNav = (e, pageName) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(pageName);
    } else {
      window.location.href = '/?page=' + pageName;
    }
  };

  const navLinks = [
    { name: 'Dashboard', icon: 'fa-gauge-high', target: 'Dashboard' },
    { name: 'Learning Path', icon: 'fa-road', target: 'Learning Paths' },
    { name: 'Library', icon: 'fa-book-open', target: 'Library' },
    { name: 'Notes', icon: 'fa-file-lines', target: 'Notes' },
    { name: 'Achievements', icon: 'fa-trophy', target: 'Achievements' },
    { name: 'Community', icon: 'fa-users', target: 'Community', disabled: false },
  ];

  return (
    <>
      <div className="flex flex-col h-screen overflow-hidden w-full">
        <div className="flex flex-1 overflow-hidden bg-bg font-inter antialiased relative">
        {/* Mobile Header */}
      {currentPage !== 'Create Post' && (
        <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-bg2 border-b border-border flex items-center justify-between px-4 z-[60]">
          <div className="flex items-center gap-2" onClick={(e) => handleNav(e, 'Dashboard')}>
            <div className="w-8 h-8 flex items-center justify-center">
              <img src="/brand/logo-purple.png" className="w-full h-full object-contain logo-light-theme" alt={platform_name} />
              <img src="/brand/logo-white.png" className="w-full h-full object-contain logo-dark-theme" alt={platform_name} />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-text">{platform_name}</span>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-text hover:bg-bg rounded-lg transition-colors"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      )}

      {/* Sidebar Overlay for Mobile */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-[70]"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      {currentPage !== 'Create Post' && (
        <aside 
          id="sidebar" 
          className={`bg-bg2 border-r border-border flex flex-col flex-shrink-0 fixed lg:relative z-[80] transition-all duration-300 ease-in-out h-full overflow-visible
            ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            ${isCollapsed ? 'w-20' : 'w-72'}
          `}
        >
          {/* Collapse Toggle Button (Desktop Only) */}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-12 bg-bg2 border border-border rounded-full items-center justify-center z-50 hover:bg-accent hover:text-white transition-all shadow-md group cursor-pointer"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${isCollapsed ? '' : 'rotate-180'}`} />
          </button>

          {/* Logo Section */}
          <div className={`h-20 flex items-center border-b border-border transition-all duration-300 ${isCollapsed ? 'justify-center px-0' : 'px-6'}`}>
            <div className="flex items-center gap-2 cursor-pointer group" onClick={(e) => handleNav(e, 'Dashboard')}>
              <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                <img src="/brand/logo-purple.png" className="w-full h-full object-contain logo-light-theme" alt={platform_name} />
                <img src="/brand/logo-white.png" className="w-full h-full object-contain logo-dark-theme" alt={platform_name} />
              </div>
              {!isCollapsed && <span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>}
            </div>
            {!isCollapsed && (
              <div className="ml-auto flex items-center gap-1">
                <button className="lg:hidden p-2" onClick={() => setIsMobileMenuOpen(false)}>
                  <X className="w-6 h-6" />
                </button>
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <nav className={`flex-1 py-6 space-y-2 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-border ${isCollapsed ? 'px-2' : 'px-4'}`}>
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href="#" 
                onClick={(e) => handleNav(e, link.target)}
                className={`flex items-center gap-3 py-3 rounded-xl font-semibold transition-all 
                  ${isCollapsed ? 'justify-center px-0' : 'px-4'} 
                  ${(currentPage === link.target || (link.target === 'Learning Paths' && currentPage === 'Learning Path')) 
                    ? 'bg-accent-soft text-accent' 
                    : link.disabled ? 'text-text3 opacity-50 cursor-not-allowed' : 'text-text2 hover:bg-bg hover:text-text'}
                `}
              >
                <i className={`fa-solid ${link.icon} text-lg w-6 text-center`}></i>
                {!isCollapsed && <span>{link.name}</span>}
              </a>
            ))}
          </nav>

          {/* Back to Admin Button */}
          {isAdmin && (
            <div className="px-4 py-2 border-t border-border">
              <button
                onClick={(e) => handleNav(e, 'Admin')}
                className={`w-full flex items-center gap-3 py-3 rounded-xl font-bold transition-all cursor-pointer
                  bg-red-500 hover:bg-red-600 text-white shadow-md shadow-red-500/10 hover:shadow-red-600/20
                  ${isCollapsed ? 'justify-center px-0' : 'px-4'}`}
                title="Back to Admin Panel"
              >
                <ShieldAlert className="w-5 h-5 shrink-0" />
                {!isCollapsed && <span className="truncate">Back to Admin</span>}
              </button>
            </div>
          )}

          {/* User Profile */}
          <div className="p-4 border-t border-border">
            <div 
              ref={userMenuRef}
              onClick={() => setShowUserMenu(!showUserMenu)}
              className={`flex items-center rounded-xl hover:bg-bg transition-all cursor-pointer relative flex-shrink-0 ${isCollapsed ? 'justify-center p-2' : 'gap-3 p-3'}`}
            >
              {showUserMenu && (
                <div className={`absolute bottom-full mb-2 bg-bg2 border border-border rounded-xl shadow-xl z-[90] overflow-hidden animate-in fade-in slide-in-from-bottom-2 w-48
                  ${isCollapsed ? 'left-0' : 'left-0 right-0'}
                `}>
                  <button onClick={(e) => { setShowUserMenu(false); handleNav(e, 'Settings'); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-text hover:bg-bg transition-colors">
                    <Settings className="w-4 h-4" />
                    <span>Settings</span>
                  </button>
                  <button onClick={(e) => { setShowUserMenu(false); handleNav(e, 'Contact'); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-text hover:bg-bg transition-colors">
                    <Mail className="w-4 h-4" />
                    <span>Contact Us</span>
                  </button>
                  <button onClick={() => { setShowUserMenu(false); logout(); window.location.href = '/?page=Login'; }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-500/10 transition-colors">
                    <LogOut className="w-4 h-4" />
                    <span>Log out</span>
                  </button>
                </div>
              )}
              
              {avatarUrl ? (
                <img 
                  src={avatarUrl}
                  alt={user?.full_name || "User"} 
                  className="border-2 border-accent/20 shadow-sm transition-all duration-300 w-10 h-10 min-w-[40px] min-h-[40px] rounded-full object-cover flex-shrink-0" 
                />
              ) : (
                <div className={`border-2 border-accent/20 shadow-sm transition-all duration-300 w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-accent-soft flex items-center justify-center flex-shrink-0`}>
                  <span className="font-bold text-accent text-sm">{getInitials(user?.full_name)}</span>
                </div>
              )}
              {!isCollapsed && (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="text-text font-semibold text-sm truncate">{user?.full_name || "User"}</p>
                    <p className="text-text3 text-xs truncate">{user?.email}</p>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-text3 flex-shrink-0 transition-transform ${showUserMenu ? 'rotate-90' : ''}`} />
                </>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 overflow-y-auto pt-16 lg:pt-0">
        <div className="min-h-full">

          {!['Dashboard', 'Library', 'Settings', 'Book Info', 'Reading', 'Learning Path', 'Note Detail', 'Your Library', 'Post Detail', 'Create Post', 'Achievements'].includes(currentPage) && (
          <div className="flex items-center justify-between px-4 md:px-6 py-3 bg-bg2/80 backdrop-blur-xl border-b border-border">
            <h1 className="text-xl md:text-2xl font-display font-bold text-text truncate">{currentPage}</h1>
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
              className="relative w-10 h-10 rounded-full bg-bg border border-border hover:bg-bg3 hover:shadow-md flex items-center justify-center transition-all cursor-pointer"
            >
              <i className="fa-solid fa-bell text-text2 text-lg"></i>
              {notifUnreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-bg2"></span>
              )}
            </button>
          </div>
          )}

          {children}
        </div>
      </main>
        </div>
      </div>

    {/* Notification Panel (outside overflow-hidden to avoid clipping) */}
    <NotificationPanel
      isOpen={showNotifications}
      onClose={closeNotifications}
      position={panelPosition}
    />

    {/* Notification Toast */}
    {newNotifToast && (
      <div className="fixed bottom-6 right-6 z-[200] animate-in slide-in-from-bottom-4 fade-in duration-300">
        <div className="bg-bg2/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl shadow-accent/10 p-4 flex items-center gap-3 cursor-pointer hover:bg-bg transition-all"
          onClick={() => { setNewNotifToast(null); toggleNotifications(); }}
        >
          <Bell className="w-5 h-5 text-accent" />
          <p className="text-text text-sm font-semibold">{newNotifToast}</p>
        </div>
      </div>
    )}
  </>
);
};

export default DashboardLayout;
