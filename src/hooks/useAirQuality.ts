import { useQuery } from '@tanstack/react-query';
import { fetchAirQuality } from '@/lib/api';
import type { AirQualityResponse } from '@/types';

const AIR_CACHE_KEY = 'aarogyaair_last_aqi_v1';

function readCachedAir(lat: number, lon: number): AirQualityResponse | null {
  try {
    const raw = localStorage.getItem(AIR_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      key: string;
      payload: AirQualityResponse;
    };
    const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
    return parsed.key === key ? { ...parsed.payload, isStale: true } : null;
  } catch {
    return null;
  }
}

function writeCachedAir(
  lat: number,
  lon: number,
  payload: AirQualityResponse,
): void {
  try {
    localStorage.setItem(
      AIR_CACHE_KEY,
      JSON.stringify({
        key: `${lat.toFixed(2)},${lon.toFixed(2)}`,
        payload,
      }),
    );
  } catch {
    // ignore storage errors
  }
}

export function useAirQuality(lat?: number, lon?: number) {
  const enabled = lat !== undefined && lon !== undefined;

  return useQuery<AirQualityResponse>({
    queryKey: ['air-quality', lat?.toFixed(2), lon?.toFixed(2)],
    enabled,
    staleTime: 15 * 60 * 1000,
    retry: 1,
    queryFn: async () => {
      if (lat === undefined || lon === undefined) {
        throw new Error('Location required');
      }
      try {
        const live = await fetchAirQuality(lat, lon);
        writeCachedAir(lat, lon, live);
        return live;
      } catch (err) {
        const fallback = readCachedAir(lat, lon);
        if (fallback) {
          return fallback;
        }
        throw err;
      }
    },
  });
}
