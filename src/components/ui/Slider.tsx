import * as React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import { cn } from '@/lib/utils';

export interface SliderProps {
  id?: string;
  label: string;
  value: number[];
  onValueChange: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  className?: string;
}

export function Slider({
  id,
  label,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  disabled = false,
  className,
}: SliderProps): React.ReactElement {
  const generatedId = React.useId();
  const labelId = id ? `${id}-label` : `${generatedId}-label`;
  const currentValue = value[0] ?? min;

  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      <div className="flex items-center justify-between gap-2">
        <span id={labelId} className="text-sm font-medium text-text-primary">
          {label}
        </span>
        <span className="tabular-nums text-sm font-semibold text-teal">
          {currentValue}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>

      <SliderPrimitive.Root
        id={id}
        value={value}
        onValueChange={onValueChange}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-labelledby={labelId}
        className="relative flex min-h-[44px] w-full touch-none select-none items-center"
      >
        <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-mint-fresh border border-border-subtle">
          <SliderPrimitive.Range className="absolute h-full bg-teal" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          aria-label={label}
          aria-valuetext={`${currentValue}${unit ? ` ${unit}` : ''}`}
          className={cn(
            'block h-5 w-5 rounded-full border-2 border-teal bg-surface-primary shadow-sm transition-transform duration-fast ease-calm',
            'hover:scale-110',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base',
            'disabled:pointer-events-none disabled:opacity-50',
          )}
        />
      </SliderPrimitive.Root>

      <div className="flex justify-between text-xs tabular-nums text-text-muted">
        <span>
          {min}
          {unit ? ` ${unit}` : ''}
        </span>
        <span>
          {max}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>
    </div>
  );
}
