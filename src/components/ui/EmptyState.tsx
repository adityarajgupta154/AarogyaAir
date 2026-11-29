import * as React from 'react';
import { Wind } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps): React.ReactElement {
  return (
    <section
      aria-label={title}
      className={cn(
        'flex flex-col items-center justify-center rounded-panel border border-dashed border-border-default bg-surface-primary px-6 py-12 text-center shadow-card',
        className,
      )}
    >
      <div
        className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-sage/60 bg-surface-mint text-teal"
        aria-hidden="true"
      >
        {icon ?? <Wind className="h-6 w-6" />}
      </div>
      <h3 className="text-base font-bold text-text-primary">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-text-secondary">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" size="md" onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </section>
  );
}
