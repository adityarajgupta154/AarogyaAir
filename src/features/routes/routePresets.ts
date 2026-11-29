import type { RouteCoordinate } from '@/types';

export interface RoutePreset {
  id: string;
  label: string;
  origin: RouteCoordinate;
  destination: RouteCoordinate;
}

export const DEFAULT_ROUTE_PRESET: RoutePreset = {
  id: 'dwarka-cp',
  label: 'Dwarka -> Connaught Place (New Delhi)',
  origin: { label: 'Dwarka Sector 10, New Delhi', latitude: 28.58, longitude: 77.06 },
  destination: { label: 'Connaught Place, New Delhi', latitude: 28.63, longitude: 77.22 },
};

export const ROUTE_PRESETS: RoutePreset[] = [
  DEFAULT_ROUTE_PRESET,
  {
    id: 'noida-aiims',
    label: 'Sector 50 Noida -> AIIMS Delhi',
    origin: { label: 'Sector 50, Noida', latitude: 28.57, longitude: 77.35 },
    destination: { label: 'AIIMS Campus, New Delhi', latitude: 28.57, longitude: 77.21 },
  },
  {
    id: 'ggn-saket',
    label: 'Gurugram CyberHub -> Saket',
    origin: { label: 'DLF CyberHub, Gurugram', latitude: 28.49, longitude: 77.09 },
    destination: { label: 'Saket, New Delhi', latitude: 28.52, longitude: 77.21 },
  },
];
