import { useState, useEffect } from 'react';
import { FiUsers, FiActivity, FiUserCheck, FiTrendingUp, FiClock } from 'react-icons/fi';
import { activityService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await activityService.getDashboardStats();
        setStats(response.data.stats);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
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

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: FiUsers,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Active Users',
      value: stats?.activeUsers || 0,
      icon: FiUserCheck,
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Today\'s Activities',
      value: stats?.todayLogs || 0,
      icon: FiClock,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'This Week',
      value: stats?.weekLogs || 0,
      icon: FiTrendingUp,
      color: 'bg-orange-500',
      textColor: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-red-500 text-white p-4 rounded-lg text-center font-bold">
        Tailwind CSS is working! (Red background test)
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500">Welcome back, {user?.name}!</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm text-gray-500">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Last 7 Days Activity</h2>
          <div className="space-y-3">
            {stats?.last7Days?.map((day, index) => (
              <div key={index} className="flex items-center gap-4">
                <span className="text-sm text-gray-500 w-24">{day.date}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${Math.min((day.count / (Math.max(...stats.last7Days.map(d => d.count)) || 1)) * 100, 100)}%` 
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-700 w-8">{day.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {stats?.recentActivity?.slice(0, 5).map((activity, index) => (
              <div key={index} className="flex items-start gap-3 pb-3 border-b border-gray-50 last:border-0">
                <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
                  <FiActivity className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800">{activity.description}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {activity.user?.name} • {new Date(activity.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
            {(!stats?.recentActivity || stats.recentActivity.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Activity Breakdown</h2>
        <div className="flex flex-wrap gap-3">
          {stats?.actionBreakdown?.map((action, index) => (
            <div key={index} className="px-4 py-2 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">{action._id}</span>
              <span className="ml-2 text-sm text-gray-500">({action.count})</span>
            </div>
          ))}
          {(!stats?.actionBreakdown || stats.actionBreakdown.length === 0) && (
            <p className="text-sm text-gray-500">No activity data available</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
