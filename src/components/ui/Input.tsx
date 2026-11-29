import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
  hideLabel?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      label,
      helperText,
      error,
      hideLabel = false,
      className,
      required,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const helperId = helperText ? `${inputId}-helper` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;
    const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={inputId}
          className={cn(
            'text-sm font-medium text-text-primary',
            hideLabel && 'sr-only',
          )}
        >
          {label}
          {required && (
            <span className="ml-1 text-amber" aria-hidden="true">
              *
            </span>
          )}
        </label>

        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'min-h-[44px] w-full rounded-control border bg-surface-primary px-3.5 py-2 text-base text-text-primary placeholder:text-text-muted',
            'transition-colors duration-fast ease-calm',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error
              ? 'border-severe focus-visible:ring-severe'
              : 'border-border-default hover:border-border-strong',
            className,
          )}
          {...props}
        />

        {helperText && !error && (
          <p id={helperId} className="text-xs text-text-muted">
            {helperText}
          </p>
        )}

        {error && (
          <p id={errorId} role="alert" className="text-xs font-medium text-severe">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
