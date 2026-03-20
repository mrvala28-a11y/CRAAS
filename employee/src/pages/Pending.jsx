import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiClock, FiMail, FiAlertCircle, FiLogOut } from 'react-icons/fi';

const Pending = () => {
  const navigate = useNavigate();
  const { checkStatus } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const savedEmail = localStorage.getItem('pendingEmployeeEmail');
    if (savedEmail) {
      setEmail(savedEmail);
      checkStatusEmail(savedEmail);
    }
  }, []);

  const checkStatusEmail = async (email) => {
    if (!email) return;
    setLoading(true);
    try {
      const result = await checkStatus(email);
      setStatus(result);
      
      if (result.status === 'APPROVED') {
        navigate('/employee/login');
      } else if (result.status === 'DELETED') {
        localStorage.removeItem('pendingEmployeeEmail');
      }
    } catch (error) {
      console.error('Error checking status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckStatus = () => {
    if (email) {
      localStorage.setItem('pendingEmployeeEmail', email);
      checkStatusEmail(email);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('pendingEmployeeEmail');
    navigate('/employee/register');
  };

  const getStatusMessage = () => {
    if (!status) return null;

    switch (status.status) {
      case 'PENDING':
        return {
          type: 'pending',
          icon: <FiClock className="w-12 h-12" />,
          title: 'Request Pending',
          message: 'Your registration is still pending approval. Please wait for the admin to review your request.',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50'
        };
      case 'REJECTED':
        return {
          type: 'rejected',
          icon: <FiAlertCircle className="w-12 h-12" />,
          title: 'Registration Rejected',
          message: status.rejectionReason 
            ? `Your registration was rejected. Reason: ${status.rejectionReason}` 
            : 'Your registration was rejected. Please contact the administrator for more information.',
          color: 'text-red-600',
          bgColor: 'bg-red-50'
        };
      case 'DELETED':
        return {
          type: 'deleted',
          icon: <FiAlertCircle className="w-12 h-12" />,
          title: 'Account Deleted',
          message: 'Your account has been deleted by the administrator.',
          color: 'text-red-600',
          bgColor: 'bg-red-50'
        };
      default:
        return null;
    }
  };

  const statusInfo = getStatusMessage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="text-center">
          {statusInfo ? (
            <>
              <div className={`w-20 h-20 ${statusInfo.bgColor} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <div className={statusInfo.color}>{statusInfo.icon}</div>
              </div>
              <h1 className={`text-2xl font-bold ${statusInfo.color} mb-2`}>
                {statusInfo.title}
              </h1>
              <p className="text-gray-600 mb-6">{statusInfo.message}</p>
              
              {statusInfo.type === 'rejected' && (
                <button
                  onClick={handleLogout}
                  className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                  <FiLogOut className="w-5 h-5" />
                  Register Again
                </button>
              )}
            </>
          ) : (
            <>
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiClock className="w-12 h-12 text-blue-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                Registration Submitted
              </h1>
              <p className="text-gray-600 mb-6">
                Your registration request has been submitted successfully. Please wait for admin approval.
              </p>
            </>
          )}

          <div className="border-t pt-6 mt-6">
            <p className="text-sm text-gray-500 mb-3">Check your registration status</p>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              <button
                onClick={handleCheckStatus}
                disabled={loading || !email}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Checking...' : 'Check'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pending;
