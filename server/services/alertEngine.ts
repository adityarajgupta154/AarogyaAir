import { randomUUID } from 'node:crypto';
import type {
  AirQualitySnapshot,
  AlertPreferences,
  AlertSeverity,
  AlertType,
  HourlyAirQuality,
  PredictiveAlert,
} from '../../src/types/index.js';

export function isWithinQuietHours(
  currentHHMM: string,
  quietStart: string,
  quietEnd: string,
): boolean {
  const toMins = (hhmm: string): number => {
    const [h, m] = hhmm.split(':').map(Number);
    return (h ?? 0) * 60 + (m ?? 0);
  };
  const now = toMins(currentHHMM);
  const start = toMins(quietStart);
  const end = toMins(quietEnd);

  if (start === end) return false;
  if (start < end) return now >= start && now < end;
  return now >= start || now < end;
}

export interface EvaluateAlertsInput {
  ownerUid: string;
  current: AirQualitySnapshot;
  forecast: HourlyAirQuality[];
  preferences: AlertPreferences;
  hasSensitiveMembers?: boolean;
  now?: Date;
  existingAlerts?: PredictiveAlert[];
  cooldownMs?: number;
}

interface CandidateAlert {
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  recommendedAction: string;
  relatedTimeWindow: string;
  bucket: string;
}

function fmtHour(iso: string): string {
  const dt = new Date(iso);
  return Number.isNaN(dt.getTime())
    ? iso
    : dt.toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
}

function pickExtremes(hours: HourlyAirQuality[]) {
  const first = hours[0];
  if (!first) return null;
  let peak = first;
  let trough = first;
  for (const h of hours) {
    if (h.aqi > peak.aqi) peak = h;
    if (h.aqi < trough.aqi) trough = h;
  }
  return { peak, trough };
}

function buildThresholdAndTrendCandidates(
  input: EvaluateAlertsInput,
  upcoming: HourlyAirQuality[],
  peak: HourlyAirQuality,
  dayBucket: string,
  isHindi: boolean,
): CandidateAlert[] {
  const out: CandidateAlert[] = [];
  if (peak.aqi >= input.preferences.aqiThreshold) {
    out.push({
      type: 'poor_air_period',
      severity: peak.aqi >= 301 ? 'severe' : 'warning',
      title: isHindi
        ? `प्रदूषण सीमा (${input.preferences.aqiThreshold} AQI) पार होने का पूर्वानुमान: ${peak.aqi}`
        : `Forecast AQI ${peak.aqi} exceeds your ${input.preferences.aqiThreshold} threshold`,
      recommendedAction: isHindi
        ? 'शीर्ष स्मॉग घंटों में बाहरी व्यायाम टालें और कमरे की खिड़कियाँ बंद रखें।'
        : 'Plan strenuous tasks indoors before peak hours and keep exterior windows sealed.',
      relatedTimeWindow: `Around ${fmtHour(peak.time)}`,
      bucket: `${peak.time.slice(0, 10)}_${input.preferences.aqiThreshold}`,
    });
  }

  const next12 = pickExtremes(upcoming.slice(0, 12));
  if (next12 && next12.peak.aqi - input.current.aqi >= 45) {
    const jump = next12.peak.aqi - input.current.aqi;
    out.push({
      type: 'deteriorating_trend',
      severity: next12.peak.aqi >= 301 ? 'severe' : 'warning',
      title: isHindi
        ? `वायु गुणवत्ता बिगड़ने का रुझान (+${jump} AQI)`
        : `Deteriorating trend ahead (+${jump} AQI expected)`,
      recommendedAction: isHindi
        ? 'आवश्यक यात्रा पहले पूरी करें और HEPA प्यूरीफ़ायर तैयार रखें।'
        : 'Complete brief essential errands early and prepare your clean-air room.',
      relatedTimeWindow: `Next 12h · Peak at ${fmtHour(next12.peak.time)}`,
      bucket: dayBucket.slice(0, 10),
    });
  }
  return out;
}

