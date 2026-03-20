import { useState, useEffect, useCallback } from 'react';
import { FiCheck, FiX, FiAlertCircle, FiInfo } from 'react-icons/fi';

const toast = {
  success: (message) => window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'success', message } })),
  error: (message) => window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'error', message } })),
  warning: (message) => window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'warning', message } })),
  info: (message) => window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'info', message } })),
};

const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toast) => {
    const id = Date.now();
    setToasts(prev => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  useEffect(() => {
    const handleToast = (e) => {
      addToast(e.detail);
    };

    window.addEventListener('toast', handleToast);
    return () => window.removeEventListener('toast', handleToast);
  }, [addToast]);

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <FiCheck className="w-5 h-5" />;
      case 'error': return <FiX className="w-5 h-5" />;
      case 'warning': return <FiAlertCircle className="w-5 h-5" />;
      default: return <FiInfo className="w-5 h-5" />;
    }
  };

  const getColors = (type) => {
    switch (type) {
      case 'success': return 'bg-green-50 text-green-600 border-green-200';
      case 'error': return 'bg-red-50 text-red-600 border-red-200';
      case 'warning': return 'bg-yellow-50 text-yellow-600 border-yellow-200';
      default: return 'bg-blue-50 text-blue-600 border-blue-200';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg min-w-[300px] max-w-md ${getColors(toast.type)}`}
        >
          {getIcon(toast.type)}
          <p className="text-sm font-medium flex-1">{toast.message}</p>
          <button
            onClick={() => removeToast(toast.id)}
            className="hover:opacity-70 transition-opacity"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export { ToastContainer, toast };
export default ToastContainer;
