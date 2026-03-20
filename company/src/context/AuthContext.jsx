import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { companyService } from '../services/api';
import { io } from 'socket.io-client';

const AuthContext = createContext(null);

let socket = null;

export const AuthProvider = ({ children }) => {
  const [company, setCompany] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('companyToken'));
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [status, setStatus] = useState(null);

  const initializeSocket = useCallback(() => {
    if (token && !socket) {
      socket = io('http://localhost:5000', {
        auth: { token },
        transports: ['websocket', 'polling']
      });

      socket.on('connect', () => {
        console.log('Company socket connected');
      });

      socket.on('company_approved', (data) => {
        setStatus('APPROVED');
        setNotifications(prev => [{
          type: 'success',
          title: 'Registration Approved',
          message: data.message,
          createdAt: new Date()
        }, ...prev]);
        setUnreadCount(prev => prev + 1);
      });

      socket.on('company_rejected', (data) => {
        setStatus('REJECTED');
        setNotifications(prev => [{
          type: 'error',
          title: 'Registration Rejected',
          message: data.message || data.reason,
          createdAt: new Date()
        }, ...prev]);
        setUnreadCount(prev => prev + 1);
      });

      socket.on('company_deleted', (data) => {
        setStatus('DELETED');
        setNotifications(prev => [{
          type: 'error',
          title: 'Account Deleted',
          message: data.message,
          createdAt: new Date()
        }, ...prev]);
        setUnreadCount(prev => prev + 1);
      });

      socket.on('company_status_changed', (data) => {
        setNotifications(prev => [{
          type: data.company.isActive ? 'success' : 'warning',
          title: data.company.isActive ? 'Account Activated' : 'Account Deactivated',
          message: data.message,
          createdAt: new Date()
        }, ...prev]);
        setUnreadCount(prev => prev + 1);
      });

      socket.on('newNotification', (notification) => {
        setNotifications(prev => [notification, ...prev]);
        setUnreadCount(prev => prev + 1);
      });

      socket.on('disconnect', () => {
        console.log('Company socket disconnected');
      });

      socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error.message);
      });
    }
  }, [token]);

  const disconnectSocket = useCallback(() => {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const response = await companyService.getProfile();
          setCompany(response.data.company);
          setStatus(response.data.company.status);
          localStorage.setItem('company', JSON.stringify(response.data.company));
          initializeSocket();
        } catch (error) {
          console.error('Auth init error:', error);
          localStorage.removeItem('companyToken');
          localStorage.removeItem('company');
          setToken(null);
        }
      }
      setLoading(false);
    };

    initAuth();

    return () => {
      disconnectSocket();
    };
  }, [token, initializeSocket, disconnectSocket]);

  const login = async (email, password) => {
    const response = await companyService.login(email, password);
    const { token: newToken, company: companyData } = response.data;
    
    localStorage.setItem('companyToken', newToken);
    localStorage.setItem('company', JSON.stringify(companyData));
    setToken(newToken);
    setCompany(companyData);
    setStatus(companyData.status);
    
    initializeSocket();
    
    return response.data;
  };

  const logout = async () => {
    disconnectSocket();
    localStorage.removeItem('companyToken');
    localStorage.removeItem('company');
    setToken(null);
    setCompany(null);
    setNotifications([]);
    setUnreadCount(0);
    setStatus(null);
  };

  const setCompanyData = (data) => {
    setCompany(data);
    setStatus(data.status);
    localStorage.setItem('company', JSON.stringify(data));
  };

  const markNotificationRead = (id) => {
    setNotifications(prev => 
      prev.map(n => n._id === id ? { ...n, isRead: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const clearNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  const value = {
    company,
    token,
    loading,
    notifications,
    unreadCount,
    status,
    login,
    logout,
    setCompanyData,
    markNotificationRead,
    clearNotifications,
    isAuthenticated: !!token
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
