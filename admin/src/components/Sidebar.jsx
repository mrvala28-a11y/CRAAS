import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  FiHome, FiUsers, FiLogOut, FiSettings, FiActivity, 
  FiFileText, FiBarChart2, FiBell, FiUser, FiHelpCircle,
  FiLock, FiMenu, FiX, FiChevronLeft, FiUserPlus
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      await logout();
      navigate('/login');
    }
  };

  const navItems = [
    { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
    { path: '/users', icon: FiUsers, label: 'Manage Users' },
    { path: '/requests', icon: FiUserPlus, label: 'Request Management' },
    { path: '/notifications', icon: FiBell, label: 'Notifications' },
    { path: '/activity-logs', icon: FiActivity, label: 'Activity Logs' },
    { path: '/reports', icon: FiFileText, label: 'Reports' },
    { path: '/analytics', icon: FiBarChart2, label: 'Analytics' },
    { path: '/profile', icon: FiUser, label: 'Profile' },
    { path: '/settings', icon: FiSettings, label: 'Settings' },
    { path: '/help', icon: FiHelpCircle, label: 'Help/Support' },
  ];

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={toggleSidebar}
      />
      
      <aside className={`fixed top-0 left-0 h-full bg-white shadow-lg z-50 transition-all duration-300 flex flex-col ${
        isOpen ? 'w-64' : 'w-0 -translate-x-full lg:w-20 lg:translate-x-0'
      }`}>
        <div className="h-16 flex items-center justify-between px-4 border-b bg-blue-600">
          <div className={`flex items-center gap-3 ${!isOpen && 'lg:hidden'}`}>
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <span className="text-blue-600 font-bold text-xl">C</span>
            </div>
            {isOpen && (
              <span className="text-white font-semibold text-lg">Admin Panel</span>
            )}
          </div>
          
          <button 
            onClick={toggleSidebar}
            className="hidden lg:flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            {isOpen ? <FiChevronLeft /> : <FiMenu />}
          </button>
          
          <button 
            onClick={toggleSidebar}
            className="lg:hidden text-white"
          >
            <FiX size={24} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-3">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                      isActive 
                        ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-600' 
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {isOpen && <span className="truncate">{item.label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-3 border-t">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
          >
            <FiLogOut className="w-5 h-5 flex-shrink-0" />
            {isOpen && <span className="truncate">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
