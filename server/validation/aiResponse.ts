import { z } from 'zod';
import { ACTION_IDS, type RiskContext } from '../../src/types/recommendation.js';

export const AIRecommendationSchema = z.object({
  actionId: z.enum(ACTION_IDS),
  timeWindow: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(120),
  action: z.string().trim().min(1).max(320),
  reason: z.string().trim().min(1).max(520),
  impact: z.string().trim().min(1).max(320),
  confidence: z.enum(['high', 'medium', 'low']),
  category: z.enum([
    'outdoor_activity',
    'commute',
    'indoor_air',
    'health_precaution',
    'low_emission',
  ]),
  evidenceLinks: z.array(z.string().url()).max(3),
});

export const AIResponseSchema = z.object({
  recommendations: z.array(AIRecommendationSchema).min(1).max(12),
  medicalDisclaimer: z.string().trim().min(10).max(500),
});

export type ValidatedAIResponse = z.infer<typeof AIResponseSchema>;

const UNSAFE_CLAIM_PATTERNS = [
  /\b(diagnose|diagnosis|prescribe|prescription|dosage)\b/i,
  /\b\d+\s*(mg|ml)\b/i,
  /\b(cure|cures|cured)\b/i,
  /\byou have (asthma|copd|heart disease|bronchitis)\b/i,
  /\b(eliminates?|removes? all|100%\s*(safe|protection|clean)|completely safe|guaranteed protection)\b/i,
  /\b(rewire|modify electrical|confront polluters)\b/i,
];

function collectAllowedAirNumbers(ctx: RiskContext): Set<number> {
  const allowed = new Set<number>([
    5,
    15, // WHO 24h & annual PM2.5 guidelines
    50,
    100,
    200,
    201,
    300,
    301,
    400,
    401,
    450,
    Math.round(ctx.currentAir.aqi),
    Math.round(ctx.currentAir.pm25),
    Math.round(ctx.currentAir.pm10),
    ctx.currentAir.aqi,
    ctx.currentAir.pm25,
    ctx.currentAir.pm10,
  ]);

  if (ctx.currentAir.no2 !== undefined) allowed.add(Math.round(ctx.currentAir.no2));
  if (ctx.currentAir.o3 !== undefined) allowed.add(Math.round(ctx.currentAir.o3));
  if (ctx.currentAir.usAqi !== undefined) allowed.add(Math.round(ctx.currentAir.usAqi));
  if (ctx.nextSafeWindow) allowed.add(Math.round(ctx.nextSafeWindow.expectedAqi));

  for (const hour of ctx.forecast.slice(0, 24)) {
    allowed.add(Math.round(hour.aqi));
    allowed.add(Math.round(hour.pm25));
    allowed.add(Math.round(hour.pm10));
    allowed.add(hour.aqi);
    allowed.add(hour.pm25);
    allowed.add(hour.pm10);
  }

  return allowed;
}

function hasFabricatedAirNumbers(text: string, allowed: Set<number>): boolean {
  const labelPattern =
    /(?:aqi|pm\s*2\.?5|pm\s*10)\s*(?:is|of|at|:|=|~|≈|near)?\s*(\d+(?:\.\d+)?)/gi;
  const unitPattern = /(\d+(?:\.\d+)?)\s*(?:µg\/m³|ug\/m3)/gi;

  for (const pattern of [labelPattern, unitPattern]) {
    for (const match of text.matchAll(pattern)) {
      const value = Number(match[1]);
      if (
        Number.isFinite(value) &&
        !allowed.has(value) &&
        !allowed.has(Math.round(value))
      ) {
        return true;
      }
    }
  }
  return false;
}

export type AIValidationResult =
  { valid: true; data: ValidatedAIResponse } | { valid: false; reason: string };

export function hasUnsafeMedicalClaims(text: string): boolean {
  return UNSAFE_CLAIM_PATTERNS.some((pattern) => pattern.test(text));
}

export function validateTextAgainstRiskContext(
  text: string,
  riskContext: RiskContext,
): { valid: true } | { valid: false; reason: string } {
  if (hasUnsafeMedicalClaims(text)) {
    return { valid: false, reason: 'unsafe_or_medical_claim' };
  }
  const allowedNumbers = collectAllowedAirNumbers(riskContext);
  if (hasFabricatedAirNumbers(text, allowedNumbers)) {
    return { valid: false, reason: 'fabricated_air_quality_number' };
  }
  return { valid: true };
}

export function validateAIResponse(
  raw: unknown,
  riskContext: RiskContext,
): AIValidationResult {
  const parsed = AIResponseSchema.safeParse(raw);
  if (!parsed.success) {
    return { valid: false, reason: 'schema_validation_failed' };
  }

  const allowedNumbers = collectAllowedAirNumbers(riskContext);

  for (const rec of parsed.data.recommendations) {
    const combinedText = `${rec.title} ${rec.action} ${rec.reason} ${rec.impact}`;

    if (UNSAFE_CLAIM_PATTERNS.some((pattern) => pattern.test(combinedText))) {
      return { valid: false, reason: 'unsafe_or_medical_claim' };
    }

    if (hasFabricatedAirNumbers(`${rec.reason} ${rec.impact}`, allowedNumbers)) {
      return { valid: false, reason: 'fabricated_air_quality_number' };
    }

    if (
      rec.actionId === 'choose_walking_or_cycling' &&
      riskContext.currentAir.aqi >= 201
    ) {
      return { valid: false, reason: 'contradicts_aqi_safety_gate' };
    }

    if (
      rec.actionId === 'run_purifier' &&
      !riskContext.household.availableResources.hepaPurifier
    ) {
      return { valid: false, reason: 'contradicts_available_resources' };
    }
  }

  return { valid: true, data: parsed.data };
}
