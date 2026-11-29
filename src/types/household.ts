export type AgeGroup = 'child' | 'adult' | 'older_adult';

export type HealthSensitivity =
  'asthma' | 'copd' | 'heart_condition' | 'pregnancy' | 'allergies' | 'none';

export type OutdoorExposure = 'low' | 'medium' | 'high';

export type PreferredLanguage = 'en' | 'hi';

export interface HouseholdMember {
  id: string;
  ageGroup: AgeGroup;
  sensitivity: HealthSensitivity[];
  outdoorExposure: OutdoorExposure;
}

export interface HouseholdProfile {
  id: string;
  ownerUid?: string;
  location: {
    label: string;
    latitude: number;
    longitude: number;
  };
  members: HouseholdMember[];
  schoolOrWorkTime?: string;
  availableResources: {
    hepaPurifier: boolean;
    n95Masks: boolean;
    car: boolean;
    publicTransportAccess: boolean;
  };
  preferredLanguage: PreferredLanguage;
  consentGiven: boolean;
  createdAt: string;
}
