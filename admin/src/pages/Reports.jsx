import { useState, useEffect } from 'react';
import { FiFileText, FiDownload, FiCalendar } from 'react-icons/fi';
import { activityService } from '../services/api';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('activity');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await activityService.getActivityStats();
        setStats(response.data.stats);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const reportTypes = [
    { id: 'activity', label: 'Activity Report', description: 'Overview of user activities and actions' },
    { id: 'users', label: 'User Report', description: 'User statistics and management overview' },
    { id: 'notifications', label: 'Notification Report', description: 'Notification delivery and engagement metrics' }
  ];

  const generateReport = (type) => {
    alert(`Generating ${type} report... This feature would generate a PDF/CSV file.`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reports</h1>
          <p className="text-gray-500">Generate and download various reports</p>
        </div>
      </div>

      <div className="grid gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Report Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-600">Today's Activities</p>
              <p className="text-2xl font-bold text-blue-800 mt-1">{stats?.todayLogs || 0}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600">This Week</p>
              <p className="text-2xl font-bold text-green-800 mt-1">{stats?.weekLogs || 0}</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <p className="text-sm text-purple-600">This Month</p>
              <p className="text-2xl font-bold text-purple-800 mt-1">{stats?.monthLogs || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Generate Reports</h2>
          <div className="grid gap-4">
            {reportTypes.map((type) => (
              <div key={type.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                    <FiFileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{type.label}</p>
                    <p className="text-sm text-gray-500">{type.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => generateReport(type.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <FiDownload className="w-4 h-4" />
                  Download
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Activity Breakdown</h2>
          <div className="space-y-3">
            {stats?.actionStats?.map((action, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-gray-700">{action._id}</span>
                <span className="font-medium text-gray-800">{action.count}</span>
              </div>
            ))}
            {(!stats?.actionStats || stats.actionStats.length === 0) && (
              <p className="text-gray-500 text-center py-4">No activity data available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
