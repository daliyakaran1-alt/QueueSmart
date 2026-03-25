import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X, XCircle } from 'lucide-react';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
}

interface ToastContextType {
  showToast: (type: Toast['type'], title: string, message: string) => void;
}

const ToastContext = createContext<ToastContextType>({ showToast: () => {} });

export const useToast = () => useContext(ToastContext);

const iconMap = {
  success: <CheckCircle2 size={20} className="text-status-success" />,
  error: <XCircle size={20} className="text-status-error" />,
  warning: <AlertTriangle size={20} className="text-status-warning" />,
  info: <Info size={20} className="text-blue-500" />,
};

const bgMap = {
  success: 'border-status-success/20 bg-emerald-50',
  error: 'border-status-error/20 bg-red-50',
  warning: 'border-status-warning/20 bg-amber-50',
  info: 'border-blue-200 bg-blue-50',
};

const progressColor = {
  success: 'bg-status-success',
  error: 'bg-status-error',
  warning: 'bg-status-warning',
  info: 'bg-blue-500',
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((type: Toast['type'], title: string, message: string) => {
    const id = Date.now().toString() + Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-6 right-6 z-[200] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 80, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className={`pointer-events-auto bg-white border ${bgMap[toast.type]} rounded-2xl p-4 shadow-warm-hover relative overflow-hidden`}
            >
              <div className="flex gap-3 items-start">
                <div className="shrink-0 mt-0.5">{iconMap[toast.type]}</div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-charcoal-900 text-sm leading-tight">{toast.title}</h4>
                  <p className="text-xs text-warmgrey-500 mt-0.5 leading-relaxed">{toast.message}</p>
                </div>
                <button onClick={() => dismiss(toast.id)} className="shrink-0 text-warmgrey-500 hover:text-charcoal-900 transition-colors p-1">
                  <X size={14} />
                </button>
              </div>
              {/* Auto-dismiss progress bar */}
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 4, ease: 'linear' }}
                className={`absolute bottom-0 left-0 h-0.5 ${progressColor[toast.type]}`}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
