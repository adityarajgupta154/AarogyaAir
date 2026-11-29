import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '@/lib/utils';

export interface ToggleProps {
  id?: string;
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function Toggle({
  id,
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
  className,
}: ToggleProps): React.ReactElement {
  const generatedId = React.useId();
  const switchId = id ?? generatedId;
  const descId = description ? `${switchId}-desc` : undefined;

  return (
    <div className={cn('flex items-start justify-between gap-4 py-1', className)}>
      <div className="flex flex-col gap-0.5">
        <label
          htmlFor={switchId}
          className="cursor-pointer text-sm font-medium text-text-primary"
        >
          {label}
        </label>
        {description && (
          <p id={descId} className="text-xs leading-relaxed text-text-secondary">
            {description}
          </p>
        )}
      </div>

      <SwitchPrimitive.Root
        id={switchId}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-describedby={descId}
        className={cn(
          'peer relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-fast ease-calm',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base',
          'disabled:cursor-not-allowed disabled:opacity-50',
          checked ? 'border-teal bg-teal' : 'border-border-default bg-surface-elevated',
        )}
      >
        <SwitchPrimitive.Thumb
          className={cn(
            'pointer-events-none block h-5 w-5 rounded-full shadow-sm transition-transform duration-fast ease-calm',
            checked
              ? 'translate-x-[22px] bg-surface-primary'
              : 'translate-x-1 bg-text-secondary',
          )}
        />
      </SwitchPrimitive.Root>
    </div>
  );
}
