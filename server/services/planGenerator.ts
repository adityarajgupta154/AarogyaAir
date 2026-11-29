import { createHash, randomUUID } from 'node:crypto';
import type { DailyProtectionPlan, RiskContext } from '../../src/types/recommendation.js';
import { validateAIResponse } from '../validation/aiResponse.js';
import { createGeminiClient, type AiClient } from './aiClient.js';
import { buildPlanUserPrompt, buildSystemPrompt } from './promptTemplates.js';

const PLAN_CACHE_TTL_MS = 15 * 60 * 1000;

interface CachedPlanEntry {
  plan: DailyProtectionPlan;
  expiresAtMs: number;
}

const aiPlanCache = new Map<string, CachedPlanEntry>();

export function buildPlanCacheKey(riskContext: RiskContext): string {
  const signature = JSON.stringify({
    location: `${riskContext.household.location.latitude.toFixed(2)},${riskContext.household.location.longitude.toFixed(2)}`,
    members: riskContext.household.members.map((m) => ({
      ageGroup: m.ageGroup,
      sensitivity: m.sensitivity,
      outdoorExposure: m.outdoorExposure,
    })),
    resources: riskContext.household.availableResources,
    lang: riskContext.household.preferredLanguage,
    band: riskContext.currentAir.aqiCategory,
    date: riskContext.currentTime.slice(0, 10),
  });
  return createHash('sha256').update(signature).digest('hex').slice(0, 24);
}

export function clearPlanCacheForTest(): void {
  aiPlanCache.clear();
}

function buildDeterministicPlan(riskContext: RiskContext): DailyProtectionPlan {
  return {
    id: `plan_${randomUUID()}`,
    generatedAt: new Date().toISOString(),
    locationLabel: riskContext.household.location.label,
    aqiCategory: riskContext.currentAir.aqiCategory,
    currentAqi: riskContext.currentAir.aqi,
    grapStage: riskContext.grapStage,
    recommendations: riskContext.baselineRecommendations,
    medicalDisclaimer: riskContext.medicalDisclaimer,
    source: 'deterministic',
  };
}

export async function generateDailyProtectionPlan(
  riskContext: RiskContext,
  aiClient: AiClient = createGeminiClient(),
): Promise<DailyProtectionPlan> {
  const cacheKey = buildPlanCacheKey(riskContext);
  const now = Date.now();
  const cached = aiPlanCache.get(cacheKey);
  if (cached && now < cached.expiresAtMs) {
    return {
      ...cached.plan,
      id: `plan_${randomUUID()}`,
      generatedAt: new Date().toISOString(),
    };
  }

  try {
    const raw = await aiClient.generateJson({
      systemPrompt: buildSystemPrompt(),
      userPrompt: buildPlanUserPrompt(riskContext),
    });

    const validation = validateAIResponse(raw, riskContext);
    if (!validation.valid) {
      return buildDeterministicPlan(riskContext);
    }

    const triggerSummary = `CPCB AQI ${riskContext.currentAir.aqi} (${riskContext.currentAir.aqiCategory}) · PM2.5 ${riskContext.currentAir.pm25} µg/m³`;
    const aiPlan: DailyProtectionPlan = {
      id: `plan_${randomUUID()}`,
      generatedAt: new Date().toISOString(),
      locationLabel: riskContext.household.location.label,
      aqiCategory: riskContext.currentAir.aqiCategory,
      currentAqi: riskContext.currentAir.aqi,
      grapStage: riskContext.grapStage,
      recommendations: validation.data.recommendations.map((rec, index) => ({
        id: `ai-rec-${index + 1}`,
        ...rec,
        dataTrigger: triggerSummary,
      })),
      medicalDisclaimer: validation.data.medicalDisclaimer,
      source: 'ai',
    };

    aiPlanCache.set(cacheKey, {
      plan: aiPlan,
      expiresAtMs: now + PLAN_CACHE_TTL_MS,
    });
    return aiPlan;
  } catch {
    return buildDeterministicPlan(riskContext);
  }
}