function collectForecastCandidates(
  input: EvaluateAlertsInput,
  upcoming: HourlyAirQuality[],
  dayBucket: string,
  isHindi: boolean,
): CandidateAlert[] {
  const extremes = pickExtremes(upcoming);
  if (!extremes) return [];

  const { peak, trough } = extremes;
  const out = buildThresholdAndTrendCandidates(input, upcoming, peak, dayBucket, isHindi);
  const cleanThreshold = input.hasSensitiveMembers ? 100 : 120;

  if (input.current.aqi > cleanThreshold && trough.aqi <= cleanThreshold) {
    out.push({
      type: 'cleaner_window',
      severity: 'info',
      title: isHindi
        ? `बेहतर बाहरी समय उपलब्ध (अनुमानित AQI ${trough.aqi})`
        : `Cleaner outdoor window forecast (est. AQI ${trough.aqi})`,
      recommendedAction: isHindi
        ? 'ताज़ी हवा के संक्षिप्त वेंटिलेशन या छोटे काम के लिए इस समय का उपयोग करें।'
        : 'Good window for a brief 15-minute cross-ventilation or essential errands.',
      relatedTimeWindow: `Around ${fmtHour(trough.time)}`,
      bucket: trough.time.slice(0, 13),
    });
  }

  if (peak.aqi - trough.aqi >= 80) {
    out.push({
      type: 'forecast_change',
      severity: 'info',
      title: isHindi
        ? `अगले 24 घंटों में बड़ा AQI उतार-चढ़ाव (${trough.aqi}–${peak.aqi})`
        : `Wide 24h AQI swing forecast (${trough.aqi} to ${peak.aqi})`,
      recommendedAction: isHindi
        ? 'दैनिक सुरक्षा समयरेखा के अनुसार बाहर जाने का समय चुनें।'
        : 'Time outdoor activities toward the lower trough hours rather than peak morning/evening smog.',
      relatedTimeWindow: 'Next 24 hours',
      bucket: dayBucket.slice(0, 10),
    });
  }

  return out;
}

export function evaluatePredictiveAlerts(input: EvaluateAlertsInput): PredictiveAlert[] {
  if (!input.preferences.forecastAlerts) return [];

  const now = input.now ?? new Date();
  const isHindi = input.preferences.language === 'hi';
  const cooldownMs = input.cooldownMs ?? 6 * 60 * 60 * 1000;
  const dayBucket = now.toISOString().slice(0, 13);
  const candidates = collectForecastCandidates(
    input,
    input.forecast.slice(0, 24),
    dayBucket,
    isHindi,
  );

  if (input.hasSensitiveMembers && input.current.aqi >= 201) {
    candidates.push({
      type: 'household_precaution',
      severity: input.current.aqi >= 401 ? 'severe' : 'warning',
      title: isHindi
        ? 'संवेदनशील पारिवारिक सदस्यों के लिए सावधानी अनुस्मारक'
        : 'Sensitive-group precaution active for your household',
      recommendedAction: isHindi
        ? 'बच्चों, बुजुर्गों और अस्थमा/COPD सदस्यों को घर के अंदर रखें और N95 मास्क व राहत दवा पहुँच में रखें।'
        : 'Keep sensitive family members indoors during peak haze and ensure prescribed inhalers and N95 masks are accessible.',
      relatedTimeWindow: 'Current conditions',
      bucket: `${now.toISOString().slice(0, 10)}_sensitive`,
    });
  }

  const quiet =
    input.preferences.quietHoursEnabled &&
    isWithinQuietHours(
      now.toISOString().slice(11, 16),
      input.preferences.quietStart,
      input.preferences.quietEnd,
    );

  const existing = input.existingAlerts ?? [];
  return candidates
    .filter((c) => {
      const key = `${input.ownerUid}:${c.type}:${c.bucket}`;
      return !existing.some(
        (prev) =>
          prev.dedupeKey === key &&
          now.getTime() - Date.parse(prev.publishedAt) < cooldownMs,
      );
    })
    .map((c) => ({
      id: `alt_${randomUUID().slice(0, 10)}`,
      ownerUid: input.ownerUid,
      dedupeKey: `${input.ownerUid}:${c.type}:${c.bucket}`,
      type: c.type,
      severity: c.severity,
      title: c.title,
      recommendedAction: c.recommendedAction,
      relatedTimeWindow: c.relatedTimeWindow,
      dataSource: 'Open-Meteo Air Quality & CPCB Rules',
      publishedAt: now.toISOString(),
      read: false,
      dismissed: false,
      deliveryStatus: quiet ? 'deferred_quiet_hours' : 'delivered_in_app',
    }));
}
