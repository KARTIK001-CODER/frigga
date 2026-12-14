import { createContext, useCallback, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { cn } from '../utils/cn.js';

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), 4000);
    },
    [removeToast]
  );

  const value = useMemo(
    () => ({
      success: (msg) => addToast(msg, 'success'),
      error: (msg) => addToast(msg, 'error'),
    }),
    [addToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className='pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2'
        aria-live='polite'
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex items-center justify-between gap-3 rounded-lg border bg-white px-4 py-3 text-sm shadow-sm',
              toast.type === 'error'
                ? 'border-red-200 text-red-700'
                : 'border-[#E4E4E7] text-[#18181B]'
            )}
          >
            <div className='flex items-center gap-2.5'>
              {toast.type === 'error' ? (
                <AlertCircle className='h-4 w-4 shrink-0 text-red-600' />
              ) : (
                <CheckCircle2 className='h-4 w-4 shrink-0 text-emerald-600' />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              type='button'
              onClick={() => removeToast(toast.id)}
              className='rounded p-0.5 text-[#71717A] hover:bg-zinc-100 hover:text-[#18181B]'
              aria-label='Dismiss notification'
            >
              <X className='h-3.5 w-3.5' />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
