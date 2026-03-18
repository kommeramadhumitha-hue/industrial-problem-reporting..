import React from 'react';
import { Bell, X, Check, MapPin, Cpu } from 'lucide-react';
import './NotificationPopup.css';

const NotificationPopup = ({ notification, onMarkRead, onClose }) => {
  if (!notification) return null;

  return (
    <div className="notification-popup-overlay">
      <div className="notification-popup-card animate-slide-up">
        <div className="popup-header">
          <div className="popup-title-area">
            <div className="popup-icon pulse">
              <Bell size={20} />
            </div>
            <h3>New Problem Reported</h3>
          </div>
          <button className="close-btn" onClick={onClose} title="Close Popup">
            <X size={20} />
          </button>
        </div>
        
        <div className="popup-body">
          <p className="popup-message">{notification.message}</p>
          
          <div className="popup-details">
            <div className="detail-item">
              <Cpu size={16} />
              <span>Machine: <strong>{notification.reportId?.machineId || 'Unknown'}</strong></span>
            </div>
            <div className="detail-item">
              <MapPin size={16} />
              <span>Reported at: <strong>{new Date(notification.createdAt).toLocaleTimeString()}</strong></span>
            </div>
          </div>
        </div>
        
        <div className="popup-actions">
          <button className="btn btn-secondary-outline" onClick={onClose}>
            Review Later
          </button>
          <button className="btn btn-primary-glass" onClick={() => onMarkRead(notification._id)}>
            <Check size={18} /> Mark as Read
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationPopup;
