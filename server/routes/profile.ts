import { Router } from 'express';
import { z } from 'zod';
import type { ApiError } from '../../src/types/recommendation.js';
import {
  defaultProfileStore,
  type ProfileRepository,
} from '../store/profileStore.js';

const SensitivityEnum = z.enum([
  'asthma',
  'copd',
  'heart_condition',
  'pregnancy',
  'allergies',
  'none',
]);

const MemberSchema = z
  .object({
    id: z.string().trim().min(1).max(64).optional(),
    ageGroup: z.enum(['child', 'adult', 'older_adult']),
    sensitivity: z
      .array(SensitivityEnum)
      .min(1)
      .refine(
        (items) => !(items.includes('none') && items.length > 1),
        'Sensitivity "none" cannot be combined with other sensitivities.',
      ),
    outdoorExposure: z.enum(['low', 'medium', 'high']),
  })
  .strict();

const CreateProfileSchema = z
  .object({
    location: z.object({
      label: z.string().trim().min(1).max(200),
      latitude: z.number().finite().min(-90).max(90),
      longitude: z.number().finite().min(-180).max(180),
    }),
    members: z.array(MemberSchema).min(1).max(10),
    schoolOrWorkTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
      .optional(),
    availableResources: z.object({
      hepaPurifier: z.boolean(),
      n95Masks: z.boolean(),
      car: z.boolean(),
      publicTransportAccess: z.boolean(),
    }),
    preferredLanguage: z.enum(['en', 'hi']),
    consentGiven: z.boolean(),
  })
  .strict();

export function createProfileRouter(
  store: ProfileRepository = defaultProfileStore,
): Router {
  const router = Router();

  router.post('/', (req, res) => {
    const parsed = CreateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      const errorBody: ApiError = {
        error: 'Invalid household profile details.',
        code: 'VALIDATION_ERROR',
      };
      res.status(400).json(errorBody);
      return;
    }

    if (!parsed.data.consentGiven) {
      const errorBody: ApiError = {
        error: 'Explicit consent is required before storing health-related profile data.',
        code: 'CONSENT_REQUIRED',
      };
      res.status(400).json(errorBody);
      return;
    }

    const profile = store.create({
      ...parsed.data,
      members: parsed.data.members.map((m, idx) => ({
        ...m,
        id: m.id ?? `member_${idx + 1}`,
      })),
    });

    res.status(201).json({ profile });
  });

  router.get('/:id', (req, res) => {
    const profile = store.findById(req.params.id);
    if (!profile) {
      const errorBody: ApiError = {
        error: 'Profile not found.',
        code: 'PROFILE_NOT_FOUND',
      };
      res.status(404).json(errorBody);
      return;
    }
    res.json({ profile });
  });

  router.delete('/:id', (req, res) => {
    const deleted = store.delete(req.params.id);
    if (!deleted) {
      const errorBody: ApiError = {
        error: 'Profile not found.',
        code: 'PROFILE_NOT_FOUND',
      };
      res.status(404).json(errorBody);
      return;
    }
    res.json({ deleted: true });
  });

  return router;
}
