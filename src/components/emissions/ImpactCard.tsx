import * as React from 'react';
import {
  ArrowRight,
  Bike,
  Bus,
  Car,
  ChevronDown,
  Footprints,
  Fuel,
  Info,
  Leaf,
  Users,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { EmissionAlternative, PreferredLanguage, TransportMode } from '@/types';
import { Badge } from '@/components/ui/Badge';

export interface ImpactCardProps {
  alternative: EmissionAlternative;
  isPrimary?: boolean;
  lang?: PreferredLanguage;
  className?: string;
}

const MODE_LABELS: Record<
  TransportMode,
  {
    en: string;
    hi: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  walking: { en: 'Walking', hi: 'पैदल', Icon: Footprints },
  cycling: { en: 'Cycling', hi: 'साइकिल', Icon: Bike },
  public_transport: { en: 'Public transport', hi: 'सार्वजनिक परिवहन', Icon: Bus },
  carpool: { en: 'Carpool', hi: 'कारपूल', Icon: Users },
  ev: { en: 'EV', hi: 'ईवी (EV)', Icon: Zap },
  petrol_car: { en: 'Petrol car', hi: 'पेट्रोल कार', Icon: Car },
  diesel_car: { en: 'Diesel car', hi: 'डीज़ल कार', Icon: Car },
  two_wheeler: { en: 'Two-wheeler', hi: 'दोपहिया', Icon: Bike },
};

function EmissionBars({
  currentLabel,
  suggestedLabel,
  currentKg,
  suggestedKg,
  suggestedPct,
  fuelSavedLiters,
  isHindi,
}: {
  currentLabel: string;
  suggestedLabel: string;
  currentKg: number;
  suggestedKg: number;
  suggestedPct: number;
  fuelSavedLiters?: number;
  isHindi: boolean;
}): React.ReactElement {
  return (
    <div className="mt-4 space-y-2.5 rounded-control border border-border-subtle bg-surface-primary p-3.5 text-xs">
      <div>
        <div className="flex justify-between text-text-secondary">
          <span>{currentLabel}</span>
          <span className="tabular-nums font-semibold">Approx. {currentKg} kg CO2e</span>
        </div>
        <div className="mt-1 h-2 w-full rounded-full bg-surface-elevated">
          <div className="h-full w-full rounded-full bg-amber" />
        </div>
      </div>
      <div>
        <div className="flex justify-between text-text-primary">
          <span>{suggestedLabel}</span>
          <span className="tabular-nums font-semibold text-teal">
            Approx. {suggestedKg} kg CO2e
          </span>
        </div>
        <div className="mt-1 h-2 w-full rounded-full bg-surface-elevated">
          <div
            className="h-full rounded-full bg-teal"
            style={{ width: `${Math.max(4, suggestedPct)}%` }}
          />
        </div>
      </div>
      {fuelSavedLiters !== undefined && (
        <p className="flex items-center gap-1.5 pt-1 text-text-secondary">
          <Fuel className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
          <span className="tabular-nums">
            {isHindi
              ? `अनुमानित ईंधन बचत: ~${fuelSavedLiters} लीटर`
              : `Approx. fuel saved: ~${fuelSavedLiters} L`}
          </span>
        </p>
      )}
    </div>
  );
}

export function ImpactCard({
  alternative,
  isPrimary = false,
  lang = 'en',
  className,
}: ImpactCardProps): React.ReactElement {
  const [open, setOpen] = React.useState(false);
  const panelId = React.useId();
  const isHindi = lang === 'hi';
  const currentMeta = MODE_LABELS[alternative.currentMode];
  const suggestedMeta = MODE_LABELS[alternative.suggestedMode];
  const CurrentIcon = currentMeta.Icon;
  const SuggestedIcon = suggestedMeta.Icon;
  const maxKg = Math.max(alternative.estimatedCo2eCurrentKg, 0.1);
  const suggestedPct = Math.min(
    100,
    Math.round((alternative.estimatedCo2eSuggestedKg / maxKg) * 100),
  );

  return (
    <article
      aria-label={`${currentMeta.en} to ${suggestedMeta.en}`}
      className={cn(
        'rounded-card border bg-surface-primary p-4 shadow-card sm:p-5',
        isPrimary ? 'border-teal bg-surface-mint/50' : 'border-border-subtle',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-text-primary">
          <span className="inline-flex items-center gap-1.5 text-text-secondary">
            <CurrentIcon className="h-4 w-4" aria-hidden="true" />
            {currentMeta[lang]}
          </span>
          <ArrowRight className="h-4 w-4 text-teal" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5 text-teal">
            <SuggestedIcon className="h-4 w-4" aria-hidden="true" />
            {suggestedMeta[lang]}
          </span>
        </div>
        <Badge variant="safe" icon={<Leaf className="h-3 w-3" />}>
          {isHindi
            ? `अनुमानित बचत ${alternative.estimatedCo2eSavedKg} kg CO2e`
            : `Approx. ${alternative.estimatedCo2eSavedKg} kg CO2e saved`}
        </Badge>
      </div>

      <EmissionBars
        currentLabel={currentMeta[lang]}
        suggestedLabel={suggestedMeta[lang]}
        currentKg={alternative.estimatedCo2eCurrentKg}
        suggestedKg={alternative.estimatedCo2eSuggestedKg}
        suggestedPct={suggestedPct}
        fuelSavedLiters={alternative.estimatedFuelSavedLiters}
        isHindi={isHindi}
      />

      <p className="mt-3 text-sm leading-relaxed text-text-secondary">
        {alternative.directImpact}
      </p>

      <div className="mt-3 border-t border-border-subtle pt-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex min-h-[40px] w-full items-center justify-between gap-2 rounded-control px-2 py-1.5 text-left text-xs font-semibold text-teal hover:bg-surface-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <span className="inline-flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isHindi
                ? 'अनुमान व गणना के आधार देखें'
                : 'View calculation assumptions (estimates)'}
            </span>
          </span>
          <ChevronDown
            className={cn(
              'h-4 w-4 transition-transform duration-base ease-calm',
              open && 'rotate-180',
            )}
            aria-hidden="true"
          />
        </button>
        <div
          id={panelId}
          hidden={!open}
          className="mt-2 rounded-control border border-border-subtle bg-surface-primary p-3 text-xs leading-relaxed text-text-muted"
        >
          <ul className="list-disc space-y-1 pl-4">
            {alternative.assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
