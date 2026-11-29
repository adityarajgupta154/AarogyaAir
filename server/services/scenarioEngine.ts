import { EMISSION_FACTORS, calculateModeShiftEstimate } from './emissionCalculator.js';
import type {
  ScenarioMetricPair,
  ScenarioSimulationInput,
  ScenarioSimulationResult,
} from '../../src/types/scenarios.js';

function pctDelta(baseline: number, alt: number): number | null {
  if (!Number.isFinite(baseline) || baseline <= 0) return null;
  return Math.round(((alt - baseline) / baseline) * 100);
}

function appendOutdoorTimingScenario(
  input: ScenarioSimulationInput,
  isHindi: boolean,
  estimatedResults: ScenarioMetricPair[],
  assumptions: string[],
): void {
  const hours = input.outdoorDurationMinutes / 60;
  const baseExp = Math.round((input.baselineAqi / 50) * hours * 1.2 * 100) / 100;
  const altExp = Math.round((input.alternativeAqi / 50) * hours * 1.2 * 100) / 100;

  estimatedResults.push({
    label: isHindi ? 'बाहरी गतिविधि सापेक्ष संपर्क सूचकांक' : 'Relative Outdoor Exposure Index',
    unit: 'index pts',
    baseline: baseExp,
    alternative: altExp,
    deltaPercent: pctDelta(baseExp, altExp),
    classification: 'estimated',
  });
  assumptions.push(
    isHindi
      ? `बाहरी अवधि: ${input.outdoorDurationMinutes} मिनट, पैदल/सामान्य भार: 1.2×, संदर्भ सूचक: AQI / 50।`
      : `Outdoor timing model uses ${input.outdoorDurationMinutes} min duration, 1.2× active weight, and normalized CPCB AQI / 50.`,
  );
}

function appendTransportScenario(
  input: ScenarioSimulationInput,
  isHindi: boolean,
  calculatedResults: ScenarioMetricPair[],
  assumptions: string[],
): string | undefined {
  const baseCo2 =
    Math.round(
      ((EMISSION_FACTORS[input.baselineTransport].co2eGramsPerKm *
        input.commuteDistanceKm) /
        1000) *
        100,
    ) / 100;
  const altCo2 =
    Math.round(
      ((EMISSION_FACTORS[input.alternativeTransport].co2eGramsPerKm *
        input.commuteDistanceKm) /
        1000) *
        100,
    ) / 100;

  calculatedResults.push({
    label: isHindi ? 'अनुमानित यात्रा CO2e उत्सर्जन' : 'Trip Travel Emissions (CO2e)',
    unit: 'kg CO2e',
    baseline: baseCo2,
    alternative: altCo2,
    deltaPercent: pctDelta(baseCo2, altCo2),
    classification: 'calculated',
  });

  const shiftEstimate = calculateModeShiftEstimate(
    input.baselineTransport,
    input.alternativeTransport,
    input.commuteDistanceKm,
  );
  assumptions.push(...shiftEstimate.assumptions);

  const activeAlt =
    input.alternativeTransport === 'walking' || input.alternativeTransport === 'cycling';
  if (activeAlt && input.baselineAqi >= 201) {
    return isHindi
      ? `वर्तमान AQI ${input.baselineAqi} (खराब/गंभीर) है — पैदल या साइकिल से कण संपर्क बढ़ सकता है। ढका सार्वजनिक परिवहन चुनें।`
      : `Baseline AQI is ${input.baselineAqi} (Poor+). Active travel (walking/cycling) can increase fine-particle intake; covered public transit is safer.`;
  }
  return undefined;
}

interface IndoorScenarioCtx {
  input: ScenarioSimulationInput;
  isHindi: boolean;
  calculatedResults: ScenarioMetricPair[];
  estimatedResults: ScenarioMetricPair[];
  assumptions: string[];
  unavailableMeasurements: string[];
}

