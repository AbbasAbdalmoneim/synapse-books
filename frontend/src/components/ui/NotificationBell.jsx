import { useRef } from 'react';
import { Bell } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';

const VARIANTS = {
  // round button with a border (dashboard, achievements, layout header)
  round: 'rounded-full bg-bg2 border border-border hover:bg-bg3 hover:shadow-md',
  // rounded-square with a border (settings header)
  square: 'rounded-xl bg-bg border border-border hover:bg-bg2',
  // no border, only a hover background (library header)
  ghost: 'rounded-xl hover:bg-bg3',
};

/**
 * Bell button that opens the notification panel right under itself
 * and shows a red dot when there are unread notifications.
 */
export default function NotificationBell({ variant = 'round', className = '' }) {
  const { toggleNotifications, notifUnreadCount, setPanelPosition, setTriggerEl } = useNotifications();
  const buttonRef = useRef(null);

  const handleClick = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      setPanelPosition({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
    }
    toggleNotifications();
  };

  return (
    <button
      type="button"
      ref={(el) => {
        buttonRef.current = el;
        setTriggerEl(el);
      }}
      onClick={handleClick}
      aria-label={notifUnreadCount > 0 ? `Notifications (${notifUnreadCount} unread)` : 'Notifications'}
      className={`relative w-10 h-10 flex items-center justify-center flex-shrink-0 transition-all cursor-pointer ${VARIANTS[variant]} ${className}`}
    >
      <Bell className="w-[18px] h-[18px] text-text2" aria-hidden="true" />
      {notifUnreadCount > 0 && (
        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-bg2" />
      )}
    </button>
  );
}
