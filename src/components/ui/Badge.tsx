import * as React from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant =
  | 'neutral'
  | 'safe'
  | 'info'
  | 'warning'
  | 'severe';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    'bg-surface-elevated text-text-secondary border-border-default',
  safe: 'bg-teal-surface text-teal border-teal/35',
  info: 'bg-info-surface text-info border-info/35',
  warning: 'bg-amber-surface text-amber border-amber/40',
  severe: 'bg-severe-surface text-severe border-severe/45',
};

export function Badge({
  className,
  variant = 'neutral',
  icon,
  children,
  ...props
}: BadgeProps): React.ReactElement {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-tight',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {icon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}
