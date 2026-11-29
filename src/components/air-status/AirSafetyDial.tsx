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
  usAqi?: number;
  europeanAqi?: number;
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

const DIAL_RADIUS = 94;
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;
const ARC_FRACTION = 0.75; // 270 degrees
const ARC_LENGTH = DIAL_CIRCUMFERENCE * ARC_FRACTION;

function RadialAqiGauge({
  aqi,
  activeLength,
  accentColor,
  badgeVariant,
  iconKind,
  label,
  grapLabel,
}: {
  aqi: number;
  activeLength: number;
  accentColor: string;
  badgeVariant: ReturnType<typeof Object> & React.ComponentProps<typeof Badge>['variant'];
  iconKind: React.ComponentProps<typeof CategoryIcon>['kind'];
  label: string;
  grapLabel?: string;
}): React.ReactElement {
  return (
    <div className="relative flex h-[220px] w-[220px] shrink-0 items-center justify-center">
      <svg viewBox="0 0 220 220" className="h-full w-full" aria-hidden="true">
        <circle
          cx="110"
          cy="110"
          r={DIAL_RADIUS}
          fill="none"
          stroke="var(--surface-mint)"
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={`${ARC_LENGTH} ${DIAL_CIRCUMFERENCE}`}
          transform="rotate(135 110 110)"
        />
        <circle
          cx="110"
          cy="110"
          r={DIAL_RADIUS}
          fill="none"
          stroke={accentColor}
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={`${activeLength} ${DIAL_CIRCUMFERENCE}`}
          transform="rotate(135 110 110)"
          style={{
            transition:
              'stroke-dasharray var(--duration-dial) var(--ease-calm), stroke var(--duration-base) var(--ease-calm)',
          }}
        />
        <text
          x="40"
          y="196"
          fill="var(--text-muted)"
          fontSize="11"
          className="tabular-nums font-medium"
        >
          0
        </text>
        <text
          x="166"
          y="196"
          fill="var(--text-muted)"
          fontSize="11"
          className="tabular-nums font-medium"
        >
          500+
        </text>
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          CPCB AQI
        </span>
        <span className="mt-0.5 font-heading tabular-nums text-5xl font-extrabold leading-none tracking-tight text-text-heading">
          {aqi}
        </span>
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
          <Badge variant={badgeVariant} icon={<CategoryIcon kind={iconKind} />}>
            {label}
          </Badge>
        </div>
        {grapLabel && (
          <span className="mt-1.5 text-xs font-semibold text-text-secondary">
            {grapLabel}
          </span>
        )}
      </div>
    </div>
  );
}

function PollutantMetricCards({
  pm25,
  pm10,
  whoComparison,
  nextSafeWindowLabel,
  lang,
}: {
  pm25: number;
  pm10?: number;
  whoComparison: string;
  nextSafeWindowLabel?: string;
  lang: PreferredLanguage;
}): React.ReactElement {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="rounded-control border border-border-subtle bg-surface-elevated p-3.5">
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span className="font-semibold text-text-secondary">
            {t('dial.pm25', lang)}
          </span>
          <span>{t('dial.whoRef', lang)}</span>
        </div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-heading tabular-nums text-2xl font-bold text-text-heading">
            {pm25}
          </span>
          <span className="text-xs font-medium text-text-secondary">µg/m³</span>
        </div>
        <p
          className={cn(
            'mt-1 text-xs font-semibold',
            pm25 > 15 ? 'text-amber' : 'text-success',
          )}
        >
          {whoComparison}
        </p>
      </div>
      <div className="rounded-control border border-border-subtle bg-surface-sky p-3.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-info">
          <Wind className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
          <span>{t('dial.nextWindow', lang)}</span>
        </div>
        <p className="mt-1.5 text-sm font-semibold text-text-heading">
          {nextSafeWindowLabel ?? t('dial.noWindow', lang)}
        </p>
        {pm10 !== undefined && (
          <p className="mt-1 tabular-nums text-xs text-text-secondary">
            PM10: {pm10} µg/m³
          </p>
        )}
      </div>
    </div>
  );
}

export function AirSafetyDial({
  aqi,
  category,
  pm25,
  pm10,
  usAqi,
  europeanAqi,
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
  const activeLength = ARC_LENGTH * (Math.max(0, Math.min(aqi, 500)) / 500);
  const whoComparison =
    pm25 > 15
      ? `${Math.max(0.1, pm25 / 15).toFixed(1)}× WHO 24h limit`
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
        'rounded-panel border border-border-subtle bg-surface-primary p-5 shadow-card sm:p-6',
        className,
      )}
    >
      <div role="status" aria-live="polite" className="sr-only">
        {srDescription}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-surface-mint px-3 py-1 text-sm font-semibold text-text-heading">
          <MapPin className="h-4 w-4 text-teal" aria-hidden="true" />
          <span>{locationLabel}</span>
        </div>
        {lastUpdatedLabel && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
            <Clock className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
            <span>
              {t('dial.updated', lang)}: {lastUpdatedLabel}
            </span>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col items-center gap-6 md:flex-row md:items-center md:justify-between">
        <RadialAqiGauge
          aqi={aqi}
          activeLength={activeLength}
          accentColor={meta.accentColor}
          badgeVariant={meta.badgeVariant}
          iconKind={meta.iconKind}
          label={label}
          grapLabel={grapStage ? GRAP_STAGE_LABELS[grapStage][lang] : undefined}
        />
        <div className="flex flex-1 flex-col gap-4">
          <p className="text-base font-medium leading-relaxed text-text-primary">
            {summary}
          </p>
          <PollutantMetricCards
            pm25={pm25}
            pm10={pm10}
            whoComparison={whoComparison}
            nextSafeWindowLabel={nextSafeWindowLabel}
            lang={lang}
          />
          {(usAqi !== undefined || europeanAqi !== undefined) && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
              <span className="font-medium text-text-muted">
                {lang === 'hi' ? 'अन्य संदर्भ:' : 'Reference indices:'}
              </span>
              {usAqi !== undefined && (
                <span className="rounded-full border border-border-subtle bg-surface-elevated px-2.5 py-0.5 tabular-nums font-medium">
                  US EPA AQI: {Math.round(usAqi)}
                </span>
              )}
              {europeanAqi !== undefined && (
                <span className="rounded-full border border-border-subtle bg-surface-elevated px-2.5 py-0.5 tabular-nums font-medium">
                  European AQI: {Math.round(europeanAqi)}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
