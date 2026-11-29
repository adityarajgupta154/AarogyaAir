import * as React from 'react';
import { cn } from '@/lib/utils';

export interface LoadingSkeletonProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'card' | 'dial' | 'timeline';
  label?: string;
}

function SkeletonBlock({ className }: { className?: string }): React.ReactElement {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'skeleton-pulse rounded-control bg-surface-elevated',
        className,
      )}
    />
  );
}

export function LoadingSkeleton({
  variant = 'card',
  label = 'Loading content',
  className,
  ...props
}: LoadingSkeletonProps): React.ReactElement {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={cn('w-full', className)}
      {...props}
    >
      <span className="sr-only">{label}</span>

      {variant === 'text' && (
        <div className="space-y-2.5">
          <SkeletonBlock className="h-4 w-3/4" />
          <SkeletonBlock className="h-4 w-1/2" />
        </div>
      )}

      {variant === 'card' && (
        <div className="space-y-3 rounded-card border border-border-subtle bg-surface-secondary p-5">
          <div className="flex items-center justify-between gap-4">
            <SkeletonBlock className="h-5 w-40" />
            <SkeletonBlock className="h-6 w-20 rounded-full" />
          </div>
          <SkeletonBlock className="h-4 w-full" />
          <SkeletonBlock className="h-4 w-5/6" />
        </div>
      )}

      {variant === 'dial' && (
        <div className="flex flex-col items-center gap-4 rounded-panel border border-border-subtle bg-surface-secondary p-6">
          <SkeletonBlock className="h-44 w-44 rounded-full" />
          <SkeletonBlock className="h-6 w-36" />
          <SkeletonBlock className="h-4 w-56" />
        </div>
      )}

      {variant === 'timeline' && (
        <div className="space-y-4">
          {[0, 1, 2].map((item) => (
            <div key={item} className="flex gap-4">
              <SkeletonBlock className="h-10 w-16 shrink-0" />
              <div className="flex-1 space-y-2 rounded-card border border-border-subtle bg-surface-secondary p-4">
                <SkeletonBlock className="h-4 w-44" />
                <SkeletonBlock className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
