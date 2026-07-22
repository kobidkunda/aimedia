'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { cx } from '../utils/cx';

export type ToastTone = 'info' | 'success' | 'error' | 'warn';

interface ToastItem {
  id: string;
  tone: ToastTone;
  message: string;
  action?: { label: string; onClick: () => void };
}

interface ToastContextValue {
  notify: (tone: ToastTone, message: string, action?: ToastItem['action']) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const notify = useCallback((tone: ToastTone, message: string, action?: ToastItem['action']) => {
    const id = Math.random().toString(36).slice(2);
    setItems((prev) => [...prev, { id, tone, message, ...(action ? { action } : {}) }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="ui-toast-stack" role="region" aria-label="Notifications" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={cx('ui-toast', `ui-toast--${t.tone}`)}>
            <span className="ui-toast__msg">{t.message}</span>
            {t.action ? (
              <button type="button" className="ui-toast__action" onClick={t.action.onClick}>
                {t.action.label}
              </button>
            ) : null}
            <button
              type="button"
              className="ui-toast__close"
              aria-label="Dismiss"
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== t.id))}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { notify: () => undefined };
  }
  return ctx;
}
