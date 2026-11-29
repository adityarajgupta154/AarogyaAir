import type { ScenarioSimulationInput, TransportMode } from '@/types';

export const DEFAULT_SIMULATOR_INPUT: ScenarioSimulationInput = {
  type: 'daily_routine',
  outdoorDurationMinutes: 60,
  baselineAqi: 280,
  alternativeAqi: 105,
  baselineTransport: 'petrol_car',
  alternativeTransport: 'public_transport',
  commuteDistanceKm: 10,
  roomAreaSqFt: 150,
  purifierCadrCfm: 120,
  windowsClosedDuringPeak: true,
  reduceIndoorSmokeSources: true,
  lang: 'en',
};

export const TRANSPORT_OPTIONS: Array<{ value: TransportMode; en: string; hi: string }> =
  [
    { value: 'petrol_car', en: 'Petrol car', hi: 'पेट्रोल कार' },
    { value: 'diesel_car', en: 'Diesel car', hi: 'डीज़ल कार' },
    { value: 'two_wheeler', en: 'Two-wheeler', hi: 'दोपहिया' },
    { value: 'carpool', en: 'Carpool', hi: 'कारपूल' },
    { value: 'public_transport', en: 'Public transport', hi: 'सार्वजनिक परिवहन' },
    { value: 'ev', en: 'EV', hi: 'ईवी (EV)' },
    { value: 'cycling', en: 'Cycling', hi: 'साइकिल' },
    { value: 'walking', en: 'Walking', hi: 'पैदल' },
  ];
