import { createContext, useContext, useState, useEffect } from 'react';
import { employeeService } from '../services/api';
import { io } from 'socket.io-client';

const AuthContext = createContext(null);

let socket = null;

export const AuthProvider = ({ children }) => {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('employeeToken');
    const employeeData = localStorage.getItem('employeeData');

    if (token && employeeData) {
      setEmployee(JSON.parse(employeeData));
      initializeSocket(token);
    }
    setLoading(false);
  }, []);

  const initializeSocket = (token) => {
    if (socket) return;

    socket = io('http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
      console.log('Employee socket connected');
    });

    socket.on('employee_approved', (data) => {
      setNotifications(prev => [...prev, { ...data, type: 'success', timestamp: new Date() }]);
    });

    socket.on('employee_rejected', (data) => {
      setNotifications(prev => [...prev, { ...data, type: 'error', timestamp: new Date() }]);
    });

    socket.on('employee_deleted', (data) => {
      setNotifications(prev => [...prev, { ...data, type: 'error', timestamp: new Date() }]);
      setTimeout(() => {
        logout();
      }, 3000);
    });

    socket.on('disconnect', () => {
      console.log('Employee socket disconnected');
    });
  };

  const register = async (data) => {
    const result = await employeeService.register(data);
    return result;
  };

  const login = async (email, password) => {
    const result = await employeeService.login(email, password);
    localStorage.setItem('employeeToken', result.token);
    localStorage.setItem('employeeData', JSON.stringify(result.employee));
    setEmployee(result.employee);
    initializeSocket(result.token);
    return result;
  };

  const logout = async () => {
    try {
      await employeeService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('employeeToken');
    localStorage.removeItem('employeeData');
    setEmployee(null);
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  };

  const checkStatus = async (email) => {
    const result = await employeeService.getStatus(email);
    return result;
  };

  const refreshProfile = async () => {
    try {
      const profile = await employeeService.getProfile();
      setEmployee(profile);
      localStorage.setItem('employeeData', JSON.stringify(profile));
      return profile;
    } catch (error) {
      console.error('Error refreshing profile:', error);
    }
  };

  const clearNotification = (index) => {
    setNotifications(prev => prev.filter((_, i) => i !== index));
  };

  const value = {
    employee,
    loading,
    notifications,
    register,
    login,
    logout,
    checkStatus,
    refreshProfile,
    clearNotification,
    setEmployee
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
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export { socket };
