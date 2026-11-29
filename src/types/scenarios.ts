import type { TransportMode } from './recommendation.js';

export type ScenarioType =
  'outdoor_timing' | 'transport_change' | 'indoor_air' | 'daily_routine';

export interface ScenarioSimulationInput {
  type: ScenarioType;
  outdoorDurationMinutes: number;
  baselineAqi: number;
  alternativeAqi: number;
  baselineTransport: TransportMode;
  alternativeTransport: TransportMode;
  commuteDistanceKm: number;
  roomAreaSqFt?: number;
  purifierCadrCfm?: number;
  windowsClosedDuringPeak: boolean;
  reduceIndoorSmokeSources: boolean;
  lang?: 'en' | 'hi';
}

export interface ScenarioMetricPair {
  label: string;
  unit: string;
  baseline: number | null;
  alternative: number | null;
  deltaPercent: number | null;
  classification: 'calculated' | 'estimated';
}

export interface ScenarioSimulationResult {
  type: ScenarioType;
  calculatedResults: ScenarioMetricPair[];
  estimatedResults: ScenarioMetricPair[];
  assumptions: string[];
  unavailableMeasurements: string[];
  safetyNotice?: string;
  summaryText: string;
  disclaimer: string;
}

export interface SavedScenario {
  id: string;
  ownerUid: string;
  name: string;
  input: ScenarioSimulationInput;
  result: ScenarioSimulationResult;
  createdAt: string;
}
