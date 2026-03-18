import { useState, useContext, useRef, useEffect } from 'react';
import { Bell, Check, Trash2, X } from 'lucide-react';
import { NotificationContext } from '../context/NotificationContext';
import './NotificationBell.css';

const NotificationBell = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useContext(NotificationContext);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="notification-wrapper" ref={dropdownRef}>
      <button 
        className="bell-btn" 
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="badge-count animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown animate-fade-in">
          <div className="dropdown-header">
            <h4>Notifications</h4>
            {notifications.length > 0 && (
              <button className="clear-all-btn" onClick={markAllAsRead}>
                <Check size={14} /> Mark all read
              </button>
            )}
          </div>
          
          <div className="dropdown-body">
            {notifications.length === 0 ? (
              <div className="empty-state">
                <Bell size={24} color="var(--text-dim)" />
                <p>No new notifications</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div key={notif._id} className={`notification-item ${!notif.isRead ? 'unread' : ''}`}>
                  <div className="notif-content">
                    <p className="notif-message">{notif.message}</p>
                    <span className="notif-time">
                      {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {!notif.isRead && (
                    <button 
                      className="mark-read-btn" 
                      onClick={() => markAsRead(notif._id)}
                      title="Mark as read"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
