import type { AirQualitySnapshot, HourlyAirQuality } from './airQuality.js';
import type { CommunityAdvisory } from './recommendation.js';

export type InstitutionType =
  'primary_school' | 'secondary_school' | 'college' | 'coaching_center';

export type InstitutionRole = 'owner' | 'admin' | 'coordinator' | 'member';

export interface InstitutionMember {
  uid: string;
  displayLabel: string;
  role: InstitutionRole;
  addedAt: string;
}

export interface InstitutionProfile {
  id: string;
  name: string;
  locationLabel: string;
  latitude: number;
  longitude: number;
  type: InstitutionType;
  operatingHours: string;
  contactInfo?: string;
  ownerUid: string;
  createdAt: string;
}

export interface SchoolActivityGuidance {
  alertLevel: 'normal' | 'caution' | 'restricted' | 'indoor_only';
  outdoorSports: string;
  assemblyGuidance: string;
  outdoorEventTiming: string;
  indoorAlternatives: string[];
  classroomVentilation: string;
  disclaimer: string;
}

export interface InstitutionDashboardData {
  institution: InstitutionProfile;
  callerRole: InstitutionRole;
  members: InstitutionMember[];
  airQuality: {
    current: AirQualitySnapshot;
    forecast: HourlyAirQuality[];
    freshness: string;
  } | null;
  activityGuidance: SchoolActivityGuidance | null;
  advisories: CommunityAdvisory[];
}
