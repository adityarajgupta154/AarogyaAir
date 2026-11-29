import * as React from 'react';
import { Compass, MapPin, Search, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useProfile } from '@/context/ProfileContext';
import { useGeolocation } from '@/hooks/useGeolocation';
import {
  PRESET_INDIAN_CITIES,
  searchCities,
  type CityCandidate,
} from '@/lib/api';
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui';

export default function Onboarding(): React.ReactElement {
  const navigate = useNavigate();
  const { lang, updateLocation, loadSampleFamily } = useProfile();
  const { detecting, error: geoError, detectLocation } = useGeolocation();

  const [query, setQuery] = React.useState('');
  const [results, setResults] = React.useState<CityCandidate[]>(PRESET_INDIAN_CITIES);
  const [searching, setSearching] = React.useState(false);
  const [searchError, setSearchError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const handleSearch = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setSearching(true);
    setSearchError(null);
    try {
      const found = await searchCities(query);
      setResults(found);
      if (found.length === 0) {
        setSearchError(
          lang === 'hi'
            ? 'कोई शहर नहीं मिला। नीचे दिए गए प्रमुख शहरों में से चुनें।'
            : 'No matching city found. Try another spelling or select a preset city below.',
        );
      }
    } catch {
      setSearchError(
        lang === 'hi'
          ? 'खोज अभी उपलब्ध नहीं है। प्रमुख भारतीय शहरों में से चुनें।'
          : 'Live city search unavailable right now. Select from preset Indian cities below.',
      );
      setResults(PRESET_INDIAN_CITIES);
    } finally {
      setSearching(false);
    }
  };

  const handleSelectCity = async (city: CityCandidate): Promise<void> => {
    setSaving(true);
    await updateLocation(city);
    setSaving(false);
    navigate('/');
  };

  const handleAutoDetect = async (): Promise<void> => {
    const coords = await detectLocation();
    if (!coords) return;
    setSaving(true);
    await updateLocation({
      label: lang === 'hi' ? 'मेरा वर्तमान स्थान' : 'Current location',
      latitude: coords.latitude,
      longitude: coords.longitude,
    });
    setSaving(false);
    navigate('/');
  };

  const handleLoadDemo = async (): Promise<void> => {
    setSaving(true);
    await loadSampleFamily();
    setSaving(false);
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          {lang === 'hi'
            ? 'अपने परिवार की वायु स्थिति देखें'
            : 'Set up your household location'}
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          {lang === 'hi'
            ? 'सटीक स्थानीय AQI और व्यक्तिगत सुरक्षा योजना के लिए शहर चुनें या स्थान पहचानें।'
            : 'Choose your city or detect your coordinates to view live CPCB-aligned air quality and a calm daily protection plan.'}
        </p>
      </section>

      <Card surface="secondary">
        <CardHeader>
          <CardTitle>
            {lang === 'hi' ? '1. स्थान चुनें' : '1. Choose your city'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              size="md"
              isLoading={detecting || saving}
              onClick={() => {
                void handleAutoDetect();
              }}
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>
                {lang === 'hi' ? 'मेरा स्थान पहचानें' : 'Use current location'}
              </span>
            </Button>

            <Button
              variant="secondary"
              size="md"
              isLoading={saving}
              onClick={() => {
                void handleLoadDemo();
              }}
            >
              <Sparkles className="h-4 w-4 text-amber" aria-hidden="true" />
              <span>
                {lang === 'hi'
                  ? 'दिल्ली परिवार डेमो देखें'
                  : 'Try Delhi family demo'}
              </span>
            </Button>
          </div>

          {geoError && (
            <p role="alert" className="text-xs font-medium text-amber">
              {geoError}
            </p>
          )}

          <form
            onSubmit={(e) => {
              void handleSearch(e);
            }}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <Input
                label={lang === 'hi' ? 'शहर या इलाका खोजें' : 'Search city or area'}
                placeholder="e.g., Dwarka, Noida, Lucknow"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                error={searchError ?? undefined}
              />
            </div>
            <Button
              type="submit"
              variant="outline"
              size="md"
              isLoading={searching}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'hi' ? 'खोजें' : 'Search'}</span>
            </Button>
          </form>

          <div>
            <p className="mb-2 text-xs font-medium text-text-muted">
              {lang === 'hi'
                ? 'उपलब्ध स्थान (चुनने के लिए टैप करें)'
                : 'Select a city'}
            </p>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {results.map((city) => (
                <li key={`${city.label}-${city.latitude}`}>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      void handleSelectCity(city);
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
        </CardContent>
      </Card>
    </div>
  );
}
