import { useAuth } from '../context/AuthContext';
import { FiUsers, FiPackage, FiTrendingUp, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';

const Dashboard = () => {
  const { company } = useAuth();

  const stats = [
    {
      label: 'Company Status',
      value: company?.status || 'Unknown',
      icon: company?.status === 'APPROVED' ? FiCheckCircle : FiClock,
      color: company?.status === 'APPROVED' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'
    },
    {
      label: 'Active Employees',
      value: '24',
      icon: FiUsers,
      color: 'bg-blue-100 text-blue-600'
    },
    {
      label: 'Total Projects',
      value: '12',
      icon: FiPackage,
      color: 'bg-purple-100 text-purple-600'
    },
    {
      label: 'Performance',
      value: '95%',
      icon: FiTrendingUp,
      color: 'bg-emerald-100 text-emerald-600'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500">Welcome to your company dashboard</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Company Information</h2>
          <div className="space-y-4">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Company Name</span>
              <span className="font-medium text-gray-800">{company?.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Email</span>
              <span className="font-medium text-gray-800">{company?.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Phone</span>
              <span className="font-medium text-gray-800">{company?.phone}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Industry</span>
              <span className="font-medium text-gray-800">{company?.industry}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-500">Company Size</span>
              <span className="font-medium text-gray-800">{company?.size} employees</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-500">GST Number</span>
              <span className="font-medium text-gray-800">{company?.gst}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium text-gray-800">New project added</p>
                  <p className="text-xs text-gray-500">2 hours ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
