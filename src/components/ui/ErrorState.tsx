import * as React from 'react';
import { AlertTriangle, Clock, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message: string;
  recoveryLabel?: string;
  onRetry?: () => void;
  cachedNotice?: string;
  className?: string;
}

export function ErrorState({
  title = 'Unable to load latest data',
  message,
  recoveryLabel = 'Try again',
  onRetry,
  cachedNotice,
  className,
}: ErrorStateProps): React.ReactElement {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col gap-4 rounded-card border border-severe/40 bg-severe-surface p-5 text-text-primary',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-surface-primary text-severe"
          aria-hidden="true"
        >
          <AlertTriangle className="h-5 w-5" />
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="text-base font-bold text-text-primary">{title}</h3>
          <p className="text-sm leading-relaxed text-text-secondary">{message}</p>
        </div>
      </div>

      {cachedNotice && (
        <div className="flex items-center gap-2 rounded-control border border-border-subtle bg-surface-primary px-3 py-2 text-xs text-text-secondary">
          <Clock className="h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
          <span>{cachedNotice}</span>
        </div>
      )}

      {onRetry && (
        <div>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {recoveryLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
