import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { getCallerUid } from '../middleware/auth.js';
import { sendApiError } from '../middleware/errorHandler.js';
import {
  buildDailyExposureOverview,
  buildWeeklyExposureInsights,
} from '../services/exposureEngine.js';
import {
  fetchOpenMeteoAirQuality,
  type NormalizedAirQualityData,
} from '../services/openMeteo.js';
import { defaultExposureStore, type ExposureRepository } from '../store/exposureStore.js';

const CategoryEnum = z.enum([
  'walking',
  'cycling',
  'commuting',
  'outdoor_exercise',
  'school_travel',
  'outdoor_work',
  'indoor',
]);

const ProtectionEnum = z.enum([
  'n95_mask',
  'hepa_purifier',
  'clean_room',
  'windows_closed',
]);

const CreateActivitySchema = z
  .object({
    category: CategoryEnum,
    environment: z.enum(['indoor', 'outdoor']),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    durationMinutes: z.number().finite().min(5).max(1440),
    locationArea: z.string().trim().min(1).max(120),
    latitude: z.number().finite().min(-90).max(90).optional(),
    longitude: z.number().finite().min(-180).max(180).optional(),
    aqiAtTime: z.number().finite().min(0).max(999).nullable().optional(),
    pm25AtTime: z.number().finite().min(0).max(2000).nullable().optional(),
    protectionActions: z.array(ProtectionEnum).max(4).optional().default([]),
    notes: z.string().trim().max(240).optional(),
  })
  .strict();

const UpdateActivitySchema = CreateActivitySchema.partial().strict();

const SummaryQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  lat: z.coerce.number().finite().min(-90).max(90).optional(),
  lon: z.coerce.number().finite().min(-180).max(180).optional(),
  lang: z.enum(['en', 'hi']).optional(),
});

export interface ExposureRouterDeps {
  store?: ExposureRepository;
  fetchAirQuality?: (lat: number, lon: number) => Promise<NormalizedAirQualityData>;
}

async function resolveActivityPollutants(
  data: z.infer<typeof CreateActivitySchema>,
  fetchAirQuality: (lat: number, lon: number) => Promise<NormalizedAirQualityData>,
): Promise<{ aqiAtTime: number | null; pm25AtTime: number | null }> {
  const aqi = data.aqiAtTime === undefined ? null : data.aqiAtTime;
  const pm25 = data.pm25AtTime === undefined ? null : data.pm25AtTime;
  if (
    aqi !== null ||
    pm25 !== null ||
    data.latitude === undefined ||
    data.longitude === undefined
  ) {
    return { aqiAtTime: aqi, pm25AtTime: pm25 };
  }

  try {
    const air = await fetchAirQuality(data.latitude, data.longitude);
    const targetPrefix = `${data.date}T${data.startTime.slice(0, 2)}`;
    const matchedHour = air.forecast.find((h) => h.time.startsWith(targetPrefix));
    return {
      aqiAtTime: matchedHour ? matchedHour.aqi : air.current.aqi,
      pm25AtTime: matchedHour ? matchedHour.pm25 : air.current.pm25,
    };
  } catch {
    return { aqiAtTime: null, pm25AtTime: null };
  }
}

async function handleCreateActivity(
  req: Request,
  res: Response,
  store: ExposureRepository,
  fetchAirQuality: (lat: number, lon: number) => Promise<NormalizedAirQualityData>,
): Promise<void> {
  const parsed = CreateActivitySchema.safeParse(req.body);
  if (!parsed.success) {
    sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid exposure activity details.');
    return;
  }

  const pollutants = await resolveActivityPollutants(parsed.data, fetchAirQuality);
  const activity = store.create({
    ownerUid: getCallerUid(req),
    category: parsed.data.category,
    environment: parsed.data.environment,
    date: parsed.data.date,
    startTime: parsed.data.startTime,
    durationMinutes: parsed.data.durationMinutes,
    locationArea: parsed.data.locationArea,
    aqiAtTime: pollutants.aqiAtTime,
    pm25AtTime: pollutants.pm25AtTime,
    protectionActions: parsed.data.protectionActions,
    notes: parsed.data.notes,
  });
  res.status(201).json({ activity });
}

