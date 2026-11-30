import React, { useEffect, useState, useRef, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  duration?: number;
}

// Global listener mechanism for zero-friction toast dispatching from anywhere in the app
type ToastListener = (toast: ToastMessage) => void;
const listeners: Set<ToastListener> = new Set();

export const showToast = (
  toast: Omit<ToastMessage, 'id'> | string,
  type: 'success' | 'error' | 'info' | 'warning' = 'success'
) => {
  const toastObj: Omit<ToastMessage, 'id'> = typeof toast === 'string'
    ? { title: toast, type }
    : toast;

  const newToast: ToastMessage = {
    ...toastObj,
    id: `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    duration: toastObj.duration ?? 4000
  };

  // Defer listener execution to prevent React "Cannot update a component while rendering a different component"
  setTimeout(() => {
    listeners.forEach(fn => fn(newToast));
  }, 0);
};

export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const handler: ToastListener = (newToast) => {
      setToasts((prev) => [...prev.slice(-4), newToast]); // keep max 4 toasts
    };
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  const removeToast = useCallback((id: string) => {
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 0);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onDismiss: () => void }> = ({ toast, onDismiss }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const totalDuration = toast.duration || 4000;
  const [progress, setProgress] = useState(100);
  const [isHovered, setIsHovered] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  const remainingMsRef = useRef<number>(totalDuration);
  const lastTickRef = useRef<number>(Date.now());
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  // Reset countdown when a new toast instance mounts
  useEffect(() => {
    remainingMsRef.current = totalDuration;
    lastTickRef.current = Date.now();
    setProgress(100);
  }, [toast.id, totalDuration]);

  // Pause timer while browser tab is hidden
  useEffect(() => {
    const handleVisibilityChange = () => {
      const hidden = document.hidden;
      setIsTabHidden(hidden);
      if (!hidden) {
        lastTickRef.current = Date.now();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const isPaused = isHovered || isTabHidden;

  useEffect(() => {
    if (isPaused) {
      return;
    }

    lastTickRef.current = Date.now();
    const interval = window.setInterval(() => {
      const now = Date.now();
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;
      remainingMsRef.current = Math.max(0, remainingMsRef.current - delta);

      const pct = Math.max(0, (remainingMsRef.current / totalDuration) * 100);
      setProgress(pct);

      if (remainingMsRef.current <= 0) {
        window.clearInterval(interval);
        onDismissRef.current();
      }
    }, 30);

    return () => {
      window.clearInterval(interval);
    };
  }, [isPaused, totalDuration, toast.id]);

  const getTheme = () => {
    switch (toast.type) {
      case 'success':
        return {
          icon: <CheckCircle2 className="w-5 h-5 text-black dark:text-white/75 shrink-0" />,
          border: 'border-emerald-200 dark:border-emerald-800/80',
          bg: 'bg-white dark:bg-slate-800',
          bar: 'bg-emerald-500',
          accent: 'text-black dark:text-white'
        };
      case 'error':
        return {
          icon: <AlertCircle className="w-5 h-5 text-black dark:text-white/75 shrink-0" />,
          border: 'border-rose-200 dark:border-rose-800/80',
          bg: 'bg-white dark:bg-slate-800',
          bar: 'bg-rose-500',
          accent: 'text-black dark:text-white'
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="w-5 h-5 text-black dark:text-white/75 shrink-0" />,
          border: 'border-amber-200 dark:border-amber-800/80',
          bg: 'bg-white dark:bg-slate-800',
          bar: 'bg-amber-500',
          accent: 'text-black dark:text-white'
        };
      case 'info':
      default:
        return {
          icon: <Info className="w-5 h-5 text-black dark:text-white/75 shrink-0" />,
          border: 'border-blue-200 dark:border-blue-800/70',
          bg: 'bg-white dark:bg-slate-800',
          bar: 'bg-blue-600 dark:bg-blue-600',
          accent: 'text-black dark:text-white'
        };
    }
  };

  const theme = getTheme();

  return (
    <div
      role="alert"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      className={`pointer-events-auto overflow-hidden rounded-2xl border ${theme.border} ${theme.bg} shadow-lg shadow-slate-900/5 transition-all animate-in slide-in-from-bottom-3 duration-200 flex flex-col`}
    >
      <div className="p-3.5 flex items-start gap-3">
        <div className="pt-0.5">{theme.icon}</div>
        <div className="flex-1 min-w-0 pr-1">
          <h5 className="text-sm font-bold text-black dark:text-white leading-snug">
            {toast.title}
          </h5>
          {toast.message && (
            <p className="text-[0.875rem] text-black dark:text-white mt-0.5 leading-relaxed">
              {toast.message}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="kbelia-hit-target p-1.5 rounded-xl text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          title={isEn ? 'Dismiss notification' : 'Tutup pemberitahuan'}
          aria-label={isEn ? 'Dismiss notification' : 'Tutup pemberitahuan'}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Progress Bar (pauses on hover & when tab is hidden) */}
      <div className="w-full h-1 bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-full ${theme.bar} transition-[width] duration-75 ease-linear`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
