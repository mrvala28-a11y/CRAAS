import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../layouts/Layout';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import ManageUsers from '../pages/ManageUsers';
import RequestManagement from '../pages/RequestManagement';
import Profile from '../pages/Profile';
import Notifications from '../pages/Notifications';
import Settings from '../pages/Settings';
import ActivityLogs from '../pages/ActivityLogs';
import Reports from '../pages/Reports';
import Analytics from '../pages/Analytics';
import UserDetails from '../pages/UserDetails';
import EditProfile from '../pages/EditProfile';
import ChangePassword from '../pages/ChangePassword';
import Help from '../pages/Help';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="users/:id" element={<UserDetails />} />
        <Route path="requests" element={<RequestManagement />} />
        <Route path="profile" element={<Profile />} />
        <Route path="edit-profile" element={<EditProfile />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="settings" element={<Settings />} />
        <Route path="change-password" element={<ChangePassword />} />
        <Route path="activity-logs" element={<ActivityLogs />} />
        <Route path="reports" element={<Reports />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="help" element={<Help />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
