import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { UiIcon } from '../icons';

export type ToastTone = 'default' | 'error' | 'success';

interface ToastState {
  message: string;
  tone: ToastTone;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContextValue {
  showToast: (
    message: string,
    options?: { tone?: ToastTone; actionLabel?: string; onAction?: () => void; durationMs?: number }
  ) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<number | null>(null);

  const dismiss = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (
      message: string,
      options?: { tone?: ToastTone; actionLabel?: string; onAction?: () => void; durationMs?: number }
    ) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      setToast({
        message,
        tone: options?.tone ?? 'default',
        actionLabel: options?.actionLabel,
        onAction: options?.onAction,
      });
      const duration = options?.durationMs ?? (options?.actionLabel ? 5000 : 3200);
      timerRef.current = window.setTimeout(() => {
        setToast(null);
        timerRef.current = null;
      }, duration);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const toneClass =
    toast?.tone === 'error'
      ? 'border-slate-900 bg-rose-600 text-white'
      : toast?.tone === 'success'
        ? 'border-slate-900 bg-emerald-600 text-white'
        : 'border-slate-900 bg-slate-900 text-white';

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed inset-x-4 bottom-20 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-sm font-medium sm:bottom-6 ${toneClass}`}
        >
          <span>{toast.message}</span>
          <div className="flex shrink-0 items-center gap-2">
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  dismiss();
                }}
                className="min-h-8 rounded-lg bg-white/20 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/30"
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss notification"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white"
            >
              <UiIcon name="close" className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
