export interface CacheEntry<T> {
  data: T;
  cachedAt: string;
  expiresAt: string;
}

interface StoredEntry<T> extends CacheEntry<T> {
  expiresAtMs: number;
}

export const DEFAULT_AQI_TTL_MS = 15 * 60 * 1000; // 15 minutes

export function buildLocationCacheKey(lat: number, lon: number): string {
  return `aq:${lat.toFixed(2)},${lon.toFixed(2)}`;
}

export class AirQualityCache<T> {
  private readonly store = new Map<string, StoredEntry<T>>();
  private readonly ttlMs: number;

  constructor(ttlMs = DEFAULT_AQI_TTL_MS) {
    this.ttlMs = ttlMs;
  }

  get(key: string, nowMs = Date.now()): CacheEntry<T> | null {
    const entry = this.store.get(key);
    if (!entry || nowMs > entry.expiresAtMs) {
      return null;
    }
    return {
      data: entry.data,
      cachedAt: entry.cachedAt,
      expiresAt: entry.expiresAt,
    };
  }

  getStale(key: string): CacheEntry<T> | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    return {
      data: entry.data,
      cachedAt: entry.cachedAt,
      expiresAt: entry.expiresAt,
    };
  }

  set(key: string, data: T, ttlMs = this.ttlMs, nowMs = Date.now()): CacheEntry<T> {
    const expiresAtMs = nowMs + ttlMs;
    const entry: StoredEntry<T> = {
      data,
      cachedAt: new Date(nowMs).toISOString(),
      expiresAt: new Date(expiresAtMs).toISOString(),
      expiresAtMs,
    };
    this.store.set(key, entry);
    return {
      data: entry.data,
      cachedAt: entry.cachedAt,
      expiresAt: entry.expiresAt,
    };
  }

  clear(): void {
    this.store.clear();
  }
}
