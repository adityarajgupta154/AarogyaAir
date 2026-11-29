import * as React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  DoorClosed,
  ShieldAlert,
  Wind,
} from 'lucide-react';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type {
  IndoorAirAdvice,
  PreferredLanguage,
  PurifierStatus,
} from '@/types';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';

export interface CleanRoomGuideProps {
  advice: IndoorAirAdvice;
  roomDimensionsLabel?: string;
  lang?: PreferredLanguage;
  className?: string;
}

const STATUS_META: Record<
  PurifierStatus,
  {
    labelEn: string;
    labelHi: string;
    variant: BadgeVariant;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  underpowered: {
    labelEn: 'Underpowered',
    labelHi: 'क्षमता कम है',
    variant: 'warning',
    Icon: AlertTriangle,
  },
  adequate: {
    labelEn: 'Adequate',
    labelHi: 'पर्याप्त',
    variant: 'safe',
    Icon: CheckCircle2,
  },
  well_sized: {
    labelEn: 'Well sized',
    labelHi: 'उत्तम आकार',
    variant: 'safe',
    Icon: CheckCircle2,
  },
  no_purifier: {
    labelEn: 'No purifier',
    labelHi: 'प्यूरीफ़ायर नहीं',
    variant: 'info',
    Icon: Wind,
  },
};

export function CleanRoomGuide({
  advice,
  roomDimensionsLabel,
  lang = 'en',
  className,
}: CleanRoomGuideProps): React.ReactElement {
  const statusMeta = STATUS_META[advice.purifierStatus];
  const StatusIcon = statusMeta.Icon;

  const maxBar = Math.max(advice.recommendedCADR * 1.5, advice.userCADR ?? 0, 100);
  const recPercent = Math.min(100, Math.round((advice.recommendedCADR / maxBar) * 100));
  const userPercent = advice.userCADR
    ? Math.min(100, Math.round((advice.userCADR / maxBar) * 100))
    : 0;

  return (
    <section
      aria-label={t('indoor.title', lang)}
      className={cn(
        'space-y-5 rounded-panel border border-border-subtle bg-surface-secondary p-5 sm:p-6',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-control border border-border-default bg-surface-primary text-teal"
            aria-hidden="true"
          >
            <DoorClosed className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-text-primary">
              {t('indoor.title', lang)}
            </h3>
            {roomDimensionsLabel && (
              <p className="tabular-nums text-xs text-text-muted">
                {roomDimensionsLabel}
              </p>
            )}
          </div>
        </div>

        <Badge
          variant={statusMeta.variant}
          icon={<StatusIcon className="h-3.5 w-3.5" />}
        >
          {lang === 'hi' ? statusMeta.labelHi : statusMeta.labelEn}
        </Badge>
      </div>

      {/* Room Area & EPA Two-Thirds CADR Visual */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[160px_1fr]">
        <div className="flex flex-col items-center justify-center rounded-control border border-border-subtle bg-surface-primary p-3">
          <svg
            viewBox="0 0 120 90"
            className="h-20 w-28"
            role="img"
            aria-label={`Room footprint: ${advice.roomAreaSqFt} square feet`}
          >
            <rect
              x="12"
              y="12"
              width="96"
              height="66"
              rx="4"
              fill="rgba(45, 212, 191, 0.08)"
              stroke="var(--accent-teal)"
              strokeWidth="2"
            />
            <line
              x1="44"
              y1="12"
              x2="76"
              y2="12"
              stroke="var(--surface-primary)"
              strokeWidth="4"
            />
            <circle cx="60" cy="45" r="7" fill="var(--accent-teal)" />
          </svg>
          <span className="mt-1 tabular-nums text-sm font-bold text-text-primary">
            {advice.roomAreaSqFt} sq ft
          </span>
          <span className="text-[11px] text-text-muted">
            {t('indoor.roomArea', lang)}
          </span>
        </div>

        <div className="flex flex-col justify-center gap-3 rounded-control border border-border-subtle bg-surface-primary p-4">
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-secondary">
                {t('indoor.recommendedCadr', lang)} (⅔ rule)
              </span>
              <span className="tabular-nums font-bold text-text-primary">
                {advice.recommendedCADR} CFM
              </span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated">
              <div
                className="h-full rounded-full bg-info"
                style={{ width: `${recPercent}%` }}
              />
            </div>
          </div>

          {advice.userCADR !== undefined && (
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-secondary">
                  {t('indoor.yourCadr', lang)}
                </span>
                <span
                  className={cn(
                    'tabular-nums font-bold',
                    advice.purifierStatus === 'underpowered'
                      ? 'text-amber'
                      : 'text-teal',
                  )}
                >
                  {advice.userCADR} CFM
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated">
                <div
                  className={cn(
                    'h-full rounded-full',
                    advice.purifierStatus === 'underpowered'
                      ? 'bg-amber'
                      : 'bg-teal',
                  )}
                  style={{ width: `${userPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Clean-room tips */}
      {advice.cleanRoomTips.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-text-primary">
            {lang === 'hi' ? 'क्लीन-एयर रूम सेटअप' : 'Clean-room setup'}
          </h4>
          <ul className="mt-2 space-y-1.5 text-sm text-text-secondary">
            {advice.cleanRoomTips.map((tip) => (
              <li key={tip} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-teal"
                  aria-hidden="true"
                />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Low-cost alternatives when no purifier or underpowered */}
      {advice.lowCostAlternatives.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-text-primary">
            {lang === 'hi'
              ? 'कम लागत वाले व्यावहारिक विकल्प'
              : 'Practical low-cost alternatives'}
          </h4>
          <ul className="mt-2 space-y-1.5 text-sm text-text-secondary">
            {advice.lowCostAlternatives.map((alt) => (
              <li key={alt} className="flex items-start gap-2">
                <Wind
                  className="mt-0.5 h-4 w-4 shrink-0 text-info"
                  aria-hidden="true"
                />
                <span>{alt}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Ozone & Limitation warnings */}
      <div className="space-y-2 rounded-control border border-amber/35 bg-amber-surface p-3.5 text-xs leading-relaxed text-text-primary">
        <p className="flex items-start gap-2 font-semibold">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber"
            aria-hidden="true"
          />
          <span>{t('indoor.ozoneWarning', lang)}</span>
        </p>
        <p className="flex items-start gap-2 text-text-secondary">
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-text-muted"
            aria-hidden="true"
          />
          <span>{advice.limitations[0] ?? t('indoor.limitation', lang)}</span>
        </p>
        <p className="text-[11px] text-text-muted">{advice.disclaimer}</p>
      </div>
    </section>
  );
}
