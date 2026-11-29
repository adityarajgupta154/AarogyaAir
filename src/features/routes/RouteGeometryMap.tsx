import * as React from 'react';
import type { RouteAlternativeComparison, RouteCoordinate } from '@/types';

interface Props {
  routes: RouteAlternativeComparison[];
  origin: RouteCoordinate;
  destination: RouteCoordinate;
  selectedRouteId: string | null;
  onSelectRoute: (id: string) => void;
}

function buildMapBounds(
  routes: RouteAlternativeComparison[],
  origin: RouteCoordinate,
  destination: RouteCoordinate,
) {
  const allCoords = routes.flatMap((r) => r.coordinates);
  allCoords.push(
    [origin.longitude, origin.latitude],
    [destination.longitude, destination.latitude],
  );
  const lons = allCoords.map((c) => c[0]);
  const lats = allCoords.map((c) => c[1]);
  const minLon = Math.min(...lons);
  const minLat = Math.min(...lats);
  const spanLon = Math.max(0.01, Math.max(...lons) - minLon);
  const spanLat = Math.max(0.01, Math.max(...lats) - minLat);
  return (lon: number, lat: number): [number, number] => [
    Math.round((40 + ((lon - minLon) / spanLon) * 520) * 10) / 10,
    Math.round((220 - ((lat - minLat) / spanLat) * 180) * 10) / 10,
  ];
}

/** Visual SVG geometry comparison of candidate travel corridors. */
export function RouteGeometryMap({
  routes,
  origin,
  destination,
  selectedRouteId,
  onSelectRoute,
}: Props): React.ReactElement {
  const project = buildMapBounds(routes, origin, destination);
  const [ox, oy] = project(origin.longitude, origin.latitude);
  const [dx, dy] = project(destination.longitude, destination.latitude);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-card border border-border-subtle bg-surface-elevated p-4">
        <svg
          viewBox="0 0 600 260"
          role="img"
          aria-label={`Route geometry map comparing ${routes.length} travel corridors`}
          className="h-60 w-full"
        >
          <line x1="40" y1="40" x2="560" y2="40" stroke="#DCE7E2" strokeDasharray="4 4" />
          <line
            x1="40"
            y1="130"
            x2="560"
            y2="130"
            stroke="#DCE7E2"
            strokeDasharray="4 4"
          />
          <line
            x1="40"
            y1="220"
            x2="560"
            y2="220"
            stroke="#DCE7E2"
            strokeDasharray="4 4"
          />
          {routes.map((route, idx) => {
            const pts = route.coordinates
              .map(([lon, lat]) => project(lon, lat).join(','))
              .join(' ');
            const isSelected =
              route.id === selectedRouteId || (selectedRouteId === null && idx === 0);
            return (
              <polyline
                key={route.id}
                fill="none"
                points={pts}
                stroke={idx === 0 ? '#176B63' : '#E58A62'}
                strokeWidth={isSelected ? 5 : 3}
                strokeOpacity={isSelected ? 1 : 0.65}
                strokeDasharray={idx === 0 ? undefined : '7 5'}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="cursor-pointer"
                onClick={() => onSelectRoute(route.id)}
              />
            );
          })}
          <circle
            cx={ox}
            cy={oy}
            r="7"
            fill="#176B63"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <text
            x={ox}
            y={oy - 12}
            textAnchor="middle"
            fill="#124E49"
            fontSize="11"
            fontWeight="700"
          >
            Start
          </text>
          <circle
            cx={dx}
            cy={dy}
            r="7"
            fill="#B94A48"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <text
            x={dx}
            y={dy - 12}
            textAnchor="middle"
            fill="#24343A"
            fontSize="11"
            fontWeight="700"
          >
            Dest
          </text>
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-5 rounded-full bg-teal" aria-hidden="true" />
          <span>Primary / Route A</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-5 rounded-full bg-coral" aria-hidden="true" />
          <span>Alternate Corridor</span>
        </span>
        <span className="text-text-muted">
          Regional AQ coverage only (no fabricated roadside hotspots).
        </span>
      </div>
    </div>
  );
}
