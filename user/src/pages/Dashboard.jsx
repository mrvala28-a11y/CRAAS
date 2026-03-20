import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Briefcase, MessageSquare, TrendingUp, ArrowRight, Clock, Star, MapPin, Users } from 'lucide-react';
import { dashboardService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await dashboardService.getDashboard();
      setDashboard(response.data.dashboard);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const stats = [
    {
      label: 'Enrolled Courses',
      value: dashboard?.stats?.totalEnrolled || 0,
      icon: BookOpen,
      color: 'bg-blue-100 text-blue-600',
      link: '/courses'
    },
    {
      label: 'Completed Courses',
      value: dashboard?.stats?.completedCourses || 0,
      icon: TrendingUp,
      color: 'bg-green-100 text-green-600',
      link: '/courses'
    },
    {
      label: 'Interview Practices',
      value: dashboard?.stats?.totalPractices || 0,
      icon: MessageSquare,
      color: 'bg-purple-100 text-purple-600',
      link: '/interview'
    },
    {
      label: 'Active Jobs',
      value: dashboard?.recentJobs?.length || 0,
      icon: Briefcase,
      color: 'bg-orange-100 text-orange-600',
      link: '/jobs'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl p-6 md:p-8 text-white">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">
          Welcome back, {user?.fullName || user?.name || 'User'}!
        </h1>
        <p className="text-blue-100">Track your progress and continue your learning journey</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Link
            key={index}
            to={stat.link}
            className="bg-white rounded-xl p-4 md:p-6 shadow-sm border hover:shadow-md transition-shadow"
          >
            <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">My Courses</h2>
            <Link to="/courses" className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {dashboard?.enrolledCourses?.length > 0 ? (
            <div className="space-y-3">
              {dashboard.enrolledCourses.slice(0, 3).map((enrollment, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{enrollment.course?.title}</p>
                    <p className="text-sm text-gray-500">{enrollment.course?.instructor}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    enrollment.status === 'completed' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {enrollment.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No courses enrolled yet</p>
              <Link to="/courses" className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-2 inline-block">
                Browse Courses
              </Link>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recommended Jobs</h2>
            <Link to="/jobs" className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {dashboard?.recentJobs?.length > 0 ? (
            <div className="space-y-3">
              {dashboard.recentJobs.slice(0, 3).map((job, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{job.title}</p>
                      <p className="text-sm text-gray-500">{job.company?.name}</p>
                    </div>
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                      {job.jobType}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      {job.experience}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No jobs available at the moment</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Interview Practice History</h2>
          <Link to="/interview" className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1">
            Start New <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {dashboard?.recentPractices?.length > 0 ? (
          <div className="space-y-3">
            {dashboard.recentPractices.slice(0, 3).map((practice, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{practice.category}</p>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(practice.startedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="font-medium text-gray-900">{practice.score || 0}</span>
                  </div>
                  <p className="text-xs text-gray-500">{practice.status}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-3">No practice sessions yet</p>
            <Link to="/interview" className="btn-primary inline-block">
              Start Practice
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
