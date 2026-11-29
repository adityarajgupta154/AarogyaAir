import type { PreferredLanguage } from './household.js';

export interface VoiceQueryRequest {
  query: string;
  latitude: number;
  longitude: number;
  locationLabel?: string;
  profileId?: string;
  lang?: PreferredLanguage;
}

export interface VoiceQueryResponse {
  query: string;
  lang: PreferredLanguage;
  intent:
    | 'air_quality'
    | 'what_now'
    | 'clean_window'
    | 'outdoor_exercise'
    | 'protection_plan'
    | 'exposure_summary'
    | 'travel_compare'
    | 'general';
  replyText: string;
  speechText: string;
  dataSummary: {
    aqi: number;
    aqiCategory: string;
    pm25: number;
    locationLabel: string;
  };
  source: 'ai' | 'deterministic';
  disclaimer: string;
}
