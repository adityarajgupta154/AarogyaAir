import type { AqiCategory } from './airQuality.js';

export type RouteTravelMode = 'walking' | 'cycling' | 'driving' | 'public_transport';

export interface RouteCoordinate {
  label: string;
  latitude: number;
  longitude: number;
}

export interface RouteAlternativeComparison {
  id: string;
  label: string;
  travelMode: RouteTravelMode;
  distanceKm: number;
  durationMinutes: number;
  coordinates: Array<[number, number]>; // [lon, lat]
  regionalAqi: number | null;
  regionalPm25: number | null;
  aqiCategory: AqiCategory | null;
  estimatedExposureScore: number | null;
  exposureComparisonLabel:
    'Lower estimate' | 'Higher estimate' | 'Baseline estimate' | 'Unavailable';
  providerSource: 'osrm' | 'geometric_fallback';
  pollutionCoverage: 'regional_model' | 'unavailable';
  freshnessTimestamp: string | null;
  confidence: 'medium' | 'low';
}

export interface RouteComparisonResponse {
  origin: RouteCoordinate;
  destination: RouteCoordinate;
  travelMode: RouteTravelMode;
  routes: RouteAlternativeComparison[];
  safetyWarning?: string;
  limitations: string[];
  disclaimer: string;
}
