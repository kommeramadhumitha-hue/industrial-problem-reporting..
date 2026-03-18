import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, AuthContext } from './context/AuthContext';
import { NotificationProvider, NotificationContext } from './context/NotificationContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import Register from './pages/Register';
import WorkerDashboard from './pages/WorkerDashboard';
import MaintenanceDashboard from './pages/MaintenanceDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ForgotPassword from './pages/ForgotPassword';
import NotificationPopup from './components/NotificationPopup';

const PrivateRoute = ({ children, allowedRoles }) => {
  const { user } = React.useContext(AuthContext);
  
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;
  
  return children;
};

const DashboardRedirect = () => {
  const { user } = React.useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  
  switch(user.role) {
    case 'worker': return <Navigate to="/worker" />;
    case 'maintenance': return <Navigate to="/maintenance" />;
    case 'admin': return <Navigate to="/admin" />;
    default: return <Navigate to="/login" />;
  }
};

function AppContent() {
  const { user, logout } = React.useContext(AuthContext);
  const navigate = useNavigate();

  const { currentPopup, markAsRead, closePopup } = React.useContext(NotificationContext);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        
        {/* Protected Routes Wrapper */}
        <Route element={<DashboardLayout user={user} handleLogout={handleLogout} />}>
          <Route path="/dashboard" element={<DashboardRedirect />} />
          
          <Route path="/worker/*" element={
            <PrivateRoute allowedRoles={['worker', 'admin']}>
              <WorkerDashboard />
            </PrivateRoute>
          } />
          
          <Route path="/maintenance/*" element={
            <PrivateRoute allowedRoles={['maintenance', 'admin']}>
              <MaintenanceDashboard />
            </PrivateRoute>
          } />
          
          <Route path="/admin/*" element={
            <PrivateRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </PrivateRoute>
          } />
        </Route>
      </Routes>

      <NotificationPopup 
        notification={currentPopup} 
        onMarkRead={markAsRead} 
        onClose={closePopup} 
      />
    </>
  );
}

const DashboardLayout = () => (
  <div className="app-container" style={{ paddingTop: '70px' }}>
    <main className="main-content" style={{ width: '100%' }}>
      <Outlet />
    </main>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <AppContent />
          <ToastContainer position="bottom-right" theme="dark" />
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
