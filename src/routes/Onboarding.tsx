import * as React from 'react';
import { Compass, MapPin, Search, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { useCitySearch } from '@/features/onboarding/useCitySearch';
import { useGeolocation } from '@/hooks/useGeolocation';
import type { CityCandidate } from '@/lib/apiCore';

const ONBOARDING_COPY = {
  en: {
    heading: 'Set up your household location',
    subtitle:
      'Choose your city or detect your coordinates to view live CPCB-aligned air quality and a calm daily protection plan.',
    cardTitle: '1. Choose your city',
    detectBtn: 'Use current location',
    demoBtn: 'Try Delhi family demo',
    searchLabel: 'Search city or area',
    searchBtn: 'Search',
    listLabel: 'Select a city',
    currentLoc: 'Current location',
  },
  hi: {
    heading: 'अपने परिवार की वायु स्थिति देखें',
    subtitle: 'सटीक स्थानीय AQI और व्यक्तिगत सुरक्षा योजना के लिए शहर चुनें या स्थान पहचानें।',
    cardTitle: '1. स्थान चुनें',
    detectBtn: 'मेरा स्थान पहचानें',
    demoBtn: 'दिल्ली परिवार डेमो देखें',
    searchLabel: 'शहर या इलाका खोजें',
    searchBtn: 'खोजें',
    listLabel: 'उपलब्ध स्थान (चुनने के लिए टैप करें)',
    currentLoc: 'मेरा वर्तमान स्थान',
  },
} as const;

function CityResultsGrid({
  label,
  results,
  saving,
  onSelect,
}: {
  label: string;
  results: CityCandidate[];
  saving: boolean;
  onSelect: (city: CityCandidate) => Promise<void>;
}): React.ReactElement {
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-text-muted">{label}</p>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {results.map((city) => (
          <li key={`${city.label}-${city.latitude}`}>
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                void onSelect(city);
              }}
              className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-control border border-border-default bg-surface-primary px-3.5 py-2 text-left text-sm text-text-primary transition-colors duration-fast ease-calm hover:border-teal hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              <span className="flex items-center gap-2 truncate">
                <MapPin className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                <span className="truncate font-medium">{city.label}</span>
              </span>
              <span className="tabular-nums text-[11px] text-text-muted">
                {city.latitude.toFixed(2)}, {city.longitude.toFixed(2)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Onboarding(): React.ReactElement {
  const navigate = useNavigate();
  const { lang, updateLocation, loadSampleFamily } = useProfile();
  const { detecting, error: geoError, detectLocation } = useGeolocation();
  const { query, setQuery, results, searching, searchError, runSearch } =
    useCitySearch(lang);
  const [saving, setSaving] = React.useState(false);
  const c = ONBOARDING_COPY[lang];

  const selectCity = async (city: CityCandidate): Promise<void> => {
    setSaving(true);
    await updateLocation(city);
    setSaving(false);
    navigate('/app');
  };
  const autoDetect = async (): Promise<void> => {
    const coords = await detectLocation();
    if (!coords) return;
    await selectCity({
      label: c.currentLoc,
      latitude: coords.latitude,
      longitude: coords.longitude,
    });
  };
  const loadDemo = async (): Promise<void> => {
    setSaving(true);
    await loadSampleFamily();
    setSaving(false);
    navigate('/app');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          {c.heading}
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">{c.subtitle}</p>
      </section>
      <Card surface="secondary">
        <CardHeader>
          <CardTitle>{c.cardTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              size="md"
              isLoading={detecting || saving}
              onClick={() => {
                void autoDetect();
              }}
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>{c.detectBtn}</span>
            </Button>
            <Button
              variant="secondary"
              size="md"
              isLoading={saving}
              onClick={() => {
                void loadDemo();
              }}
            >
              <Sparkles className="h-4 w-4 text-amber" aria-hidden="true" />
              <span>{c.demoBtn}</span>
            </Button>
          </div>
          {geoError && (
            <p role="alert" className="text-xs font-medium text-amber">
              {geoError}
            </p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runSearch(query);
            }}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <Input
                label={c.searchLabel}
                placeholder="e.g., Dwarka, Noida, Lucknow"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                error={searchError ?? undefined}
              />
            </div>
            <Button type="submit" variant="outline" size="md" isLoading={searching}>
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{c.searchBtn}</span>
            </Button>
          </form>
          <CityResultsGrid
            label={c.listLabel}
            results={results}
            saving={saving}
            onSelect={selectCity}
          />
        </CardContent>
      </Card>
    </div>
  );
}