function handlePatchActivity(
  req: Request,
  res: Response,
  store: ExposureRepository,
): void {
  const id = String(req.params.id ?? '');
  const existing = store.findById(id);
  if (!existing || existing.ownerUid !== getCallerUid(req)) {
    sendApiError(res, 404, 'NOT_FOUND', 'Activity record not found.');
    return;
  }

  const parsed = UpdateActivitySchema.safeParse(req.body);
  if (!parsed.success) {
    sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid activity update fields.');
    return;
  }

  const d = parsed.data;
  const updated = store.update(id, {
    ...(d.category !== undefined ? { category: d.category } : {}),
    ...(d.environment !== undefined ? { environment: d.environment } : {}),
    ...(d.date !== undefined ? { date: d.date } : {}),
    ...(d.startTime !== undefined ? { startTime: d.startTime } : {}),
    ...(d.durationMinutes !== undefined ? { durationMinutes: d.durationMinutes } : {}),
    ...(d.locationArea !== undefined ? { locationArea: d.locationArea } : {}),
    ...(d.aqiAtTime !== undefined ? { aqiAtTime: d.aqiAtTime } : {}),
    ...(d.pm25AtTime !== undefined ? { pm25AtTime: d.pm25AtTime } : {}),
    ...(d.protectionActions !== undefined
      ? { protectionActions: d.protectionActions }
      : {}),
    ...(d.notes !== undefined ? { notes: d.notes } : {}),
  });
  res.json({ activity: updated });
}

async function handleSummary(
  req: Request,
  res: Response,
  store: ExposureRepository,
  fetchAirQuality: (lat: number, lon: number) => Promise<NormalizedAirQualityData>,
): Promise<void> {
  const parsed = SummaryQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid exposure summary parameters.');
    return;
  }

  const date = parsed.data.date ?? new Date().toISOString().slice(0, 10);
  const lang = parsed.data.lang ?? 'en';
  const callerUid = getCallerUid(req);
  const dayActivities = store.listByOwner(callerUid, date);
  const allActivities = store.listByOwner(callerUid);

  let forecast: NormalizedAirQualityData['forecast'] | undefined;
  if (parsed.data.lat !== undefined && parsed.data.lon !== undefined) {
    try {
      const air = await fetchAirQuality(parsed.data.lat, parsed.data.lon);
      forecast = air.forecast;
    } catch {
      forecast = undefined;
    }
  }

  res.json({
    overview: buildDailyExposureOverview({
      date,
      activities: dayActivities,
      forecast,
      lang,
    }),
    weekly: buildWeeklyExposureInsights({
      activities: allActivities,
      referenceDate: date,
      lang,
    }),
  });
}

export function createExposureRouter(deps: ExposureRouterDeps = {}): Router {
  const router = Router();
  const store = deps.store ?? defaultExposureStore;
  const fetchAirQuality = deps.fetchAirQuality ?? fetchOpenMeteoAirQuality;

  router.post('/activity', (req, res) =>
    handleCreateActivity(req, res, store, fetchAirQuality),
  );
  router.patch('/activity/:id', (req, res) => handlePatchActivity(req, res, store));
  router.delete('/activity/:id', (req, res) => {
    const id = String(req.params.id ?? '');
    const existing = store.findById(id);
    if (!existing || existing.ownerUid !== getCallerUid(req)) {
      sendApiError(res, 404, 'NOT_FOUND', 'Activity record not found.');
      return;
    }
    store.delete(id);
    res.json({ deleted: true });
  });
  router.get('/summary', (req, res) => handleSummary(req, res, store, fetchAirQuality));
  router.get('/history', (req, res) => {
    res.json({ activities: store.listByOwner(getCallerUid(req)) });
  });

  return router;
}
