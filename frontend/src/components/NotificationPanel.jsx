import React, { useState, useEffect, useRef, useCallback } from 'react';
import { apiFetch } from '../lib/api';
import { useNotifications } from '../context/NotificationContext';
import { Bell, X, CheckCircle, Trophy, Zap, BookOpen, Flame, Sparkles, Gift, Clock, Loader2 } from 'lucide-react';

const TYPE_CONFIG = {
  welcome:        { icon: Gift,       color: 'from-purple-500 to-pink-500' },
  level_up:       { icon: Zap,        color: 'from-yellow-400 to-orange-500' },
  achievement:    { icon: Trophy,     color: 'from-amber-400 to-yellow-500' },
  streak:         { icon: Flame,      color: 'from-red-500 to-orange-500' },
  reading_reminder: { icon: Clock,    color: 'from-blue-400 to-cyan-500' },
  book_completed: { icon: BookOpen,   color: 'from-green-400 to-emerald-500' },
  book_first:     { icon: Sparkles,   color: 'from-cyan-400 to-blue-500' },
  quest_alert:    { icon: Gift,       color: 'from-teal-400 to-emerald-500' },
  quest_completed:{ icon: CheckCircle,color: 'from-green-500 to-emerald-600' },
  daily_message:  { icon: Sparkles,   color: 'from-sky-400 to-indigo-500' },
};

const NotificationPanel = ({ isOpen, onClose, position = { top: 80, right: 16 } }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const panelRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/notifications?limit=20');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await apiFetch('/api/notifications/unread-count');
      if (res.ok) {
        const data = await res.json();
        setUnreadCount(data.count || 0);
      }
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 60000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  const handleMarkRead = async (id) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, is_read: true, is_seen: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const handleMarkAllRead = async () => {
    await apiFetch('/api/notifications/read-all', { method: 'PATCH' });
    setNotifications(prev =>
      prev.map(n => ({ ...n, is_read: true, is_seen: true }))
    );
    setUnreadCount(0);
  };

  const getTimeAgo = (dateStr) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getIcon = (type) => {
    const config = TYPE_CONFIG[type] || TYPE_CONFIG.level_up;
    const Icon = config.icon;
    return (
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center shrink-0 shadow-sm`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
    );
  };

  const { triggerEl } = useNotifications();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        if (triggerEl && triggerEl.contains(e.target)) return;
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose, triggerEl]);

  return (
    <>
      <div
        ref={panelRef}
        style={{ top: position.top, right: position.right }}
        className={`fixed w-96 bg-bg2 border border-border rounded-2xl shadow-2xl shadow-black/20 z-[110] overflow-hidden transition-all duration-200 ${
          isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-text" />
            <h3 className="font-display font-bold text-text">Notifications</h3>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 bg-accent/10 text-accent text-xs font-bold rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-text2 hover:text-text bg-bg hover:bg-bg3 rounded-lg transition-all cursor-pointer"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-text3 hover:text-text hover:bg-bg rounded-lg transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-border">
          {loading && initialLoad ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-text3 animate-spin" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
              <Bell className="w-12 h-12 text-text3/40 mb-3" />
              <p className="text-text3 font-medium text-sm">No notifications yet</p>
              <p className="text-text3/60 text-xs mt-1">Start reading to earn achievements and XP!</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <button
                key={notif.id}
                onClick={() => !notif.is_read && handleMarkRead(notif.id)}
                className={`w-full flex items-start gap-3 px-5 py-4 text-left transition-all hover:bg-bg cursor-pointer border-b border-border/50 last:border-b-0 ${
                  !notif.is_read ? 'bg-accent/[0.02]' : ''
                }`}
              >
                <div className="relative shrink-0">
                  {getIcon(notif.type)}
                  {!notif.is_read && (
                    <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-accent rounded-full border-2 border-bg2" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm leading-snug ${!notif.is_read ? 'font-bold text-text' : 'font-medium text-text2'}`}>
                    {notif.title}
                  </p>
                  <p className={`text-xs mt-0.5 leading-relaxed ${!notif.is_read ? 'text-text2' : 'text-text3'}`}>
                    {notif.body}
                  </p>
                  <p className="text-[11px] text-text3/60 mt-1.5">
                    {getTimeAgo(notif.created_at)}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationPanel;

export { TYPE_CONFIG };
