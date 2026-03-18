import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Activity } from 'lucide-react';
import './Home.css';

const Home = () => {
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

    const modules = [
        {
            title: 'Reporting',
            description: 'Instant problem reporting with detailed descriptions and image uploads for rapid response.',
            icon: '📋',
            link: '/login?role=worker',
        },
        {
            title: 'Maintenance',
            description: 'Manage assigned repair and inspection tasks for reported machinery issues.',
            icon: '🔧',
            link: '/login?role=maintenance',
        },
        {
            title: 'Analytics',
            description: 'Comprehensive dashboard for administrators to monitor trends and optimize factory operations.',
            icon: '📊',
            link: '/login?role=admin',
        }
    ];

    const visibleModules = modules;

    return (
        <div className="home-page-layout">
            <main>
                <div className="home-container">
                    <section className="hero-section">
                        <div className="hero-overlay"></div>
                        <div className="hero-content">
                            <h1>Reporting Problems and<br/>Resolution Management Systems for Industries</h1>
                            <p>
                                helps workers quickly report machine breakdowns and technical issues in a factory. The system sends the report to the admin and maintenance team so that problems can be fixed faster. It improves communication, reduces delays, and helps maintain a safer and more efficient workplace.
                            </p>
                        </div>
                    </section>

                    <section className="module-section">
                        {visibleModules.map((module, index) => (
                            <div key={index} className="module-card">
                                <div className="module-icon">{module.icon}</div>
                                <h3>{module.title}</h3>
                                <p>{module.description}</p>
                                <button 
                                    className="btn btn-secondary" 
                                    style={{ marginTop: '1.5rem' }}
                                    onClick={() => navigate(module.link)}
                                >
                                    Access Module
                                </button>
                            </div>
                        ))}
                    </section>
                </div>
            </main>
        </div>
    );
};

export default Home;
