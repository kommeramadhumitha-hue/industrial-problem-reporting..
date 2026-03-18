import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const { login, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // Get intended role from query params
  const queryParams = new URLSearchParams(location.search);
  const targetRole = queryParams.get('role') || 'worker'; // Default to worker if not specified

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(email, password);
      
      if (user.role !== targetRole) {
        logout();
        const panelNames = {
          'worker': 'Worker Panel',
          'admin': 'Admin Panel',
          'maintenance': 'Maintenance Panel'
        };
        toast.error(`Access denied. You are not registered as a ${panelNames[targetRole] || targetRole} user. Please use the correct login panel.`);
        return;
      }

      toast.success('Logged in successfully');

      // Navigate to the correct dashboard based on role
      const dashboardRoutes = {
        'worker': '/worker',
        'admin': '/admin',
        'maintenance': '/maintenance'
      };
      navigate(dashboardRoutes[user.role] || '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="auth-container" style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      paddingTop: '70px',
      backgroundImage: 'linear-gradient(rgba(15, 17, 19, 0.8), rgba(15, 17, 19, 0.9)), url("../assets/industrial-bg.jpg")',
      backgroundSize: 'cover',
      backgroundPosition: 'center'
    }}>
      <div className="card auth-card" style={{ width: '100%', maxWidth: '450px', backdropFilter: 'blur(20px)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome</h2>
        </div>
        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              className="form-control" 
              placeholder="name@company.com"
              value={email} 
              onChange={(e) => {
                setEmail(e.target.value);
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (e.target.value && !emailRegex.test(e.target.value)) {
                  setEmailError('Invalid email format. Please enter a valid email address.');
                } else {
                  setEmailError('');
                }
              }}
              autoComplete="off"
              maxLength={100}
              required 
            />
            {emailError && (
              <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                ⚠ {emailError}
              </p>
            )}
          </div>
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              className="form-control" 
              placeholder="Min. 6 characters"
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              autoComplete="new-password"
              minLength={6}
              maxLength={128}
              required 
            />
          </div>
          <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
            <Link to="/forgot-password" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: '0.85rem' }}>
              Forgot Password?
            </Link>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', height: '3rem' }}>
            Sign In
          </button>
        </form>
        <p style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-dim)' }}>
          Don't have an account? <Link to="/register" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
