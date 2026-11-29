import { Router } from 'express';
import { z } from 'zod';
import { AlertPreferencesContractSchema } from '../../src/contracts/api.js';
import { getCallerUid } from '../middleware/auth.js';
import { sendApiError } from '../middleware/errorHandler.js';
import { evaluatePredictiveAlerts } from '../services/alertEngine.js';
import {
  fetchOpenMeteoAirQuality,
  type NormalizedAirQualityData,
} from '../services/openMeteo.js';
import { defaultAlertStore, type AlertRepository } from '../store/alertStore.js';

const EvaluateSchema = z
  .object({
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
    hasSensitiveMembers: z.boolean().optional(),
  })
  .strict();

const ReadPatchSchema = z
  .object({
    read: z.boolean().optional(),
    dismissed: z.boolean().optional(),
  })
  .strict();

export interface AlertsRouterDeps {
  store?: AlertRepository;
  fetchAirQuality?: (lat: number, lon: number) => Promise<NormalizedAirQualityData>;
}

export function createAlertsRouter(deps: AlertsRouterDeps = {}): Router {
  const router = Router();
  const store = deps.store ?? defaultAlertStore;
  const fetchAirQuality = deps.fetchAirQuality ?? fetchOpenMeteoAirQuality;

  router.get('/', (req, res) => {
    const callerUid = getCallerUid(req);
    const alerts = store.listAlerts(callerUid);
    const preferences = store.getPreferences(callerUid);
    res.json({
      alerts,
      unreadCount: alerts.filter((a) => !a.read).length,
      preferences,
    });
  });

  router.post('/preferences', (req, res) => {
    const parsed = AlertPreferencesContractSchema.safeParse(req.body);
    if (!parsed.success) {
      sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid alert preference settings.');
      return;
    }

    const saved = store.savePreferences({
      ownerUid: getCallerUid(req),
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    });
    res.json({ preferences: saved });
  });

  router.post('/evaluate', async (req, res) => {
    const parsed = EvaluateSchema.safeParse(req.body);
    if (!parsed.success) {
      sendApiError(
        res,
        400,
        'VALIDATION_ERROR',
        'Provide valid latitude and longitude to evaluate forecast alerts.',
      );
      return;
    }

    const callerUid = getCallerUid(req);
    try {
      const airData = await fetchAirQuality(parsed.data.latitude, parsed.data.longitude);
      const preferences = store.getPreferences(callerUid);
      const existing = store.listAlerts(callerUid);
      const created = evaluatePredictiveAlerts({
        ownerUid: callerUid,
        current: airData.current,
        forecast: airData.forecast,
        preferences,
        hasSensitiveMembers: parsed.data.hasSensitiveMembers,
        existingAlerts: existing,
      });

      store.addAlerts(created);
      const all = store.listAlerts(callerUid);
      res.json({
        newlyCreated: created.length,
        alerts: all,
        unreadCount: all.filter((a) => !a.read).length,
      });
    } catch {
      sendApiError(
        res,
        502,
        'UPSTREAM_ERROR',
        'Unable to evaluate forecast alerts while air-quality data is unavailable.',
      );
    }
  });

  router.patch('/:id/read', (req, res) => {
    const existing = store.findAlertById(req.params.id);
    if (!existing || existing.ownerUid !== getCallerUid(req)) {
      sendApiError(res, 404, 'NOT_FOUND', 'Alert not found.');
      return;
    }

    const parsed = ReadPatchSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid alert state update.');
      return;
    }

    const updated = store.updateAlertState(req.params.id, {
      ...(parsed.data.read !== undefined ? { read: parsed.data.read } : {}),
      ...(parsed.data.dismissed !== undefined
        ? { dismissed: parsed.data.dismissed }
        : {}),
    });
    res.json({ alert: updated });
  });

  return router;
}
