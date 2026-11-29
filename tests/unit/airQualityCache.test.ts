import { describe, expect, it } from 'vitest';
import {
  AirQualityCache,
  buildLocationCacheKey,
} from '../../server/services/airQualityCache.js';

describe('airQualityCache', () => {
  it('rounds coordinates to 2 decimal places for location keys', () => {
    expect(buildLocationCacheKey(28.6139, 77.209)).toBe('aq:28.61,77.21');
    expect(buildLocationCacheKey(28.6141, 77.2088)).toBe('aq:28.61,77.21');
  });

  it('returns fresh entries before TTL and falls back to stale entries after expiry', () => {
    const cache = new AirQualityCache<{ value: number }>(10 * 60 * 1000);
    const t0 = 1_700_000_000_000;

    expect(cache.get('aq:28.61,77.21', t0)).toBeNull();
    cache.set('aq:28.61,77.21', { value: 285 }, 10 * 60 * 1000, t0);

    const fresh = cache.get('aq:28.61,77.21', t0 + 5 * 60 * 1000);
    expect(fresh?.data.value).toBe(285);

    const expired = cache.get('aq:28.61,77.21', t0 + 11 * 60 * 1000);
    expect(expired).toBeNull();

    const stale = cache.getStale('aq:28.61,77.21');
    expect(stale?.data.value).toBe(285);
  });
});
