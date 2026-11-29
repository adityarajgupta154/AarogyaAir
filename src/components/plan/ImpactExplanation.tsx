import * as React from 'react';
import { ChevronDown, ExternalLink, Info, ShieldAlert } from 'lucide-react';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ConfidenceLevel, PreferredLanguage } from '@/types';

export interface ImpactExplanationProps {
  id: string;
  reason: string;
  impact: string;
  dataTrigger?: string;
  limitations?: string;
  confidence: ConfidenceLevel;
  evidenceLinks: string[];
  disclaimer?: string;
  lang?: PreferredLanguage;
  defaultOpen?: boolean;
  className?: string;
}

export function ImpactExplanation({
  id,
  reason,
  impact,
  dataTrigger,
  limitations,
  confidence,
  evidenceLinks,
  disclaimer,
  lang = 'en',
  defaultOpen = false,
  className,
}: ImpactExplanationProps): React.ReactElement {
  const [open, setOpen] = React.useState(defaultOpen);
  const panelId = `impact-panel-${id}`;
  const confidenceKey = `confidence.${confidence}` as const;

  return (
    <div
      className={cn(
        'mt-3 border-t border-border-subtle pt-2.5',
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'inline-flex min-h-[40px] w-full items-center justify-between gap-2 rounded-control px-2.5 py-1.5 text-left text-xs font-semibold text-teal transition-colors duration-fast ease-calm',
          'hover:bg-surface-elevated',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal',
        )}
      >
        <span className="inline-flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{open ? t('plan.hideWhy', lang) : t('plan.whyTrigger', lang)}</span>
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 transition-transform duration-base ease-calm',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      <div
        id={panelId}
        role="region"
        aria-label={t('plan.whyTrigger', lang)}
        hidden={!open}
        className="mt-2.5 space-y-3 rounded-control border border-border-subtle bg-surface-primary p-3.5 text-xs leading-relaxed text-text-secondary"
      >
        {dataTrigger && (
          <div>
            <span className="font-semibold text-text-primary">
              {t('plan.dataTrigger', lang)}:{' '}
            </span>
            <span className="tabular-nums text-amber">{dataTrigger}</span>
          </div>
        )}

        <div>
          <p className="font-semibold text-text-primary">
            {t('plan.rationale', lang)}
          </p>
          <p className="mt-0.5">{reason}</p>
        </div>

        <div>
          <p className="font-semibold text-text-primary">
            {t('plan.impact', lang)}
          </p>
          <p className="mt-0.5 text-teal">{impact}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5">
          <span className="font-medium text-text-primary">
            {t(confidenceKey, lang)}
          </span>
          {evidenceLinks.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {evidenceLinks.map((url, idx) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-info hover:underline"
                >
                  <span>
                    {t('plan.sources', lang)} {evidenceLinks.length > 1 ? idx + 1 : ''}
                  </span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>

        {limitations && (
          <div className="rounded-lg bg-surface-secondary p-2.5 text-text-muted">
            <span className="font-semibold text-text-secondary">
              {t('plan.limitations', lang)}:{' '}
            </span>
            {limitations}
          </div>
        )}

        <p className="flex items-start gap-1.5 text-[11px] text-text-muted">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" aria-hidden="true" />
          <span>{disclaimer ?? t('plan.disclaimer', lang)}</span>
        </p>
      </div>
    </div>
  );
}
