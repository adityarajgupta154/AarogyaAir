import * as React from 'react';
import { Clock, DoorClosed, Wind } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AqiCategory, PreferredLanguage, TimeWindow } from '@/types';
import { Badge } from '@/components/ui/Badge';

export interface VentilationAdvisorProps {
  currentAqi: number;
  aqiCategory: AqiCategory;
  ventilationWindow?: TimeWindow;
  lang?: PreferredLanguage;
  className?: string;
}

function formatTimeRange(win: TimeWindow): string {
  const fmt = (iso: string): string => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? iso
      : d.toLocaleTimeString('en-IN', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
  };
  return `${fmt(win.start)} – ${fmt(win.end)}`;
}

export function VentilationAdvisor({
  currentAqi,
  aqiCategory,
  ventilationWindow,
  lang = 'en',
  className,
}: VentilationAdvisorProps): React.ReactElement {
  const keepClosed = currentAqi >= 101;

  return (
    <section
      aria-label={lang === 'hi' ? 'वेंटिलेशन सलाहकार' : 'Ventilation advisor'}
      className={cn(
        'space-y-3 rounded-card border border-border-subtle bg-surface-primary p-5 shadow-card',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {keepClosed ? (
            <DoorClosed className="h-5 w-5 text-amber" aria-hidden="true" />
          ) : (
            <Wind className="h-5 w-5 text-teal" aria-hidden="true" />
          )}
          <h3 className="text-base font-bold text-text-primary">
            {keepClosed
              ? lang === 'hi'
                ? 'अभी खिड़कियाँ बंद रखें'
                : 'Keep windows closed right now'
              : lang === 'hi'
                ? 'संक्षिप्त वेंटिलेशन उपयुक्त है'
                : 'Brief cross-ventilation is suitable'}
          </h3>
        </div>

        <Badge variant={keepClosed ? 'warning' : 'safe'}>
          AQI {currentAqi} ({aqiCategory.replace('_', ' ')})
        </Badge>
      </div>

      <p className="text-sm leading-relaxed text-text-secondary">
        {keepClosed
          ? lang === 'hi'
            ? 'बाहरी PM2.5 अधिक होने पर खिड़कियाँ खोलने से घर के अंदर धुंध बढ़ सकती है।'
            : 'Opening windows while outdoor PM2.5 is elevated lets fine particulates infiltrate indoors.'
          : lang === 'hi'
            ? 'ताज़ा हवा के लिए 15–20 मिनट के लिए खिड़कियाँ खोल सकते हैं।'
            : 'Outdoor air is within acceptable bounds for a 15–20 minute fresh-air exchange.'}
      </p>

      <div className="flex items-center gap-2 rounded-control border border-border-subtle bg-surface-primary px-3.5 py-2.5 text-xs text-text-primary">
        <Clock className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
        {ventilationWindow ? (
          <span>
            {lang === 'hi'
              ? `अगला बेहतर वेंटिलेशन समय: ${formatTimeRange(ventilationWindow)} (अनुमानित AQI ${ventilationWindow.expectedAqi})`
              : `Next cleaner ventilation window: ${formatTimeRange(ventilationWindow)} (est. AQI ${ventilationWindow.expectedAqi})`}
          </span>
        ) : (
          <span>
            {lang === 'hi'
              ? 'पूर्वानुमान में कोई स्वच्छ समय नहीं; कमरा सील रखें।'
              : 'No cleaner outdoor window in forecast; keep clean-air room sealed.'}
          </span>
        )}
      </div>
    </section>
  );
}
