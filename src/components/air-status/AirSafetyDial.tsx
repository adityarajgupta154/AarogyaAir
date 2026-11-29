import * as React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  ShieldAlert,
  Wind,
} from 'lucide-react';
import { AQI_CATEGORY_META, GRAP_STAGE_LABELS } from '@/lib/aqiMeta';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { AqiCategory, GrapStage, PreferredLanguage } from '@/types';
import { Badge } from '@/components/ui/Badge';

export interface AirSafetyDialProps {
  aqi: number;
  category: AqiCategory;
  pm25: number;
  pm10?: number;
  locationLabel: string;
  grapStage?: GrapStage;
  nextSafeWindowLabel?: string;
  lastUpdatedLabel?: string;
  lang?: PreferredLanguage;
  className?: string;
}

function CategoryIcon({
  kind,
}: {
  kind: 'check' | 'info' | 'alert' | 'octagon';
}): React.ReactElement {
  switch (kind) {
    case 'check':
      return <CheckCircle2 className="h-3.5 w-3.5" />;
    case 'info':
      return <Info className="h-3.5 w-3.5" />;
    case 'alert':
      return <AlertTriangle className="h-3.5 w-3.5" />;
    case 'octagon':
      return <ShieldAlert className="h-3.5 w-3.5" />;
  }
}

/**
 * Computes SVG stroke-dasharray / offset along a 270-degree open arc.
 * Radius = 94 inside a 220x220 viewBox.
 */
const DIAL_RADIUS = 94;
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;
const ARC_FRACTION = 0.75; // 270 degrees
const ARC_LENGTH = DIAL_CIRCUMFERENCE * ARC_FRACTION;

export function AirSafetyDial({
  aqi,
  category,
  pm25,
  pm10,
  locationLabel,
  grapStage,
  nextSafeWindowLabel,
  lastUpdatedLabel,
  lang = 'en',
  className,
}: AirSafetyDialProps): React.ReactElement {
  const meta = AQI_CATEGORY_META[category];
  const label = lang === 'hi' ? meta.labelHi : meta.labelEn;
  const summary = lang === 'hi' ? meta.summaryHi : meta.summaryEn;
  const clampedAqi = Math.max(0, Math.min(aqi, 500));
  const fillRatio = clampedAqi / 500;
  const activeLength = ARC_LENGTH * fillRatio;

  const whoRatio = Math.max(0.1, pm25 / 15);
  const whoComparison =
    pm25 > 15
      ? `${whoRatio.toFixed(1)}× WHO 24h limit`
      : 'Within WHO 24h limit';

  const srDescription = [
    `${locationLabel}.`,
    `CPCB Air Quality Index ${aqi}, category ${meta.labelEn} (${meta.rangeLabel}).`,
    grapStage ? `${GRAP_STAGE_LABELS[grapStage].en}.` : '',
    `PM2.5 is ${pm25} micrograms per cubic metre (${whoComparison}).`,
    nextSafeWindowLabel
      ? `Next cleaner window: ${nextSafeWindowLabel}.`
      : t('dial.noWindow', lang),
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      aria-label={t('dial.ariaLabel', lang)}
      className={cn(
        'rounded-panel border border-border-subtle bg-surface-primary p-5 sm:p-6',
        className,
      )}
    >
      {/* Screen-reader live status summary */}
      <div role="status" aria-live="polite" className="sr-only">
        {srDescription}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
        <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
          <MapPin className="h-4 w-4 text-teal" aria-hidden="true" />
          <span>{locationLabel}</span>
        </div>

        {lastUpdatedLabel && (
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t('dial.updated', lang)}: {lastUpdatedLabel}
            </span>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-col items-center gap-6 md:flex-row md:items-center md:justify-between">
        {/* Radial SVG Dial */}
        <div className="relative flex h-[220px] w-[220px] shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 220 220"
            className="h-full w-full"
            aria-hidden="true"
          >
            {/* Background track (270 deg rotated so gap sits cleanly at bottom) */}
            <circle
              cx="110"
              cy="110"
              r={DIAL_RADIUS}
              fill="none"
              stroke="var(--surface-elevated)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={`${ARC_LENGTH} ${DIAL_CIRCUMFERENCE}`}
              transform="rotate(135 110 110)"
            />

            {/* Active severity arc */}
            <circle
              cx="110"
              cy="110"
              r={DIAL_RADIUS}
              fill="none"
              stroke={meta.accentColor}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={`${activeLength} ${DIAL_CIRCUMFERENCE}`}
              transform="rotate(135 110 110)"
              style={{
                transition: 'stroke-dasharray var(--duration-dial) var(--ease-calm), stroke var(--duration-base) var(--ease-calm)',
              }}
            />

            {/* Reference scale labels along base */}
            <text
              x="40"
              y="196"
              fill="var(--text-muted)"
              fontSize="11"
              className="tabular-nums"
            >
              0
            </text>
            <text
              x="166"
              y="196"
              fill="var(--text-muted)"
              fontSize="11"
              className="tabular-nums"
            >
              500+
            </text>
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
            <span className="text-xs font-medium uppercase tracking-wider text-text-muted">
              CPCB AQI
            </span>
            <span className="mt-0.5 tabular-nums text-5xl font-bold leading-none tracking-tight text-text-primary">
              {aqi}
            </span>
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
              <Badge
                variant={meta.badgeVariant}
                icon={<CategoryIcon kind={meta.iconKind} />}
              >
                {label}
              </Badge>
            </div>
            {grapStage && (
              <span className="mt-1.5 text-xs font-medium text-text-secondary">
                {GRAP_STAGE_LABELS[grapStage][lang]}
              </span>
            )}
          </div>
        </div>

        {/* Structured Readouts & Actionable Guidance */}
        <div className="flex flex-1 flex-col gap-4">
          <p className="text-base font-medium leading-relaxed text-text-primary">
            {summary}
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-control border border-border-subtle bg-surface-secondary p-3.5">
              <div className="flex items-center justify-between text-xs text-text-muted">
                <span>{t('dial.pm25', lang)}</span>
                <span>{t('dial.whoRef', lang)}</span>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="tabular-nums text-2xl font-bold text-text-primary">
                  {pm25}
                </span>
                <span className="text-xs text-text-secondary">µg/m³</span>
              </div>
              <p className="mt-1 text-xs font-medium text-amber">
                {whoComparison}
              </p>
            </div>

            <div className="rounded-control border border-border-subtle bg-surface-secondary p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <Wind className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                <span>{t('dial.nextWindow', lang)}</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-text-primary">
                {nextSafeWindowLabel ?? t('dial.noWindow', lang)}
              </p>
              {pm10 !== undefined && (
                <p className="mt-1 tabular-nums text-xs text-text-muted">
                  PM10: {pm10} µg/m³
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
