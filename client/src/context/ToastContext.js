import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

let toastId = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

const typeStyles = {
  success: 'bg-emerald-900/90 border-emerald-700 text-emerald-200',
  error:   'bg-red-900/90 border-red-700 text-red-200',
  info:    'bg-slate-800/90 border-slate-600 text-slate-200',
  warning: 'bg-amber-900/90 border-amber-700 text-amber-200'
};

const typeIcons = {
  success: '✓',
  error:   '✕',
  info:    'ℹ',
  warning: '⚠'
};

const ToastContainer = ({ toasts, removeToast }) => (
  <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full">
    {toasts.map((toast) => (
      <div
        key={toast.id}
        className={`toast-enter flex items-start gap-3 px-4 py-3 rounded-lg border shadow-xl backdrop-blur-sm ${typeStyles[toast.type] || typeStyles.info}`}
      >
        <span className="text-lg font-bold shrink-0 mt-0.5">{typeIcons[toast.type]}</span>
        <p className="text-sm flex-1 leading-relaxed">{toast.message}</p>
        <button
          onClick={() => removeToast(toast.id)}
          className="text-current opacity-60 hover:opacity-100 transition-opacity shrink-0 text-lg leading-none"
        >
          ×
        </button>
      </div>
    ))}
  </div>
);

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
};
