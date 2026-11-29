import * as React from 'react';
import { ShieldAlert, Users } from 'lucide-react';
import { AQI_CATEGORY_META } from '@/lib/aqiMeta';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { AdvisoryAudience, CommunityAdvisory, PreferredLanguage } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { ShareActions } from './ShareActions';

export interface AdvisoryPreviewProps {
  advisory: CommunityAdvisory;
  onCopy?: (text: string) => void;
  onDownload?: (advisory: CommunityAdvisory) => void;
  lang?: PreferredLanguage;
  className?: string;
}

const AUDIENCE_LABELS: Record<AdvisoryAudience, { en: string; hi: string }> = {
  families: { en: 'Families', hi: 'परिवार' },
  elderly: { en: 'Elderly residents', hi: 'वरिष्ठ नागरिक' },
  schools: { en: 'Schools', hi: 'विद्यालय' },
  outdoor_workers: { en: 'Outdoor workers', hi: 'बाहरी कर्मी' },
};

export function AdvisoryPreview({
  advisory,
  onCopy,
  onDownload,
  lang = 'en',
  className,
}: AdvisoryPreviewProps): React.ReactElement {
  const aqiMeta = AQI_CATEGORY_META[advisory.aqiCategory];
  const smsSegments = Math.max(1, Math.ceil(advisory.characterCount / 160));

  return (
    <section
      aria-label={`Community advisory preview for ${advisory.communityName}`}
      className={cn(
        'space-y-4 rounded-panel border border-border-subtle bg-surface-primary p-5 shadow-card sm:p-6',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-text-heading">
            {advisory.communityName}
          </h3>
          <p className="text-xs text-text-muted">{advisory.locationLabel}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info" icon={<Users className="h-3 w-3" />}>
            {AUDIENCE_LABELS[advisory.audience][lang]}
          </Badge>
          <Badge variant={aqiMeta.badgeVariant}>
            AQI {advisory.currentAqi} ·{' '}
            {lang === 'hi' ? aqiMeta.labelHi : aqiMeta.labelEn}
          </Badge>
        </div>
      </div>

      <div className="rounded-control border border-border-subtle bg-surface-mint/40 p-4">
        <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-text-primary">
          {advisory.advisoryText}
        </pre>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-text-muted">
        <span className="tabular-nums">
          {advisory.characterCount} {t('community.chars', lang)} · ~{smsSegments} SMS
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldAlert className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
          <span>{advisory.medicalDisclaimer}</span>
        </span>
      </div>

      <ShareActions
        communityName={advisory.communityName}
        advisoryText={advisory.advisoryText}
        onCopy={onCopy}
        onDownload={onDownload ? () => onDownload(advisory) : undefined}
        lang={lang}
      />
    </section>
  );
}
