import * as React from 'react';
import {
  Bike,
  Car,
  HeartPulse,
  Home,
  SunMedium,
} from 'lucide-react';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type {
  PreferredLanguage,
  Recommendation,
  RecommendationCategory,
} from '@/types';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { ImpactExplanation } from './ImpactExplanation';

export interface RecommendationCardProps {
  recommendation: Recommendation;
  isActiveNow?: boolean;
  lang?: PreferredLanguage;
  className?: string;
}

const CATEGORY_META: Record<
  RecommendationCategory,
  {
    labelEn: string;
    labelHi: string;
    variant: BadgeVariant;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  outdoor_activity: {
    labelEn: 'Outdoor Timing',
    labelHi: 'बाहरी समय',
    variant: 'warning',
    Icon: SunMedium,
  },
  commute: {
    labelEn: 'Commute',
    labelHi: 'यात्रा',
    variant: 'info',
    Icon: Car,
  },
  indoor_air: {
    labelEn: 'Indoor Air',
    labelHi: 'इनडोर हवा',
    variant: 'safe',
    Icon: Home,
  },
  health_precaution: {
    labelEn: 'Precaution',
    labelHi: 'सावधानी',
    variant: 'severe',
    Icon: HeartPulse,
  },
  low_emission: {
    labelEn: 'Low Emission',
    labelHi: 'कम उत्सर्जन',
    variant: 'safe',
    Icon: Bike,
  },
};

export function RecommendationCard({
  recommendation,
  isActiveNow = false,
  lang = 'en',
  className,
}: RecommendationCardProps): React.ReactElement {
  const cat = CATEGORY_META[recommendation.category];
  const CategoryIcon = cat.Icon;
  const confidenceKey = `confidence.${recommendation.confidence}` as const;

  return (
    <article
      aria-label={`${recommendation.timeWindow}: ${recommendation.title}`}
      className={cn(
        'rounded-card border bg-surface-secondary p-4 sm:p-5 transition-colors duration-fast ease-calm',
        isActiveNow
          ? 'border-teal/60 bg-surface-elevated'
          : 'border-border-subtle hover:border-border-default',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={cat.variant}
            icon={<CategoryIcon className="h-3.5 w-3.5" />}
          >
            {lang === 'hi' ? cat.labelHi : cat.labelEn}
          </Badge>
          {isActiveNow && (
            <Badge variant="safe">
              {lang === 'hi' ? 'अभी सक्रिय' : 'Active now'}
            </Badge>
          )}
        </div>

        <span className="tabular-nums text-xs font-medium text-text-muted">
          {t(confidenceKey, lang)}
        </span>
      </div>

      <h3 className="mt-3 text-base font-bold leading-snug text-text-primary">
        {recommendation.title}
      </h3>

      <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
        {recommendation.action}
      </p>

      <ImpactExplanation
        id={recommendation.id}
        reason={recommendation.reason}
        impact={recommendation.impact}
        dataTrigger={recommendation.dataTrigger}
        limitations={recommendation.limitations}
        confidence={recommendation.confidence}
        evidenceLinks={recommendation.evidenceLinks}
        lang={lang}
      />
    </article>
  );
}
