import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App'; // Import useAuth
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './Dashboard.css';

const Dashboard = () => {
  const [user, setUser] = useState('');
  const [tokenValid, setTokenValid] = useState(false);
  const [apiStatus, setApiStatus] = useState('Checking...');
  const navigate = useNavigate();
  const { logout, checkAuth } = useAuth(); 

  useEffect(() => {
    initializeDashboard();
    
    // token validation
    const interval = setInterval(async () => {
      await validateToken();
    }, 30000); 

    return () => clearInterval(interval);
  }, []);

  const initializeDashboard = async () => {
    // Get current user from localStorage
    const currentUser = localStorage.getItem('username');
    setUser(currentUser || 'Unknown');
    
    // Validate token
    await validateToken();
    
    // Check API connection
    checkApiStatus();
  };

  const validateToken = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setTokenValid(false);
        toast.warning('No token found. Please login again.');
        setTimeout(() => navigate('/'), 2000);
        return;
      }

      // Call validate endpoint
      const response = await fetch('http://localhost:8080/api/auth/validate', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const isValid = await response.json();
      setTokenValid(isValid);

      if (!isValid) {
        toast.warning('Session expired. Redirecting to login...');
        setTimeout(() => {
          logout();
          navigate('/');
        }, 2000);
      }
    } catch (error) {
      console.error('Token validation error:', error);
      setTokenValid(false);
    }
  };

  const checkApiStatus = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/auth/hello');
      if (response.ok) {
        setApiStatus('Connected');
      } else {
        setApiStatus('Disconnected');
      }
    } catch (error) {
      setApiStatus('Connection Failed');
    }
  };

  const handleLogout = async () => {
    const result = await logout();
    if (result?.success !== false) {
      toast.success('Logged out successfully');
      navigate('/');
    }
  };

  const handleRefresh = async () => {
    await checkAuth();
    await validateToken();
    toast.info('Dashboard refreshed');
  };

  return (
    <div className="dashboard-container">
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      
      <div className="dashboard-card">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1>🏠 Welcome, {user}!</h1>
          <button 
            onClick={handleRefresh}
            className="btn btn-outline-primary"
          >
            Refresh
          </button>
        </div>
        
        <div className="status-card">
          <h4>Session Status</h4>
          
          <div className="status-item" data-tooltip="Your current username">
            <span className="status-label">
              <i className="bi bi-person-circle me-2"></i>
              User:
            </span>
            <span className="status-value">{user}</span>
          </div>
          
          <div className="status-item" data-tooltip="Authentication token validity">
            <span className="status-label">
              <i className="bi bi-shield-lock me-2"></i>
              Token Status:
            </span>
            <span className={`status-value ${tokenValid ? 'text-success' : 'text-danger'}`}>
              {tokenValid ? 'Valid' : 'Invalid'}
            </span>
          </div>
          
          <div className="status-item" data-tooltip="Backend API connection">
            <span className="status-label">
              <i className="bi bi-plug me-2"></i>
              API Status:
            </span>
            <span className="status-value text-success">{apiStatus}</span>
          </div>
        </div>

        <div className="mt-4">
          <h4>
            <i className="bi bi-code-slash me-2"></i>
            API Endpoints
          </h4>
          <div className="api-list">
            <div className="api-item" data-tooltip="Login with username and password">
              <code>POST /api/auth/login</code>
              <span className="badge bg-success">Active</span>
            </div>
            <div className="api-item" data-tooltip="Invalidate current session token">
              <code>POST /api/auth/logout</code>
              <span className="badge bg-success">Active</span>
            </div>
            <div className="api-item" data-tooltip="Check if token is valid">
              <code>GET /api/auth/validate</code>
              <span className="badge bg-success">Active</span>
            </div>
            <div className="api-item" data-tooltip="Health check endpoint">
              <code>GET /api/auth/hello</code>
              <span className="badge bg-success">Active</span>
            </div>
          </div>
        </div>

        <div className="mt-5 text-center">
          <button 
            onClick={handleLogout}
            className="btn btn-danger btn-lg px-5"
          >
            <i className="bi bi-box-arrow-right me-2"></i>
            Logout
          </button>
          
          <button 
            onClick={() => window.open('http://localhost:8080/api/auth/hello', '_blank')}
            className="btn btn-info btn-lg px-5 ms-3"
          >
            <i className="bi bi-link-45deg me-2"></i>
            Test API
          </button>
        </div>

        <div className="mt-4 tech-stack">
          <h5>
            <i className="bi bi-tools me-2"></i>
            Technology Stack
          </h5>
          <div className="tech-badges">
            <span className="badge bg-primary">
              <i className="bi bi-cup-hot-fill me-1"></i>
              Java 17
            </span>
            <span className="badge bg-success">
              <i className="bi bi-spring me-1"></i>
              Spring Boot 3.5.9
            </span>
            <span className="badge bg-warning text-dark">
              <i className="bi bi-database me-1"></i>
              MySQL
            </span>
            <span className="badge bg-info">
              <i className="bi bi-react me-1"></i>
              React 18
            </span>
            <span className="badge bg-secondary">
              <i className="bi bi-bootstrap-fill me-1"></i>
              Bootstrap 5
            </span>
          </div>
        </div>

        <div className="mt-4 text-center text-muted small">
          <p>Token will expire in 24 hours. Session automatically validates every 30 seconds.</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;