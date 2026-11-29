import {
  AirQualityCache,
  buildLocationCacheKey,
  DEFAULT_AQI_TTL_MS,
} from './airQualityCache.js';
import { fetchOpenMeteoAirQuality, type NormalizedAirQualityData } from './openMeteo.js';

export interface CachedAirQualityResult extends NormalizedAirQualityData {
  cachedAt: string;
  expiresAt: string;
  isStale?: boolean;
}

export function createCachedAirQualityFetcher(
  fetcher: (
    lat: number,
    lon: number,
  ) => Promise<NormalizedAirQualityData> = fetchOpenMeteoAirQuality,
  cache: AirQualityCache<NormalizedAirQualityData> = new AirQualityCache<NormalizedAirQualityData>(
    DEFAULT_AQI_TTL_MS,
  ),
) {
  const inFlight = new Map<string, Promise<CachedAirQualityResult>>();

  return async (lat: number, lon: number): Promise<CachedAirQualityResult> => {
    const key = buildLocationCacheKey(lat, lon);
    const fresh = cache.get(key);
    if (fresh) {
      return {
        current: fresh.data.current,
        forecast: fresh.data.forecast,
        cachedAt: fresh.cachedAt,
        expiresAt: fresh.expiresAt,
      };
    }

    const existingPromise = inFlight.get(key);
    if (existingPromise) {
      return existingPromise;
    }

    const promise = (async (): Promise<CachedAirQualityResult> => {
      try {
        const live = await fetcher(lat, lon);
        const stored = cache.set(key, live);
        return {
          current: stored.data.current,
          forecast: stored.data.forecast,
          cachedAt: stored.cachedAt,
          expiresAt: stored.expiresAt,
        };
      } catch (error) {
        const stale = cache.getStale(key);
        if (stale) {
          return {
            current: stale.data.current,
            forecast: stale.data.forecast,
            cachedAt: stale.cachedAt,
            expiresAt: stale.expiresAt,
            isStale: true,
          };
        }
        throw error;
      } finally {
        inFlight.delete(key);
      }
    })();

    inFlight.set(key, promise);
    return promise;
  };
}
