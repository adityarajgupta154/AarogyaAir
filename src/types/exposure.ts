export type ActivityCategory =
  | 'walking'
  | 'cycling'
  | 'commuting'
  | 'outdoor_exercise'
  | 'school_travel'
  | 'outdoor_work'
  | 'indoor';

export type ActivityEnvironment = 'indoor' | 'outdoor';

export type ProtectionActionTag =
  'n95_mask' | 'hepa_purifier' | 'clean_room' | 'windows_closed';

export interface ActivityRecord {
  id: string;
  ownerUid: string;
  category: ActivityCategory;
  environment: ActivityEnvironment;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMinutes: number;
  locationArea: string;
  aqiAtTime: number | null; // null = unknown (never fabricated as 0)
  pm25AtTime: number | null;
  protectionActions: ProtectionActionTag[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExposureTimelineEntry {
  activity: ActivityRecord;
  activityWeight: number;
  protectionMultiplier: number;
  estimatedContribution: number | null; // null if AQI/PM2.5 is unknown
  dataStatus: 'available' | 'unknown';
}

export interface DailyExposureOverview {
  date: string;
  estimatedExposureIndex: number | null;
  exposureBand: 'low' | 'moderate' | 'elevated' | 'high' | 'unknown';
  outdoorMinutes: number;
  indoorMinutes: number;
  outdoorActivityMinutes: number;
  dataCompletenessPercent: number;
  confidence: 'high' | 'medium' | 'low';
  timeline: ExposureTimelineEntry[];
  suggestions: string[];
  assumptions: string[];
  limitations: string[];
  disclaimer: string;
}

export interface DailyTrendPoint {
  date: string;
  estimatedExposureIndex: number | null;
  outdoorMinutes: number;
  activityCount: number;
}

export interface WeeklyExposureInsights {
  days: DailyTrendPoint[];
  peakPeriodLabel: string;
  outdoorDistribution: Record<ActivityCategory, number>;
  changeVsPriorPercent: number | null;
  suggestions: string[];
}
