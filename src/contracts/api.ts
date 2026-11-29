import { z } from 'zod';

export const ErrorCodeSchema = z.enum([
  'VALIDATION_ERROR',
  'CONSENT_REQUIRED',
  'UNAUTHORIZED',
  'INVALID_TOKEN',
  'FORBIDDEN',
  'PROFILE_NOT_FOUND',
  'NOT_FOUND',
  'UPSTREAM_ERROR',
  'RATE_LIMITED',
  'INTERNAL_ERROR',
]);

export const ApiErrorSchema = z.object({
  error: z.object({
    code: ErrorCodeSchema,
    message: z.string(),
  }),
});

export type ApiErrorContract = z.infer<typeof ApiErrorSchema>;

export const SensitivityEnum = z.enum([
  'asthma',
  'copd',
  'heart_condition',
  'pregnancy',
  'allergies',
  'none',
]);

export const MemberContractSchema = z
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

export const CreateProfileContractSchema = z
  .object({
    location: z
      .object({
        label: z.string().trim().min(1).max(200),
        latitude: z.number().finite().min(-90).max(90),
        longitude: z.number().finite().min(-180).max(180),
      })
      .strict(),
    members: z.array(MemberContractSchema).min(1).max(10),
    schoolOrWorkTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
      .optional(),
    availableResources: z
      .object({
        hepaPurifier: z.boolean(),
        n95Masks: z.boolean(),
        car: z.boolean(),
        publicTransportAccess: z.boolean(),
      })
      .strict(),
    preferredLanguage: z.enum(['en', 'hi']),
    consentGiven: z.boolean(),
  })
  .strict();

export const PlanRequestContractSchema = z
  .object({
    profileId: z.string().trim().startsWith('prof_').max(64),
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
  })
  .strict();

export const TransportContractEnum = z.enum([
  'walking',
  'cycling',
  'public_transport',
  'carpool',
  'ev',
  'petrol_car',
  'diesel_car',
  'two_wheeler',
]);

export const SimulationInputContractSchema = z
  .object({
    type: z.enum(['outdoor_timing', 'transport_change', 'indoor_air', 'daily_routine']),
    outdoorDurationMinutes: z.number().finite().min(5).max(720),
    baselineAqi: z.number().finite().min(0).max(999),
    alternativeAqi: z.number().finite().min(0).max(999),
    baselineTransport: TransportContractEnum,
    alternativeTransport: TransportContractEnum,
    commuteDistanceKm: z.number().finite().positive().max(200),
    roomAreaSqFt: z.number().finite().positive().max(5000).optional(),
    purifierCadrCfm: z.number().finite().positive().max(2000).optional(),
    windowsClosedDuringPeak: z.boolean(),
    reduceIndoorSmokeSources: z.boolean(),
    lang: z.enum(['en', 'hi']).optional(),
  })
  .strict();

export const AlertPreferencesContractSchema = z
  .object({
    aqiThreshold: z.number().finite().min(50).max(500),
    morningDigest: z.boolean(),
    eveningSummary: z.boolean(),
    forecastAlerts: z.boolean(),
    quietHoursEnabled: z.boolean(),
    quietStart: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    quietEnd: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    language: z.enum(['en', 'hi']),
    channels: z
      .array(z.enum(['in_app', 'web_push']))
      .min(1)
      .max(2),
    fcmToken: z.string().trim().max(512).optional(),
  })
  .strict();
