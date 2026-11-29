import { z } from 'zod';
import type {
  AirQualitySnapshot,
  HourlyAirQuality,
} from '../../src/types/airQuality.js';
import { computeCpcbAqi } from './aqiMapper.js';

const DEFAULT_OPENMETEO_URL =
  'https://air-quality-api.open-meteo.com/v1/air-quality';

const OPENMETEO_VARIABLES = [
  'pm2_5',
  'pm10',
  'nitrogen_dioxide',
  'ozone',
  'carbon_monoxide',
  'dust',
  'european_aqi',
  'us_aqi',
].join(',');

const NullableNumber = z.number().nullable().optional();

const OpenMeteoResponseSchema = z.object({
  current: z.object({
    time: z.string(),
    pm2_5: NullableNumber,
    pm10: NullableNumber,
    nitrogen_dioxide: NullableNumber,
    ozone: NullableNumber,
    carbon_monoxide: NullableNumber,
    dust: NullableNumber,
    european_aqi: NullableNumber,
    us_aqi: NullableNumber,
  }),
  hourly: z.object({
    time: z.array(z.string()),
    pm2_5: z.array(NullableNumber).optional(),
    pm10: z.array(NullableNumber).optional(),
    nitrogen_dioxide: z.array(NullableNumber).optional(),
    ozone: z.array(NullableNumber).optional(),
    carbon_monoxide: z.array(NullableNumber).optional(),
    dust: z.array(NullableNumber).optional(),
    european_aqi: z.array(NullableNumber).optional(),
    us_aqi: z.array(NullableNumber).optional(),
  }),
});

export class UpstreamAirQualityError extends Error {
  constructor(message = 'Air quality data temporarily unavailable.') {
    super(message);
    this.name = 'UpstreamAirQualityError';
  }
}

export interface NormalizedAirQualityData {
  current: AirQualitySnapshot;
  forecast: HourlyAirQuality[];
}

export interface FetchOpenMeteoOptions {
  baseUrl?: string;
  timeoutMs?: number;
  retries?: number;
  fetchImpl?: typeof fetch;
}

function toOptionalNumber(value: number | null | undefined): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function toSafeConcentration(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.round(value * 10) / 10
    : 0;
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number,
  fetchImpl: typeof fetch,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchOpenMeteoAirQuality(
  lat: number,
  lon: number,
  options: FetchOpenMeteoOptions = {},
): Promise<NormalizedAirQualityData> {
  const baseUrl =
    options.baseUrl ??
    process.env.OPENMETEO_BASE_URL ??
    DEFAULT_OPENMETEO_URL;
  const timeoutMs = options.timeoutMs ?? 5000;
  const maxAttempts = 1 + (options.retries ?? 1);
  const fetchImpl = options.fetchImpl ?? fetch;

  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    current: OPENMETEO_VARIABLES,
    hourly: OPENMETEO_VARIABLES,
    forecast_days: '5',
    timezone: 'auto',
  });
  const url = `${baseUrl}?${params.toString()}`;

  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await fetchWithTimeout(url, timeoutMs, fetchImpl);
      if (!response.ok) {
        throw new UpstreamAirQualityError(
          'Air quality provider returned an unsuccessful response.',
        );
      }

      const raw: unknown = await response.json();
      const parsed = OpenMeteoResponseSchema.safeParse(raw);
      if (!parsed.success) {
        throw new UpstreamAirQualityError(
          'Air quality data format was incomplete.',
        );
      }

      return normalizeOpenMeteoResponse(parsed.data);
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError instanceof UpstreamAirQualityError) {
    throw lastError;
  }
  throw new UpstreamAirQualityError(
    'Unable to reach the air quality data service right now.',
  );
}

function normalizeOpenMeteoResponse(
  data: z.infer<typeof OpenMeteoResponseSchema>,
): NormalizedAirQualityData {
  const cur = data.current;
  const curNo2 = toOptionalNumber(cur.nitrogen_dioxide);
  const curO3 = toOptionalNumber(cur.ozone);
  const curCo = toOptionalNumber(cur.carbon_monoxide);

  const mappedCurrent = computeCpcbAqi({
    pm25: toOptionalNumber(cur.pm2_5),
    pm10: toOptionalNumber(cur.pm10),
    no2: curNo2,
    o3: curO3,
    coUgM3: curCo,
  });

  const current: AirQualitySnapshot = {
    timestamp: cur.time,
    pm25: toSafeConcentration(cur.pm2_5),
    pm10: toSafeConcentration(cur.pm10),
    no2: curNo2,
    o3: curO3,
    co: curCo,
    dust: toOptionalNumber(cur.dust),
    aqi: mappedCurrent.aqi,
    aqiCategory: mappedCurrent.aqiCategory,
    dominantPollutant: mappedCurrent.dominantPollutant,
    grapStage: mappedCurrent.grapStage,
    usAqi: toOptionalNumber(cur.us_aqi),
    europeanAqi: toOptionalNumber(cur.european_aqi),
    source: 'open-meteo',
  };

  const hourly = data.hourly;
  const forecast: HourlyAirQuality[] = hourly.time.map((time, idx) => {
    const pm25Raw = toOptionalNumber(hourly.pm2_5?.[idx]);
    const pm10Raw = toOptionalNumber(hourly.pm10?.[idx]);
    const no2 = toOptionalNumber(hourly.nitrogen_dioxide?.[idx]);
    const o3 = toOptionalNumber(hourly.ozone?.[idx]);
    const co = toOptionalNumber(hourly.carbon_monoxide?.[idx]);

    const mapped = computeCpcbAqi({
      pm25: pm25Raw,
      pm10: pm10Raw,
      no2,
      o3,
      coUgM3: co,
    });

    return {
      time,
      pm25: toSafeConcentration(pm25Raw),
      pm10: toSafeConcentration(pm10Raw),
      no2,
      o3,
      co,
      dust: toOptionalNumber(hourly.dust?.[idx]),
      usAqi: toOptionalNumber(hourly.us_aqi?.[idx]),
      europeanAqi: toOptionalNumber(hourly.european_aqi?.[idx]),
      aqi: mapped.aqi,
      aqiCategory: mapped.aqiCategory,
    };
  });

  return { current, forecast };
}
