import * as React from 'react';
import { PRESET_INDIAN_CITIES, searchCities, type CityCandidate } from '@/lib/apiCore';

export function useCitySearch(lang: 'en' | 'hi') {
  const [query, setQuery] = React.useState('');
  const [results, setResults] = React.useState<CityCandidate[]>(PRESET_INDIAN_CITIES);
  const [searching, setSearching] = React.useState(false);
  const [searchError, setSearchError] = React.useState<string | null>(null);

  const runSearch = React.useCallback(
    async (rawQuery: string): Promise<void> => {
      if (rawQuery.trim().length < 2) {
        setResults(PRESET_INDIAN_CITIES);
        setSearchError(null);
        return;
      }
      setSearching(true);
      setSearchError(null);
      try {
        const found = await searchCities(rawQuery);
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
    },
    [lang],
  );

  // Debounce automatic live typing lookups so Open-Meteo geocoding is never spammed
  React.useEffect(() => {
    if (query.trim().length < 2) {
      setResults(PRESET_INDIAN_CITIES);
      setSearchError(null);
      return;
    }
    const timer = window.setTimeout(() => {
      void runSearch(query);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query, runSearch]);

  return { query, setQuery, results, searching, searchError, runSearch };
}
