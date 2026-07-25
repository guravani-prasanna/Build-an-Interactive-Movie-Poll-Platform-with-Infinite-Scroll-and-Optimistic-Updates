import React from 'react';
import { usePollStore, type ToastMessage } from '../store/usePollStore';
import { X, CheckCircle, AlertTriangle } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const toasts = usePollStore((state) => state.toasts);
  const removeToast = usePollStore((state) => state.removeToast);

  return (
    <div 
      className="toast-container" 
      aria-live="polite" 
      aria-atomic="true"
    >
      {toasts.map((toast: ToastMessage) => (
        <div 
          key={toast.id} 
          className={`toast toast-${toast.type}`}
          role="status"
        >
          <div className="toast-content">
            {toast.type === 'success' ? (
              <CheckCircle className="toast-icon" size={20} color="#10b981" />
            ) : (
              <AlertTriangle className="toast-icon" size={20} color="#ef4444" />
            )}
            <span>{toast.message}</span>
          </div>
          <button 
            onClick={() => removeToast(toast.id)} 
            className="toast-close-btn"
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};
export default ToastContainer;
