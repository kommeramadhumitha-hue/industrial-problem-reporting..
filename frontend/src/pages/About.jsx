import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Activity, Shield, Zap, BarChart3, Users2 } from 'lucide-react';
import './About.css';

const About = () => {
    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);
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

    return (
        <div className="about-page-layout">
            <nav className={`top-nav ${scrolled ? 'scrolled' : ''}`}>
                <Link to="/" className="top-nav-brand">
                    <Activity color="var(--primary)" size={28} />
                    <span className="top-nav-logo-text">IndusReport</span>
                </Link>
                <div className="top-nav-links">
                    <Link to="/" className="top-nav-link">Home</Link>
                    <Link to="/about" className="top-nav-link active">About Us</Link>
                    <Link to="/login?role=worker" className="top-nav-link">Worker Login</Link>
                    <Link to="/login?role=admin" className="top-nav-link">Admin Login</Link>
                    <Link to="/login?role=maintenance" className="top-nav-link">Maintenance Login</Link>
                    <Link to="/register" className="top-nav-link">Register</Link>
                </div>
                <div className="top-nav-auth">
                    {user ? (
                        <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
                    ) : (
                        <button className="btn btn-primary" onClick={() => navigate('/login')}>Login</button>
                    )}
                </div>
            </nav>

            <main className="about-container">
                <section className="about-hero">
                    <div className="hero-overlay"></div>
                    <div className="hero-content">
                        <h1>Maximizing Machine Performance</h1>
                        <p>A unified platform for tracking equipment breakdowns and streamlining maintenance workflows.</p>
                    </div>
                </section>

                <div className="content-wrapper">
                    <section className="mission-section">
                        <div className="section-header">
                            <span className="badge">Overview</span>
                            <h2>Machine Breakdown Reporting System</h2>
                        </div>
                        <p className="mission-text">
                            The Machine Breakdown Reporting System is built to help factory workers quickly report machine faults and technical issues. By seamlessly connecting the factory floor with the maintenance team and administration, the system ensures that equipment breakdowns are resolved faster, communication is improved, and machines get back online efficiently.
                        </p>
                    </section>

                    <section className="features-grid">
                        <div className="feature-item card">
                            <div className="feature-icon"><Zap size={32} /></div>
                            <h3>Worker Reporting Module</h3>
                            <p>Workers can instantly report machine faults, attach images for context, and provide location details. This rapid reporting system eliminates delays in communication.</p>
                        </div>
                        <div className="feature-item card">
                            <div className="feature-icon"><Shield size={32} /></div>
                            <h3>Maintenance Portal</h3>
                            <p>Maintenance engineers receive assigned tasks in real-time. They can update the status of repairs (e.g., "In Progress", "Completed") and ensure machines are back online quickly.</p>
                        </div>
                        <div className="feature-item card">
                            <div className="feature-icon"><BarChart3 size={32} /></div>
                            <h3>Admin Analytics</h3>
                            <p>Administrators have a comprehensive view of all factory operations. They can assign tasks, verify completed repairs, and use data analytics to monitor equipment health trends.</p>
                        </div>
                    </section>

                    <section className="benefits-section">
                        <div className="card glass-card">
                            <h2>Key Project Benefits</h2>
                            <ul className="benefits-list">
                                <li><strong>Faster Resolutions:</strong> Direct line from problem discovery to maintenance assignment.</li>
                                <li><strong>Data-Driven Insights:</strong> Track recurring equipment issues to optimize preventative maintenance.</li>
                                <li><strong>Maximized Uptime:</strong> Rapid response to machine breakdowns ensures minimal production delays.</li>
                                <li><strong>Full Transparency:</strong> End-to-end tracking of every reported mechanical issue until resolution.</li>
                            </ul>
                        </div>
                    </section>
                </div>

                {/* Contact Section */}
                <section className="contact-section">
                    <div className="card glass-card" style={{ textAlign: 'center', padding: '2rem' }}>
                        <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>Contact Us</h3>
                        <p style={{ color: 'var(--text-dim)', marginBottom: '1.25rem', fontSize: '0.82rem' }}>Have questions or need support? Reach out to us anytime.</p>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '2.5rem', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                                <span style={{ fontSize: '1.25rem' }}>📞</span>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Phone</span>
                                <a href="tel:7894561230" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>7894561230</a>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                                <span style={{ fontSize: '1.25rem' }}>✉️</span>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Email</span>
                                <a href="mailto:neha33@gmail.com" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>neha33@gmail.com</a>
                            </div>
                        </div>
                    </div>
                </section>

                <footer className="about-footer">
                    <p>© {new Date().getFullYear()} Industrial Problem Reporting System. All rights reserved.</p>
                </footer>
            </main>
        </div>
    );
};

export default About;
