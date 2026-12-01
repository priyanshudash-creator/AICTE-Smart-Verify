import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success', title = '') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type, title }]);
      setTimeout(() => {
        removeToast(id);
      }, 4200);
    },
    [removeToast]
  );

  const iconMap = {
    success: <CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0" />,
    error: <AlertCircle className="h-5 w-5 text-[#DC2626] shrink-0" />,
    warning: <AlertTriangle className="h-5 w-5 text-[#F59E0B] shrink-0" />,
    info: <Info className="h-5 w-5 text-[#2563EB] shrink-0" />,
  };

  const borderMap = {
    success: 'border-l-4 border-l-[#16A34A]',
    error: 'border-l-4 border-l-[#DC2626]',
    warning: 'border-l-4 border-l-[#F59E0B]',
    info: 'border-l-4 border-l-[#2563EB]',
  };

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto bg-white border border-slate-200 rounded-lg shadow-lg p-3.5 flex items-start gap-3 transition-all ${borderMap[toast.type] || borderMap.info}`}
          >
            {iconMap[toast.type] || iconMap.info}
            <div className="flex-1 min-w-0">
              {toast.title && (
                <p className="text-xs font-semibold text-[#102A43] mb-0.5">{toast.title}</p>
              )}
              <p className="text-sm text-[#334155] leading-snug">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
