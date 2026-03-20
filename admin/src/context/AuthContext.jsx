import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/api';
import { io } from 'socket.io-client';

const AuthContext = createContext(null);

let socket = null;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const initializeSocket = useCallback(() => {
    if (token && !socket) {
      socket = io('http://localhost:5000', {
        auth: { token },
        transports: ['websocket', 'polling']
      });

      socket.on('connect', () => {
        console.log('Socket connected');
      });

      socket.on('newNotification', (notification) => {
        setNotifications(prev => [notification, ...prev]);
        setUnreadCount(prev => prev + 1);
      });

      socket.on('employee_registered', (data) => {
        setNotifications(prev => [{
          ...data,
          message: `New employee registration: ${data.employee?.fullName}`,
          type: 'employee',
          isRead: false
        }, ...prev]);
        setUnreadCount(prev => prev + 1);
      });

      socket.on('employee_login', (data) => {
        setNotifications(prev => [{
          ...data,
          message: `Employee logged in: ${data.employee?.fullName}`,
          type: 'employee_login',
          isRead: false
        }, ...prev]);
        setUnreadCount(prev => prev + 1);
      });

      socket.on('employee_logout', (data) => {
        console.log('Employee logged out:', data);
      });

      socket.on('disconnect', () => {
        console.log('Socket disconnected');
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

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await authService.getMe();
      setUser(response.data.user);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    } catch (error) {
      console.error('Error fetching user:', error);
      logout();
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          await fetchNotifications();
          initializeSocket();
        } catch (error) {
          console.error('Auth init error:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken(null);
        }
      }
      setLoading(false);
    };

    initAuth();

    return () => {
      disconnectSocket();
    };
  }, [token, fetchNotifications, initializeSocket, disconnectSocket]);

  const login = async (email, password) => {
    const response = await authService.login(email, password);
    const { token: newToken, user: userData } = response.data;
    
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    
    initializeSocket();
    
    return response.data;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      disconnectSocket();
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  const updateProfile = async (data) => {
    const response = await authService.updateProfile(data);
    setUser(response.data.user);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    return response.data;
  };

  const changePassword = async (currentPassword, newPassword) => {
    return await authService.changePassword(currentPassword, newPassword);
  };

  const setNotificationsData = (data) => {
    setNotifications(data.notifications || []);
    setUnreadCount(data.unreadCount || 0);
  };

  const markNotificationRead = (id) => {
    setNotifications(prev => 
      prev.map(n => n._id === id ? { ...n, isRead: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const value = {
    user,
    token,
    loading,
    notifications,
    unreadCount,
    login,
    logout,
    updateProfile,
    changePassword,
    setNotificationsData,
    markNotificationRead,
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
