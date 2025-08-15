import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface Toast {
  id: number;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
  action?: ToastAction;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => number;
  removeToast: (id: number) => void;
  removeAllToasts: () => void;
  success: (message: string, options?: Partial<Omit<Toast, 'id' | 'type' | 'message'>>) => number;
  error: (message: string, options?: Partial<Omit<Toast, 'id' | 'type' | 'message'>>) => number;
  warning: (message: string, options?: Partial<Omit<Toast, 'id' | 'type' | 'message'>>) => number;
  info: (message: string, options?: Partial<Omit<Toast, 'id' | 'type' | 'message'>>) => number;
  promise: <T>(promise: Promise<T>, options?: { loading?: string; success?: string; error?: string; }) => Promise<T>;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

interface ToastProps {
  toast: Toast;
  onRemove: (id: number) => void;
}

const ToastComponent: React.FC<ToastProps> = ({ toast, onRemove }) => {
  const getIcon = () => {
    switch (toast.type) {
      case 'success': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error': return <XCircle className="h-5 w-5 text-red-500" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      default: return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getBackgroundColor = () => {
    switch (toast.type) {
      case 'success': return 'bg-green-50 border-green-200';
      case 'error': return 'bg-red-50 border-red-200';
      case 'warning': return 'bg-yellow-50 border-yellow-200';
      default: return 'bg-blue-50 border-blue-200';
    }
  };

  const getTextColor = () => {
    switch (toast.type) {
      case 'success': return 'text-green-800';
      case 'error': return 'text-red-800';
      case 'warning': return 'text-yellow-800';
      default: return 'text-blue-800';
    }
  };

  return (
    <div className={`
      max-w-sm w-full ${getBackgroundColor()} border rounded-lg shadow-lg p-4 mb-3
      transform transition-all duration-300 ease-in-out
      animate-slide-in-right
    `}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          {getIcon()}
        </div>
        <div className="ml-3 flex-1">
          {toast.title && (
            <p className={`text-sm font-medium ${getTextColor()}`}>
              {toast.title}
            </p>
          )}
          <p className={`text-sm ${getTextColor()} ${toast.title ? 'mt-1' : ''}`}>
            {toast.message}
          </p>
          {toast.action && (
            <div className="mt-2">
              <button
                onClick={toast.action.onClick}
                className={`text-sm font-medium ${getTextColor()} hover:underline`}
              >
                {toast.action.label}
              </button>
            </div>
          )}
        </div>
        <div className="ml-4 flex-shrink-0">
          <button
            onClick={() => onRemove(toast.id)}
            className={`inline-flex ${getTextColor()} hover:opacity-75`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random();
    const newToast: Toast = {
      id,
      type: 'info',
      duration: 5000,
      ...toast
    };

    setToasts(prev => [...prev, newToast]);

    if (newToast.duration && newToast.duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, newToast.duration);
    }

    return id;
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const removeAllToasts = useCallback(() => {
    setToasts([]);
  }, []);

  const success = useCallback((message: string, options: Partial<Omit<Toast, 'id' | 'type' | 'message'>> = {}) => {
    return addToast({ ...options, message, type: 'success' });
  }, [addToast]);

  const error = useCallback((message: string, options: Partial<Omit<Toast, 'id' | 'type' | 'message'>> = {}) => {
    return addToast({ ...options, message, type: 'error', duration: 7000 });
  }, [addToast]);

  const warning = useCallback((message: string, options: Partial<Omit<Toast, 'id' | 'type' | 'message'>> = {}) => {
    return addToast({ ...options, message, type: 'warning' });
  }, [addToast]);

  const info = useCallback((message: string, options: Partial<Omit<Toast, 'id' | 'type' | 'message'>> = {}) => {
    return addToast({ ...options, message, type: 'info' });
  }, [addToast]);

  type PromiseCallback = <T>(promise: Promise<T>, options?: { loading?: string; success?: string; error?: string; }) => Promise<T>;

  const promiseCallback: PromiseCallback = async (promise, options = {}) => {
    const {
      loading = 'Loading...',
      success: successMessage = 'Success!',
      error: errorMessage = 'Something went wrong'
    } = options;

    const loadingToastId = addToast({
      message: loading,
      type: 'info',
      duration: 0
    });

    try {
      const result = await promise;
      removeToast(loadingToastId);
      success(successMessage);
      return result;
    } catch (err) {
      removeToast(loadingToastId);
      error(errorMessage);
      throw err;
    }
  };

  const promise = useCallback(promiseCallback, [addToast, removeToast, success, error]);

  const value: ToastContextType = {
    toasts,
    addToast,
    removeToast,
    removeAllToasts,
    success,
    error,
    warning,
    info,
    promise
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map(toast => (
          <ToastComponent
            key={toast.id}
            toast={toast}
            onRemove={removeToast}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export default ToastProvider;