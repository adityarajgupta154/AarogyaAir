import type {
  AirQualitySnapshot,
  AqiCategory,
  GrapStage,
  HourlyAirQuality,
  TimeWindow,
} from './airQuality.js';
import type { HouseholdProfile } from './household.js';

export const ACTION_IDS = [
  'delay_outdoor_activity',
  'choose_covered_commute',
  'avoid_outdoor_exercise',
  'use_clean_air_room',
  'run_purifier',
  'keep_windows_closed',
  'ventilate_during_clean_window',
  'use_mask_for_essential_travel',
  'keep_rescue_medication_accessible',
  'shift_errand_to_cleaner_window',
  'combine_errands',
  'choose_public_transport',
  'choose_walking_or_cycling',
  'choose_carpool',
  'avoid_idling',
  'avoid_open_waste_burning',
  'reduce_indoor_smoke_sources',
  'create_community_advisory',
] as const;

export type ActionId = (typeof ACTION_IDS)[number];

export type RecommendationCategory =
  | 'outdoor_activity'
  | 'commute'
  | 'indoor_air'
  | 'health_precaution'
  | 'low_emission';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface Recommendation {
  id: string;
  actionId: ActionId;
  timeWindow: string;
  title: string;
  action: string;
  reason: string;
  impact: string;
  confidence: ConfidenceLevel;
  category: RecommendationCategory;
  evidenceLinks: string[];
  dataTrigger?: string;
  limitations?: string;
}

export interface RiskContext {
  currentAir: AirQualitySnapshot;
  forecast: HourlyAirQuality[];
  household: HouseholdProfile;
  currentTime: string;
  nextSafeWindow?: TimeWindow;
  highPollutionWindows: TimeWindow[];
  grapStage?: GrapStage;
  baselineRecommendations: Recommendation[];
  medicalDisclaimer: string;
}

export interface DailyProtectionPlan {
  id: string;
  generatedAt: string;
  locationLabel: string;
  aqiCategory: AqiCategory;
  currentAqi: number;
  grapStage?: GrapStage;
  recommendations: Recommendation[];
  medicalDisclaimer: string;
  source: 'ai' | 'deterministic';
}

export type PurifierStatus =
  | 'underpowered'
  | 'adequate'
  | 'well_sized'
  | 'no_purifier';

export interface IndoorAirAdvice {
  roomAreaSqFt: number;
  recommendedCADR: number;
  userCADR?: number;
  purifierStatus: PurifierStatus;
  cleanRoomTips: string[];
  ventilationWindow?: TimeWindow;
  indoorSourceWarnings: string[];
  lowCostAlternatives: string[];
  limitations: string[];
  disclaimer: string;
}

export type AdvisoryAudience =
  | 'families'
  | 'elderly'
  | 'schools'
  | 'outdoor_workers';

export interface CommunityAdvisory {
  id: string;
  communityName: string;
  generatedAt: string;
  audience: AdvisoryAudience;
  locationLabel: string;
  aqiCategory: AqiCategory;
  currentAqi: number;
  advisoryText: string;
  characterCount: number;
  medicalDisclaimer: string;
  source: 'ai' | 'deterministic';
}

export type TransportMode =
  | 'walking'
  | 'cycling'
  | 'public_transport'
  | 'carpool'
  | 'ev'
  | 'petrol_car'
  | 'diesel_car'
  | 'two_wheeler';

export interface EmissionAlternative {
  currentMode: TransportMode;
  suggestedMode: TransportMode;
  distanceKm: number;
  estimatedCo2eCurrentKg: number;
  estimatedCo2eSuggestedKg: number;
  estimatedCo2eSavedKg: number;
  estimatedFuelSavedLiters?: number;
  directImpact: string;
  assumptions: string[];
  safetyNote?: string;
}

export interface IdlingEstimate {
  idleMinutes: number;
  estimatedCo2eSavedKg: number;
  estimatedFuelSavedLiters: number;
  note: string;
}

export interface LowEmissionResult {
  alternatives: EmissionAlternative[];
  safetyNote?: string;
  routineTips: string[];
  idlingEstimate: IdlingEstimate;
  disclaimer: string;
}

export interface ApiError {
  error: string;
  code: string;
  field?: string;
  details?: Array<{ field: string; message: string }>;
}
