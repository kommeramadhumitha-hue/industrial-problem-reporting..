import { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import { LogOut, Activity } from 'lucide-react';
import NotificationBell from './NotificationBell';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/login') {
      return location.pathname === '/login' && location.search.includes('role=');
    }
    return location.pathname === path;
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <Link to="/" className="navbar-brand">
        <Activity size={28} color="var(--primary)" />
        <span>IndusReport</span>
      </Link>
      
      <div className="navbar-links">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
        <Link to="/about" className={`nav-link ${location.pathname === '/about' ? 'active' : ''}`}>About Us</Link>
        
        <Link to="/login?role=worker" className={`nav-link ${location.search.includes('role=worker') ? 'active' : ''}`}>Worker Panel</Link>
        <Link to="/login?role=maintenance" className={`nav-link ${location.search.includes('role=maintenance') ? 'active' : ''}`}>Maintenance Panel</Link>
        <Link to="/login?role=admin" className={`nav-link ${location.search.includes('role=admin') ? 'active' : ''}`}>Admin Panel</Link>

        {(user?.role === 'admin' || user?.role === 'maintenance') && <NotificationBell />}

        {!user ? (
          <Link to="/register" className="btn btn-primary" style={{ marginLeft: '1rem' }}>Register</Link>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginLeft: '1rem' }}>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600 }}>{user.name}</p>
              <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'capitalize' }}>{user.role}</p>
            </div>
            <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
              <LogOut size={18} /> Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
