import { Router } from 'express';
import { CreateProfileContractSchema } from '../../src/contracts/api.js';
import { getCallerUid } from '../middleware/auth.js';
import { sendApiError } from '../middleware/errorHandler.js';
import { defaultAlertStore } from '../store/alertStore.js';
import { defaultExposureStore } from '../store/exposureStore.js';
import { defaultInstitutionStore } from '../store/institutionStore.js';
import { defaultProfileStore, type ProfileRepository } from '../store/profileStore.js';
import { defaultScenarioStore } from '../store/scenarioStore.js';

export function createProfileRouter(
  store: ProfileRepository = defaultProfileStore,
): Router {
  const router = Router();

  router.post('/', (req, res) => {
    const parsed = CreateProfileContractSchema.safeParse(req.body);
    if (!parsed.success) {
      sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid household profile details.');
      return;
    }

    if (!parsed.data.consentGiven) {
      sendApiError(
        res,
        400,
        'CONSENT_REQUIRED',
        'Explicit consent is required before storing health-related profile data.',
      );
      return;
    }

    const callerUid = getCallerUid(req);
    const profile = store.create({
      ...parsed.data,
      ownerUid: callerUid,
      members: parsed.data.members.map((m, idx) => ({
        ...m,
        id: m.id ?? `member_${idx + 1}`,
      })),
    });

    res.status(201).json({ profile });
  });

  router.delete('/account', (req, res) => {
    const callerUid = getCallerUid(req);
    const profilesRemoved = store.deleteByOwner(callerUid);
    const activitiesRemoved = defaultExposureStore.deleteByOwner(callerUid);
    const alertsRemoved = defaultAlertStore.deleteByOwner(callerUid);
    const scenariosRemoved = defaultScenarioStore.deleteByOwner(callerUid);
    const institutionsTouched = defaultInstitutionStore.removeUserReferences(callerUid);

    res.json({
      deleted: true,
      purged: {
        profilesRemoved,
        activitiesRemoved,
        alertsRemoved,
        scenariosRemoved,
        institutionsTouched,
      },
    });
  });

  router.get('/:id', (req, res) => {
    const profile = store.findById(req.params.id);
    const callerUid = getCallerUid(req);
    if (!profile || (profile.ownerUid && profile.ownerUid !== callerUid)) {
      sendApiError(res, 404, 'PROFILE_NOT_FOUND', 'Profile not found.');
      return;
    }
    res.json({ profile });
  });

  router.delete('/:id', (req, res) => {
    const existing = store.findById(req.params.id);
    const callerUid = getCallerUid(req);
    if (!existing || (existing.ownerUid && existing.ownerUid !== callerUid)) {
      sendApiError(res, 404, 'PROFILE_NOT_FOUND', 'Profile not found.');
      return;
    }
    store.delete(req.params.id);
    res.json({ deleted: true });
  });

  return router;
}
