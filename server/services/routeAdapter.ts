import type { RouteCoordinate, RouteTravelMode } from '../../src/types/routes.js';

export interface ProviderRoute {
  id: string;
  label: string;
  distanceKm: number;
  durationMinutes: number;
  coordinates: Array<[number, number]>; // [lon, lat]
  providerSource: 'osrm' | 'geometric_fallback';
}

export interface RoutingProvider {
  getRoutes(params: {
    origin: RouteCoordinate;
    destination: RouteCoordinate;
    mode: RouteTravelMode;
  }): Promise<ProviderRoute[]>;
}

const MODE_SPEED_KMH: Record<RouteTravelMode, number> = {
  walking: 4.5,
  cycling: 14,
  driving: 26,
  public_transport: 22,
};

const OSRM_PROFILE: Record<RouteTravelMode, 'foot' | 'bike' | 'driving'> = {
  walking: 'foot',
  cycling: 'bike',
  driving: 'driving',
  public_transport: 'driving',
};

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function buildGeometricFallbackRoutes(
  origin: RouteCoordinate,
  destination: RouteCoordinate,
  mode: RouteTravelMode,
): ProviderRoute[] {
  const straightKm = Math.max(
    0.4,
    haversineKm(
      origin.latitude,
      origin.longitude,
      destination.latitude,
      destination.longitude,
    ),
  );
  // Urban road factor ~1.25x geodesic distance
  const directKm = Math.round(straightKm * 1.25 * 10) / 10;
  const alternateKm = Math.round(straightKm * 1.42 * 10) / 10;
  const speed = MODE_SPEED_KMH[mode];

  const midLat = (origin.latitude + destination.latitude) / 2;
  const midLon = (origin.longitude + destination.longitude) / 2;
  const offsetLat = (destination.longitude - origin.longitude) * 0.14;
  const offsetLon = (origin.latitude - destination.latitude) * 0.14;

  const transitSuffix =
    mode === 'public_transport' ? ' (Estimated Metro / Bus corridor)' : '';

  return [
    {
      id: 'route-direct-fallback',
      label: `Route A — Direct Corridor${transitSuffix}`,
      distanceKm: directKm,
      durationMinutes: Math.max(4, Math.round((directKm / speed) * 60)),
      coordinates: [
        [origin.longitude, origin.latitude],
        [midLon, midLat],
        [destination.longitude, destination.latitude],
      ],
      providerSource: 'geometric_fallback',
    },
    {
      id: 'route-alt-fallback',
      label: `Route B — Alternate Corridor${transitSuffix}`,
      distanceKm: alternateKm,
      durationMinutes: Math.max(5, Math.round((alternateKm / speed) * 60)),
      coordinates: [
        [origin.longitude, origin.latitude],
        [midLon + offsetLon, midLat + offsetLat],
        [destination.longitude, destination.latitude],
      ],
      providerSource: 'geometric_fallback',
    },
  ];
}

export interface OsrmAdapterOptions {
  baseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export function createOsrmRoutingAdapter(
  options: OsrmAdapterOptions = {},
): RoutingProvider {
  const baseUrl =
    options.baseUrl ??
    process.env.ROUTING_PROVIDER_URL ??
    'https://router.project-osrm.org/route/v1';
  const timeoutMs = options.timeoutMs ?? 4500;
  const fetchImpl = options.fetchImpl ?? fetch;

  return {
    async getRoutes({ origin, destination, mode }): Promise<ProviderRoute[]> {
      const profile = OSRM_PROFILE[mode];
      const url = `${baseUrl}/${profile}/${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}?alternatives=true&overview=simplified&geometries=geojson`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const res = await fetchImpl(url, { signal: controller.signal });
        if (!res.ok) {
          return buildGeometricFallbackRoutes(origin, destination, mode);
        }

        const payload = (await res.json()) as {
          code?: string;
          routes?: Array<{
            distance: number;
            duration: number;
            geometry?: { coordinates?: Array<[number, number]> };
          }>;
        };

        if (payload.code !== 'Ok' || !payload.routes || payload.routes.length === 0) {
          return buildGeometricFallbackRoutes(origin, destination, mode);
        }

        return payload.routes.slice(0, 3).map((route, idx) => {
          const distanceKm = Math.round((route.distance / 1000) * 10) / 10;
          const baseMins = Math.max(3, Math.round(route.duration / 60));
          // Public transit buffer when adapted via road geometry
          const durationMinutes =
            mode === 'public_transport' ? Math.round(baseMins * 1.15) + 4 : baseMins;
          const coords =
            route.geometry?.coordinates && route.geometry.coordinates.length >= 2
              ? route.geometry.coordinates
              : [
                  [origin.longitude, origin.latitude] as [number, number],
                  [destination.longitude, destination.latitude] as [number, number],
                ];

          return {
            id: `route-osrm-${idx + 1}`,
            label: `Route ${String.fromCharCode(65 + idx)} — ${
              mode === 'public_transport'
                ? 'Transit Corridor'
                : idx === 0
                  ? 'Primary Path'
                  : 'Alternative Path'
            }`,
            distanceKm,
            durationMinutes,
            coordinates: coords,
            providerSource: 'osrm',
          };
        });
      } catch {
        return buildGeometricFallbackRoutes(origin, destination, mode);
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
