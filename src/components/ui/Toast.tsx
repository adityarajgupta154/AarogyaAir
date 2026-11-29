import * as React from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XOctagon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
}

interface ToastContextValue {
  notify: (toast: Omit<ToastItem, 'id'>) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<
  ToastVariant,
  { border: string; iconColor: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  info: {
    border: 'border-info/45',
    iconColor: 'text-info',
    Icon: Info,
  },
  success: {
    border: 'border-teal/45',
    iconColor: 'text-teal',
    Icon: CheckCircle2,
  },
  warning: {
    border: 'border-amber/45',
    iconColor: 'text-amber',
    Icon: AlertTriangle,
  },
  error: {
    border: 'border-severe/50',
    iconColor: 'text-severe',
    Icon: XOctagon,
  },
};

export function ToastProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const notify = React.useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
  }, []);

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      <ToastPrimitive.Provider swipeDirection="right" duration={5500}>
        {children}
        {toasts.map((item) => {
          const variant = item.variant ?? 'info';
          const { border, iconColor, Icon } = VARIANT_STYLES[variant];
          return (
            <ToastPrimitive.Root
              key={item.id}
              duration={item.durationMs ?? 5500}
              onOpenChange={(open) => {
                if (!open) removeToast(item.id);
              }}
              className={cn(
                'flex items-start gap-3 rounded-card border bg-surface-elevated p-4 text-text-primary shadow-elevated',
                border,
              )}
            >
              <Icon
                className={cn('mt-0.5 h-5 w-5 shrink-0', iconColor)}
                aria-hidden="true"
              />
              <div className="flex-1 space-y-1">
                <ToastPrimitive.Title className="text-sm font-bold text-text-primary">
                  {item.title}
                </ToastPrimitive.Title>
                {item.description && (
                  <ToastPrimitive.Description className="text-xs leading-relaxed text-text-secondary">
                    {item.description}
                  </ToastPrimitive.Description>
                )}
              </div>
              <ToastPrimitive.Close
                aria-label="Dismiss notification"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control text-text-secondary hover:bg-surface-interactive hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </ToastPrimitive.Close>
            </ToastPrimitive.Root>
          );
        })}

        <ToastPrimitive.Viewport
          aria-label="Notifications"
          className="fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 outline-none"
        />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
