import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiClock, FiMail } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Pending = () => {
  const { status, notifications } = useAuth();
  const navigate = useNavigate();
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (status === 'APPROVED') {
      navigate('/login');
    } else if (status === 'REJECTED') {
      const rejectNotif = notifications.find(n => n.type === 'error' && n.title?.includes('Rejected'));
      if (rejectNotif) {
        setReason(rejectNotif.message);
      }
    }
  }, [status, notifications, navigate]);

  if (status === 'REJECTED') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-red-600 font-bold text-2xl">✕</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Registration Rejected</h2>
          <p className="text-gray-600 mb-4">
            Your registration request has been rejected.
          </p>
          {reason && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              <strong>Reason:</strong> {reason}
            </div>
          )}
          <Link
            to="/register"
            className="inline-block bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
          >
            Register Again
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-center">
        <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FiClock className="text-yellow-600 w-10 h-10 animate-pulse" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Request Pending Approval</h2>
        <p className="text-gray-600 mb-6">
          Your company registration request is currently under review. 
          You will be notified once an administrator reviews and approves your request.
        </p>
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-600">
            <FiMail className="inline mr-2" />
            Check your email for updates or try logging in after approval.
          </p>
        </div>
        <Link
          to="/login"
          className="inline-block bg-yellow-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-yellow-600 transition-colors"
        >
          Go to Login
        </Link>
      </div>
    </div>
  );
};

export default Pending;
