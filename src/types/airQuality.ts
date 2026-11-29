export type AqiCategory =
  | 'good'
  | 'satisfactory'
  | 'moderate'
  | 'poor'
  | 'very_poor'
  | 'severe'
  | 'severe_plus';

export type GrapStage = 'stage_1' | 'stage_2' | 'stage_3' | 'stage_4';

export type DominantPollutant = 'pm25' | 'pm10' | 'no2' | 'o3' | 'co';

export interface AirQualitySnapshot {
  timestamp: string;
  pm25: number;
  pm10: number;
  no2?: number;
  o3?: number;
  co?: number;
  dust?: number;
  aqi: number;
  aqiCategory: AqiCategory;
  dominantPollutant: DominantPollutant;
  grapStage?: GrapStage;
  usAqi?: number;
  europeanAqi?: number;
  source: 'open-meteo';
}

export interface HourlyAirQuality {
  time: string;
  pm25: number;
  pm10: number;
  no2?: number;
  o3?: number;
  co?: number;
  dust?: number;
  usAqi?: number;
  europeanAqi?: number;
  aqi: number;
  aqiCategory: AqiCategory;
}

export interface TimeWindow {
  start: string;
  end: string;
  expectedAqi: number;
}

export interface AirQualityResponse {
  current: AirQualitySnapshot;
  forecast: HourlyAirQuality[];
  cachedAt: string;
  expiresAt: string;
  isStale?: boolean;
}
