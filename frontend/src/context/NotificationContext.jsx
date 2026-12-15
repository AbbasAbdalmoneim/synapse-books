import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { apiFetch } from '../lib/api';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifUnreadCount, setNotifUnreadCount] = useState(0);
  const [newNotifToast, setNewNotifToast] = useState(null);
  const [panelPosition, setPanelPosition] = useState({ top: 80, right: 16 });
  const [triggerEl, setTriggerEl] = useState(null);
  const prevCountRef = useRef(0);

  const fetchNotifCount = useCallback(async () => {
    try {
      const res = await apiFetch('/api/notifications/unread-count');
      if (res.ok) {
        const data = await res.json();
        const newCount = data.count || 0;
        const prevCount = prevCountRef.current;
        prevCountRef.current = newCount;
        setNotifUnreadCount(newCount);

        if (newCount > prevCount && prevCount > 0 && !showNotifications) {
          setNewNotifToast(`You have ${newCount} new notification${newCount > 1 ? 's' : ''}`);
          setTimeout(() => setNewNotifToast(null), 5000);
        }
      }
    } catch (err) {
      console.error('Failed to fetch notification count:', err);
    }
  }, [showNotifications]);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchNotifCount();
    const interval = setInterval(fetchNotifCount, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated, fetchNotifCount]);

  const toggleNotifications = () => setShowNotifications(prev => !prev);
  const closeNotifications = () => {
    setShowNotifications(false);
    fetchNotifCount();
  };

  return (
    <NotificationContext.Provider value={{
      showNotifications,
      notifUnreadCount,
      newNotifToast,
      setNewNotifToast,
      panelPosition,
      setPanelPosition,
      triggerEl,
      setTriggerEl,
      toggleNotifications,
      closeNotifications,
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
};
