import { createContext, useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import api from '../api';
import { AuthContext } from './AuthContext';
import { toast } from 'react-toastify';

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [socket, setSocket] = useState(null);
  const [popupQueue, setPopupQueue] = useState([]);
  const [currentPopup, setCurrentPopup] = useState(null);

  useEffect(() => {
    if (user && (user.role === 'admin' || user.role === 'maintenance')) {
      // Connect to Socket.io server
      const newSocket = io('http://localhost:5001');
      setSocket(newSocket);

      // Join personal room
      newSocket.emit('join', user.id);

      // Listen for incoming notifications
      newSocket.on('new_notification', (data) => {
        // Trigger a real-time toast for general info
        toast.info(data.message, {
          position: "top-right",
          autoClose: 5000,
        });

        // Add to local state
        setNotifications(prev => [data, ...prev]);
        setUnreadCount(prev => prev + 1);
        
        // Add to popup queue for detailed interaction
        setPopupQueue(prev => [...prev, data]);
      });

      // Fetch stored unread notifications
      fetchNotifications();

      return () => newSocket.close();
    } else {
      // Clear all state when logged out or role changes to unauthorized (worker)
      setNotifications([]);
      setUnreadCount(0);
      setPopupQueue([]);
      setCurrentPopup(null);
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [user]);

  // Handle showing next popup in queue
  useEffect(() => {
    if (!currentPopup && popupQueue.length > 0) {
      setCurrentPopup(popupQueue[0]);
    }
  }, [popupQueue, currentPopup]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
      const unread = res.data.filter(n => !n.isRead);
      setUnreadCount(unread.length);
      
      // On login, if there are unread notifications, queue them as popups
      if (unread.length > 0) {
        setPopupQueue(prev => [...prev, ...unread]);
      }
    } catch (err) {
      console.error('Failed to fetch notifications');
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.filter(n => n._id !== id));
      setUnreadCount(prev => Math.max(0, prev - 1));
      
      // If the current popup is this notification, close it
      if (currentPopup?._id === id) {
        closePopup();
      }
    } catch (err) {
      console.error('Failed to mark as read');
    }
  };

  const closePopup = () => {
    setCurrentPopup(null);
    setPopupQueue(prev => prev.slice(1));
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications([]);
      setUnreadCount(0);
      setPopupQueue([]);
      setCurrentPopup(null);
      toast.success('All notifications cleared');
    } catch (err) {
      console.error('Failed to mark all as read');
    }
  };

  return (
    <NotificationContext.Provider value={{ 
      notifications, 
      unreadCount, 
      markAsRead, 
      markAllAsRead, 
      currentPopup, 
      closePopup 
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