function appendIndoorScenario(ctx: IndoorScenarioCtx): void {
  const {
    input,
    isHindi,
    calculatedResults,
    estimatedResults,
    assumptions,
    unavailableMeasurements,
  } = ctx;
  const roomSqFt = input.roomAreaSqFt;
  const cadrCfm = input.purifierCadrCfm;
  const validRoom = roomSqFt !== undefined && Number.isFinite(roomSqFt) && roomSqFt > 0;
  const validCadr = cadrCfm !== undefined && Number.isFinite(cadrCfm) && cadrCfm > 0;

  if (validRoom && validCadr) {
    const requiredCadr = Math.round(((roomSqFt * 2) / 3) * 10) / 10;
    const ratioPct = Math.min(100, Math.round((cadrCfm / requiredCadr) * 100));
    calculatedResults.push({
      label: isHindi
        ? 'EPA 2/3 CADR कमरा क्षमता अनुपात'
        : 'EPA 2/3 Clean-Room CADR Adequacy',
      unit: '% of EPA target',
      baseline: 0,
      alternative: ratioPct,
      deltaPercent: null,
      classification: 'calculated',
    });

    const baseIndoorFactor = 0.45;
    let altFactor = 0.35;
    if (input.windowsClosedDuringPeak) altFactor *= 0.85;
    if (input.reduceIndoorSmokeSources) altFactor *= 0.85;
    const altIndoorFactor = Math.max(
      0.18,
      Math.round(altFactor * (1 - 0.42 * (ratioPct / 100)) * 100) / 100,
    );

    estimatedResults.push({
      label: isHindi ? 'अनुमानित इनडोर घुसपैठ गुणांक' : 'Estimated Indoor Infiltration Factor',
      unit: '× ambient',
      baseline: baseIndoorFactor,
      alternative: altIndoorFactor,
      deltaPercent: pctDelta(baseIndoorFactor, altIndoorFactor),
      classification: 'estimated',
    });
    assumptions.push(
      isHindi
        ? `कमरा ${roomSqFt} sq ft के लिए EPA न्यूनतम CADR ${requiredCadr} CFM; खिड़कियाँ बंद और स्रोत नियंत्रण लागू।`
        : `EPA 2/3 target for ${roomSqFt} sq ft is ${requiredCadr} CFM; indoor attenuation reflects sealed-room and source-reduction practices.`,
    );
  } else {
    unavailableMeasurements.push(
      isHindi
        ? 'इनडोर CADR अनुपात की गणना के लिए कमरे का क्षेत्रफल (sq ft) और प्यूरीफ़ायर CADR (CFM) दोनों आवश्यक हैं।'
        : 'Numerical indoor CADR coverage was skipped because valid room area (sq ft) and purifier CADR (CFM) were not both provided.',
    );
  }

  unavailableMeasurements.push(
    isHindi
      ? 'घर के अंदर का वास्तविक PM2.5 सेंसर माप उपलब्ध नहीं है (मॉडल-आधारित सापेक्ष अनुमान दिखाया गया है)।'
      : 'Real-time indoor laser particle sensor readings are unavailable; modeled attenuation is shown.',
  );
}

export function simulateScenario(
  input: ScenarioSimulationInput,
): ScenarioSimulationResult {
  const isHindi = (input.lang ?? 'en') === 'hi';
  const calculatedResults: ScenarioMetricPair[] = [];
  const estimatedResults: ScenarioMetricPair[] = [];
  const assumptions: string[] = [];
  const unavailableMeasurements: string[] = [];
  let safetyNotice: string | undefined;

  if (input.type === 'outdoor_timing' || input.type === 'daily_routine') {
    appendOutdoorTimingScenario(input, isHindi, estimatedResults, assumptions);
  }
  if (input.type === 'transport_change' || input.type === 'daily_routine') {
    safetyNotice = appendTransportScenario(
      input,
      isHindi,
      calculatedResults,
      assumptions,
    );
  }
  if (input.type === 'indoor_air' || input.type === 'daily_routine') {
    appendIndoorScenario({
      input,
      isHindi,
      calculatedResults,
      estimatedResults,
      assumptions,
      unavailableMeasurements,
    });
  }

  const summaryLines = [
    `AarogyaAir What-If Summary (${input.type.replace(/_/g, ' ')})`,
    ...calculatedResults.map(
      (m) =>
        `- ${m.label}: ${m.baseline ?? 'N/A'} -> ${m.alternative ?? 'N/A'} ${m.unit}`,
    ),
    ...estimatedResults.map(
      (m) =>
        `- ${m.label}: ${m.baseline ?? 'N/A'} -> ${m.alternative ?? 'N/A'} ${m.unit}${
          m.deltaPercent !== null ? ` (${m.deltaPercent}%)` : ''
        }`,
    ),
    'Note: Relative environmental scenario estimate only — not medical advice.',
  ];

  return {
    type: input.type,
    calculatedResults,
    estimatedResults,
    assumptions,
    unavailableMeasurements,
    safetyNotice,
    summaryText: summaryLines.join('\n'),
    disclaimer: isHindi
      ? 'यह मॉडल-आधारित पर्यावरणीय तुलना है — चिकित्सा निदान या सटीक व्यक्तिगत माप नहीं।'
      : 'Relative modeled environmental scenario comparison only — not clinical advice or a personal particle reading.',
  };
}
