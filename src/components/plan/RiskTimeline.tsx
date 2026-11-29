import * as React from 'react';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PreferredLanguage, Recommendation } from '@/types';
import { RecommendationCard } from './RecommendationCard';

export interface RiskTimelineProps {
  recommendations: Recommendation[];
  activeRecommendationId?: string;
  lang?: PreferredLanguage;
  className?: string;
}

export function RiskTimeline({
  recommendations,
  activeRecommendationId,
  lang = 'en',
  className,
}: RiskTimelineProps): React.ReactElement {
  const itemRefs = React.useRef<Array<HTMLLIElement | null>>([]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLLIElement>,
    index: number,
  ): void => {
    if (event.key === 'ArrowDown') {
      const next = itemRefs.current[index + 1];
      if (next) {
        event.preventDefault();
        next.focus();
      }
    } else if (event.key === 'ArrowUp') {
      const prev = itemRefs.current[index - 1];
      if (prev) {
        event.preventDefault();
        prev.focus();
      }
    }
  };

  return (
    <section
      aria-label={lang === 'hi' ? 'दैनिक सुरक्षा समयरेखा' : 'Daily protection timeline'}
      className={cn('space-y-4', className)}
    >
      <ol className="relative space-y-5 before:absolute before:bottom-4 before:left-[15px] before:top-4 before:w-px before:bg-border-subtle sm:before:left-[19px]">
        {recommendations.map((rec, index) => {
          const isActive = rec.id === activeRecommendationId;
          return (
            <li
              key={rec.id}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              tabIndex={0}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="relative flex gap-3.5 pl-9 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-card sm:gap-4 sm:pl-11"
            >
              {/* Timeline marker node */}
              <span
                aria-hidden="true"
                className={cn(
                  'absolute left-2 top-5 flex h-4 w-4 items-center justify-center rounded-full border-2 sm:left-3',
                  isActive
                    ? 'border-teal bg-teal'
                    : 'border-border-strong bg-surface-primary',
                )}
              />

              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  <Clock className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
                  <span className="tabular-nums">{rec.timeWindow}</span>
                </div>

                <RecommendationCard
                  recommendation={rec}
                  isActiveNow={isActive}
                  lang={lang}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
