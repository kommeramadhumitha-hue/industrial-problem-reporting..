import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'worker', department: 'General'
  });
  const [emailError, setEmailError] = useState('');
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(formData);
      toast.success('Registered successfully');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="auth-container" style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      backgroundImage: 'linear-gradient(rgba(15, 17, 19, 0.8), rgba(15, 17, 19, 0.9)), url("../assets/industrial-bg.jpg")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      padding: '70px 2rem 2rem 2rem'
    }}>
      <div className="card auth-card" style={{ width: '100%', maxWidth: '500px', backdropFilter: 'blur(20px)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Get Started</h2>
          <p style={{ color: 'var(--text-dim)' }}>Join the industrial reporting network</p>
        </div>
        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" className="form-control" placeholder="John Doe" required 
              autoComplete="off"
              minLength={2}
              maxLength={60}
              pattern="[A-Za-z ]+"
              title="Name should contain letters only"
              onChange={(e) => setFormData({...formData, name: e.target.value})} />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" className="form-control" placeholder="john@company.com" required 
              autoComplete="off"
              maxLength={100}
              onChange={(e) => {
                setFormData({...formData, email: e.target.value});
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (e.target.value && !emailRegex.test(e.target.value)) {
                  setEmailError('Invalid email format. Please enter a valid email address.');
                } else {
                  setEmailError('');
                }
              }} />
            {emailError && (
              <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                ⚠ {emailError}
              </p>
            )}
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" className="form-control" placeholder="Min. 6 characters" required 
              autoComplete="new-password"
              minLength={6}
              maxLength={128}
              onChange={(e) => setFormData({...formData, password: e.target.value})} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Role</label>
              <select 
                className="form-control"
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                style={{
                  backgroundColor: '#1e2330',
                  color: '#ffffff',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  outline: 'none',
                  appearance: 'auto',
                }}
              >
                <option value="worker" style={{ backgroundColor: '#1e2330', color: '#ffffff', padding: '8px' }}>👷 Worker</option>
                <option value="maintenance" style={{ backgroundColor: '#1e2330', color: '#ffffff', padding: '8px' }}>🔧 Maintenance</option>
                <option value="admin" style={{ backgroundColor: '#1e2330', color: '#ffffff', padding: '8px' }}>🛡️ Admin</option>
              </select>
            </div>
            <div className="form-group">
              <label>Department</label>
              <input type="text" className="form-control" placeholder="e.g. Production"
                maxLength={50}
                onChange={(e) => setFormData({...formData, department: e.target.value})} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', height: '3rem' }}>
            Create Account
          </button>
        </form>
        <p style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-dim)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
