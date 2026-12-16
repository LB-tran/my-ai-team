import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Alert } from '@/components/ui';
import { ToastContext, type ToastApi, type ToastTone } from '@/hooks/useToast';

type ToastItem = { id: number; tone: ToastTone; message: string; title?: string; durationMs: number };

const MAX_TOASTS = 5;

function ToastView({ item, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(item.id), item.durationMs);
    return () => window.clearTimeout(timer);
  }, [item.id, item.durationMs, onDismiss]);

  return (
    <Alert tone={item.tone} title={item.title} onClose={() => onDismiss(item.id)} className="pointer-events-auto bg-white shadow-overlay">
      {item.message}
    </Alert>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setItems((prev) => prev.filter((item) => item.id !== id)), []);

  const show = useCallback<ToastApi['show']>((tone, message, options) => {
    const id = nextId.current++;
    const durationMs = options?.durationMs ?? (tone === 'danger' ? 8000 : 5000);
    setItems((prev) => [...prev.slice(-(MAX_TOASTS - 1)), { id, tone, message, title: options?.title, durationMs }]);
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      dismiss,
      success: (message, title) => show('success', message, { title }),
      error: (message, title) => show('danger', message, { title }),
      info: (message, title) => show('info', message, { title }),
      warning: (message, title) => show('warning', message, { title }),
    }),
    [show, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-label="Thông báo"
        className="pointer-events-none fixed inset-x-4 top-4 z-[70] flex flex-col gap-2 sm:inset-x-auto sm:right-4 sm:w-96"
      >
        {items.map((item) => (
          <ToastView key={item.id} item={item} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
