import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import {
  buildDeterministicAdvisory,
  hasPrivateOrUnsafeAdvisoryContent,
  sanitizePublicText,
} from '../../src/lib/communityTemplates.js';
import type { PreferredLanguage } from '../../src/types/household.js';
import type {
  AdvisoryAudience,
  CommunityAdvisory,
  RiskContext,
} from '../../src/types/recommendation.js';
import { createGeminiClient, type AiClient } from './aiClient.js';

const AdvisoryAIOutputSchema = z.object({
  advisoryText: z.string().trim().min(40).max(1600),
  medicalDisclaimer: z.string().trim().min(10).max(400),
});

export interface CommunityAdvisoryInput {
  communityName: string;
  locationLabel: string;
  audience: AdvisoryAudience;
  riskContext: RiskContext;
  availableResources?: string[];
  customNote?: string;
  lang?: PreferredLanguage;
}

function hasFabricatedNumbers(text: string, riskContext: RiskContext): boolean {
  const allowed = new Set<number>([
    riskContext.currentAir.aqi,
    Math.round(riskContext.currentAir.aqi),
    riskContext.currentAir.pm25,
    Math.round(riskContext.currentAir.pm25),
    15,
  ]);
  if (riskContext.nextSafeWindow) {
    allowed.add(Math.round(riskContext.nextSafeWindow.expectedAqi));
  }

  const pattern = /(?:aqi|pm\s*2\.?5)\s*(?:is|of|at|:)?\s*(\d+(?:\.\d+)?)/gi;
  for (const match of text.matchAll(pattern)) {
    const val = Number(match[1]);
    if (Number.isFinite(val) && !allowed.has(val) && !allowed.has(Math.round(val))) {
      return true;
    }
  }
  return false;
}

export async function generateCommunityAdvisory(
  input: CommunityAdvisoryInput,
  aiClient?: AiClient,
): Promise<CommunityAdvisory> {
  const lang = input.lang ?? input.riskContext.household.preferredLanguage ?? 'en';
  const fallback = buildDeterministicAdvisory({
    communityName: input.communityName,
    locationLabel: input.locationLabel,
    audience: input.audience,
    currentAqi: input.riskContext.currentAir.aqi,
    aqiCategory: input.riskContext.currentAir.aqiCategory,
    grapStage: input.riskContext.grapStage,
    nextSafeWindow: input.riskContext.nextSafeWindow,
    availableResources: input.availableResources,
    customNote: input.customNote,
    lang,
  });

  if (!aiClient) {
    return fallback;
  }

  try {
    const client = aiClient ?? createGeminiClient();
    const systemPrompt = [
      'You write calm, concise, inclusive WhatsApp/SMS community air-quality advisories in India.',
      'STRICT RULES:',
      '1. Respond ONLY in JSON: { "advisoryText": string, "medicalDisclaimer": string }.',
      '2. Include: AQI status, safe outdoor timing, sensitive-group precautions, indoor air actions, low-emission requests, and a medical/emergency disclaimer.',
      '3. NEVER invent AQI or PM2.5 numbers, diagnose/prescribe, use fear-based language, or include personal names, phone numbers, or home addresses.',
    ].join('\n');

    const userPrompt = JSON.stringify({
      communityName: input.communityName,
      locationLabel: input.locationLabel,
      audience: input.audience,
      preferredLanguage: lang,
      currentAir: {
        aqi: input.riskContext.currentAir.aqi,
        aqiCategory: input.riskContext.currentAir.aqiCategory,
        grapStage: input.riskContext.grapStage,
      },
      nextSafeWindow: input.riskContext.nextSafeWindow,
      availableResources: input.availableResources ?? [],
      customNote: input.customNote ? sanitizePublicText(input.customNote) : undefined,
    });

    const raw = await client.generateJson({ systemPrompt, userPrompt });
    const parsed = AdvisoryAIOutputSchema.safeParse(raw);
    if (!parsed.success) {
      return fallback;
    }

    const { advisoryText, medicalDisclaimer } = parsed.data;
    if (
      hasPrivateOrUnsafeAdvisoryContent(advisoryText) ||
      hasFabricatedNumbers(advisoryText, input.riskContext)
    ) {
      return fallback;
    }

    return {
      id: `adv_${randomUUID().slice(0, 8)}`,
      communityName: input.communityName,
      generatedAt: new Date().toISOString(),
      audience: input.audience,
      locationLabel: input.locationLabel,
      aqiCategory: input.riskContext.currentAir.aqiCategory,
      currentAqi: input.riskContext.currentAir.aqi,
      advisoryText,
      characterCount: advisoryText.length,
      medicalDisclaimer,
      source: 'ai',
    };
  } catch {
    return fallback;
  }
}
