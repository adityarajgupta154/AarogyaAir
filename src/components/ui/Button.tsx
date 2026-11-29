import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'amber' | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-teal text-teal-ink font-semibold shadow-sm hover:bg-teal-solid active:bg-[#0E3E3A]',
  secondary:
    'bg-surface-mint text-text-heading border border-border-default font-semibold hover:bg-mint-fresh hover:border-border-strong',
  outline:
    'bg-surface-primary text-text-primary border border-border-default font-medium hover:bg-surface-elevated hover:border-border-strong',
  ghost:
    'bg-transparent text-text-secondary hover:bg-surface-mint hover:text-text-heading',
  amber:
    'bg-amber-fill text-amber-ink font-semibold shadow-sm hover:bg-[#DFAB47] active:bg-[#CE9733]',
  danger:
    'bg-severe-surface text-severe border border-severe/35 font-semibold hover:bg-[#F6D7D7]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-3.5 text-sm',
  md: 'min-h-[44px] px-4 py-2 text-sm',
  lg: 'min-h-[48px] px-6 py-2.5 text-base',
  icon: 'h-[44px] w-[44px] p-0',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      type = 'button',
      children,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-disabled={isDisabled || undefined}
        aria-busy={isLoading || undefined}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-control transition-colors duration-fast ease-calm',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base',
          'disabled:pointer-events-none disabled:opacity-50',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
