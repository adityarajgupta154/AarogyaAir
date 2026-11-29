import * as React from 'react';
import { AlertTriangle, CheckCircle2, Flame, ShieldAlert } from 'lucide-react';
import { AQI_CATEGORY_META } from '@/lib/aqiMeta';
import { suggestLowEmissionAlternatives } from '@/lib/emissionMath';
import { cn } from '@/lib/utils';
import type { AqiCategory, PreferredLanguage, TransportMode } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ImpactCard } from './ImpactCard';

export interface LowEmissionChoicesProps {
  currentAqi: number;
  aqiCategory: AqiCategory;
  lang?: PreferredLanguage;
  className?: string;
}

const MODE_OPTIONS: Array<{ value: TransportMode; en: string; hi: string }> = [
  { value: 'petrol_car', en: 'Petrol car', hi: 'पेट्रोल कार' },
  { value: 'diesel_car', en: 'Diesel car', hi: 'डीज़ल कार' },
  { value: 'two_wheeler', en: 'Two-wheeler', hi: 'दोपहिया' },
  { value: 'carpool', en: 'Carpool', hi: 'कारपूल' },
  { value: 'public_transport', en: 'Public transport', hi: 'सार्वजनिक परिवहन' },
  { value: 'ev', en: 'EV', hi: 'ईवी (EV)' },
  { value: 'cycling', en: 'Cycling', hi: 'साइकिल' },
  { value: 'walking', en: 'Walking', hi: 'पैदल' },
];

function EmissionAlternativesList({
  result,
  lang,
}: {
  result: ReturnType<typeof suggestLowEmissionAlternatives>;
  lang: PreferredLanguage;
}): React.ReactElement {
  const isHindi = lang === 'hi';
  return (
    <>
      {result.safetyNote && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-card border border-amber/40 bg-amber-surface p-4 text-sm text-text-primary"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber"
            aria-hidden="true"
          />
          <span>{result.safetyNote}</span>
        </div>
      )}

      {result.alternatives.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-text-primary">
            {isHindi
              ? 'सुझाए गए विकल्प (प्राथमिक और वैकल्पिक)'
              : 'Suggested lower-emission alternatives'}
          </h4>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {result.alternatives.map((alt, idx) => (
              <ImpactCard
                key={alt.suggestedMode}
                alternative={alt}
                isPrimary={idx === 0}
                lang={lang}
              />
            ))}
          </div>
        </div>
      )}

      <section
        aria-label={isHindi ? 'दैनिक उत्सर्जन सुझाव' : 'Daily emission reduction tips'}
        className="space-y-3 rounded-card border border-border-subtle bg-surface-secondary p-5"
      >
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-teal" aria-hidden="true" />
          <h4 className="text-sm font-bold text-text-primary">
            {isHindi
              ? 'आइडलिंग, ट्रिप संयोजन और धुआँ नियंत्रण'
              : 'Errands, idling & neighborhood smoke'}
          </h4>
        </div>
        <p className="rounded-control border border-border-subtle bg-surface-primary p-3 text-xs text-teal">
          {result.idlingEstimate.note}
        </p>
        <ul className="space-y-2 text-sm text-text-secondary">
          {result.routineTips.map((tip) => (
            <li key={tip} className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-teal"
                aria-hidden="true"
              />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
        <p className="flex items-start gap-1.5 text-xs text-text-muted">
          <ShieldAlert
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber"
            aria-hidden="true"
          />
          <span>{result.disclaimer}</span>
        </p>
      </section>
    </>
  );
}

const PLANNER_COPY = {
  en: {
    distanceErr: 'Enter a trip distance greater than 0 km.',
    sectionLabel: 'Low-emission routine planner',
    heading: 'Low-Emission Daily Routines',
    purpose: 'Trip purpose',
    distance: 'Distance (km)',
    mode: 'Current mode',
    idle: 'Est. idling (min)',
  },
  hi: {
    distanceErr: 'कृपया 0 से अधिक दूरी (किमी) दर्ज करें।',
    sectionLabel: 'कम-उत्सर्जन यात्रा योजनाकार',
    heading: 'कम-उत्सर्जन यात्रा और दैनिक विकल्प',
    purpose: 'यात्रा का उद्देश्य',
    distance: 'दूरी (किमी)',
    mode: 'वर्तमान साधन',
    idle: 'अनुमानित आइडलिंग (मिनट)',
  },
} as const;

export function LowEmissionChoices({
  currentAqi,
  aqiCategory,
  lang = 'en',
  className,
}: LowEmissionChoicesProps): React.ReactElement {
  const c = PLANNER_COPY[lang];
  const [tripPurpose, setTripPurpose] = React.useState('Errands & groceries');
  const [distanceInput, setDistanceInput] = React.useState('6');
  const [currentMode, setCurrentMode] = React.useState<TransportMode>('petrol_car');
  const [idleInput, setIdleInput] = React.useState('10');

  const distanceVal = Number(distanceInput);
  const idleVal = Number(idleInput);
  const distanceError =
    !distanceInput.trim() || !Number.isFinite(distanceVal) || distanceVal <= 0
      ? c.distanceErr
      : undefined;
  const result = !distanceError
    ? suggestLowEmissionAlternatives({
        currentMode,
        distanceKm: distanceVal,
        tripPurpose: tripPurpose.trim() || 'errand',
        currentAqi,
        aqiCategory,
        idleMinutes: Number.isFinite(idleVal) && idleVal >= 0 ? idleVal : 10,
        lang,
      })
    : null;
  const aqiMeta = AQI_CATEGORY_META[aqiCategory];

  return (
    <div className={cn('space-y-5', className)}>
      <section
        aria-label={c.sectionLabel}
        className="space-y-4 rounded-panel border border-border-subtle bg-surface-primary p-5 shadow-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-text-primary">{c.heading}</h3>
          <Badge variant={aqiMeta.badgeVariant}>
            AQI {currentAqi} · {lang === 'hi' ? aqiMeta.labelHi : aqiMeta.labelEn}
          </Badge>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label={c.purpose}
            value={tripPurpose}
            onChange={(e) => setTripPurpose(e.target.value)}
          />
          <Input
            label={c.distance}
            type="number"
            inputMode="decimal"
            min="0.1"
            step="any"
            value={distanceInput}
            onChange={(e) => setDistanceInput(e.target.value)}
            error={distanceError}
            required
          />
          <Select
            label={c.mode}
            value={currentMode}
            onValueChange={(v) => setCurrentMode(v as TransportMode)}
            options={MODE_OPTIONS.map((m) => ({ value: m.value, label: m[lang] }))}
          />
          <Input
            label={c.idle}
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={idleInput}
            onChange={(e) => setIdleInput(e.target.value)}
          />
        </div>
      </section>
      {result && <EmissionAlternativesList result={result} lang={lang} />}
    </div>
  );
}
