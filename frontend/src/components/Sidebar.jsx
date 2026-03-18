import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Home, 
  LayoutDashboard, 
  Wrench, 
  ShieldCheck, 
  Info, 
  UserPlus, 
  LogOut,
  Activity
} from 'lucide-react';
import NotificationBell from './NotificationBell';
import './Sidebar.css';

const Sidebar = ({ user, handleLogout }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Activity className="sidebar-logo-icon" size={28} />
          <span className="sidebar-logo-text">IndusReport</span>
        </div>
        {user && (user.role === 'admin' || user.role === 'maintenance') && (
          <NotificationBell />
        )}
      </div>

      <nav className="sidebar-nav">
        <div className="nav-group">
          <p className="nav-group-title">Main</p>
          <NavLink to="/" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            <Home size={20} />
            <span>Home</span>
          </NavLink>
        </div>

        {user ? (
          <div className="nav-group">
            <p className="nav-group-title">Dashboard</p>
            {user.role === 'admin' && (
              <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                <ShieldCheck size={20} />
                <span>Analytics</span>
              </NavLink>
            )}
            {user.role === 'worker' && (
              <NavLink to="/worker" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                <LayoutDashboard size={20} />
                <span>Reporting</span>
              </NavLink>
            )}
            {user.role === 'maintenance' && (
              <NavLink to="/maintenance" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                <Wrench size={20} />
                <span>Maintenance</span>
              </NavLink>
            )}
          </div>
        ) : (
          <div className="nav-group">
            <p className="nav-group-title">Authentication</p>
            <NavLink to="/login?role=admin" className="nav-item">
              <ShieldCheck size={20} />
              <span>Admin Login</span>
            </NavLink>
            <NavLink to="/login?role=worker" className="nav-item">
              <LayoutDashboard size={20} />
              <span>Worker Login</span>
            </NavLink>
            <NavLink to="/register" className="nav-item">
              <UserPlus size={20} />
              <span>Register</span>
            </NavLink>
          </div>
        )}

        <div className="nav-group">
          <p className="nav-group-title">System</p>
          <NavLink to="/about" className="nav-item">
            <Info size={20} />
            <span>About Us</span>
          </NavLink>
        </div>
      </nav>

      {user && (
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <p className="user-name">{user.name}</p>
              <p className="user-role">{user.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
