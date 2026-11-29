import { randomUUID } from 'node:crypto';
import type {
  DailyProtectionPlan,
  RiskContext,
} from '../../src/types/recommendation.js';
import { validateAIResponse } from '../validation/aiResponse.js';
import { createGeminiClient, type AiClient } from './aiClient.js';
import {
  buildPlanUserPrompt,
  buildSystemPrompt,
} from './promptTemplates.js';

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

    return {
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
  } catch {
    return buildDeterministicPlan(riskContext);
  }
}
