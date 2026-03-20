import { useState, useEffect } from 'react';
import { FiBarChart2, FiTrendingUp, FiUsers, FiActivity } from 'react-icons/fi';
import { userService, activityService } from '../services/api';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [userStats, setUserStats] = useState(null);
  const [activityStats, setActivityStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [userRes, activityRes] = await Promise.all([
          userService.getUserStats(),
          activityService.getActivityStats()
        ]);
        setUserStats(userRes.data.stats);
        setActivityStats(activityRes.data.stats);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  const userRoleData = [
    { role: 'Admin', count: userStats?.adminCount || 0, color: 'bg-purple-500' },
    { role: 'Manager', count: userStats?.managerCount || 0, color: 'bg-blue-500' },
    { role: 'User', count: userStats?.userCount || 0, color: 'bg-gray-500' }
  ];

  const maxRoleCount = Math.max(...userRoleData.map(d => d.count), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Analytics</h1>
        <p className="text-gray-500">View detailed analytics and insights</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
              <FiUsers className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4">Total Users</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{userStats?.totalUsers || 0}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
              <FiTrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4">Active Users</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{userStats?.activeUsers || 0}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
              <FiActivity className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4">Inactive Users</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{userStats?.inactiveUsers || 0}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
              <FiBarChart2 className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4">This Week</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{activityStats?.weekLogs || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-6">User Distribution by Role</h2>
          <div className="space-y-4">
            {userRoleData.map((data) => (
              <div key={data.role}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">{data.role}</span>
                  <span className="text-sm font-medium text-gray-800">{data.count}</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${data.color} rounded-full transition-all duration-500`}
                    style={{ width: `${(data.count / maxRoleCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-6">Department Distribution</h2>
          <div className="space-y-3">
            {userStats?.departmentStats?.slice(0, 6).map((dept, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-gray-700">{dept._id || 'No Department'}</span>
                <span className="font-medium text-gray-800">{dept.count}</span>
              </div>
            ))}
            {(!userStats?.departmentStats || userStats.departmentStats.length === 0) && (
              <p className="text-gray-500 text-center py-4">No department data available</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-800 mb-6">Recent Users</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {userStats?.recentUsers?.slice(0, 5).map((user) => (
                <tr key={user._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 text-sm font-medium">
                          {user.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 capitalize">{user.role}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{user.department || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
