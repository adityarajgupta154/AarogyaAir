import type { AqiCategory } from '../types/airQuality.js';
import type { PreferredLanguage } from '../types/household.js';
import type {
  EmissionAlternative,
  IdlingEstimate,
  LowEmissionResult,
  TransportMode,
} from '../types/recommendation.js';

export interface ModeFactor {
  co2eGramsPerKm: number;
  fuelLitersPerKm: number;
  basisEn: string;
  basisHi: string;
}

export const EMISSION_FACTORS: Record<TransportMode, ModeFactor> = {
  walking: {
    co2eGramsPerKm: 0,
    fuelLitersPerKm: 0,
    basisEn: 'Approx. walking factor: 0 g CO2e/km (zero tailpipe/grid emissions).',
    basisHi: 'अनुमानित पैदल कारक: 0 g CO2e/km (कोई ईंधन उत्सर्जन नहीं)।',
  },
  cycling: {
    co2eGramsPerKm: 0,
    fuelLitersPerKm: 0,
    basisEn: 'Approx. cycling factor: 0 g CO2e/km (human-powered travel).',
    basisHi: 'अनुमानित साइकिल कारक: 0 g CO2e/km।',
  },
  public_transport: {
    co2eGramsPerKm: 40,
    fuelLitersPerKm: 0,
    basisEn:
      'Approx. public transit/metro factor: 40 g CO2e/passenger-km (published metro energy data).',
    basisHi: 'अनुमानित मेट्रो/सार्वजनिक परिवहन कारक: 40 g CO2e/यात्री-किमी।',
  },
  ev: {
    co2eGramsPerKm: 50,
    fuelLitersPerKm: 0,
    basisEn: 'Approx. EV factor: 50 g CO2e/km (India electricity grid average estimate).',
    basisHi: 'अनुमानित EV कारक: 50 g CO2e/किमी (भारतीय बिजली ग्रिड औसत)।',
  },
  two_wheeler: {
    co2eGramsPerKm: 60,
    fuelLitersPerKm: 0.033,
    basisEn: 'Approx. two-wheeler factor: 60 g CO2e/km (~30 km/L average scooter).',
    basisHi: 'अनुमानित दोपहिया कारक: 60 g CO2e/किमी (~30 किमी/लीटर)।',
  },
  carpool: {
    co2eGramsPerKm: 96,
    fuelLitersPerKm: 0.042,
    basisEn: 'Approx. 2-person carpool factor: 96 g CO2e/km (shared solo petrol car).',
    basisHi: 'अनुमानित 2-व्यक्ति कारपूल कारक: 96 g CO2e/किमी।',
  },
  diesel_car: {
    co2eGramsPerKm: 171,
    fuelLitersPerKm: 0.071,
    basisEn: 'Approx. diesel car factor: 171 g CO2e/km (~14 km/L, IPCC defaults).',
    basisHi: 'अनुमानित डीज़ल कार कारक: 171 g CO2e/किमी (~14 किमी/लीटर)।',
  },
  petrol_car: {
    co2eGramsPerKm: 192,
    fuelLitersPerKm: 0.083,
    basisEn: 'Approx. petrol car factor: 192 g CO2e/km (~12 km/L, IPCC defaults).',
    basisHi: 'अनुमानित पेट्रोल कार कारक: 192 g CO2e/किमी (~12 किमी/लीटर)।',
  },
};

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateModeShiftEstimate(
  currentMode: TransportMode,
  suggestedMode: TransportMode,
  distanceKm: number,
  lang: PreferredLanguage = 'en',
  safetyNote?: string,
): EmissionAlternative {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
    throw new Error('Trip distance must be greater than 0 km.');
  }

  const cur = EMISSION_FACTORS[currentMode];
  const sug = EMISSION_FACTORS[suggestedMode];

  const currentKg = round2((cur.co2eGramsPerKm * distanceKm) / 1000);
  const suggestedKg = round2((sug.co2eGramsPerKm * distanceKm) / 1000);
  const savedKg = round2(Math.max(0, currentKg - suggestedKg));

  const fuelSavedRaw = (cur.fuelLitersPerKm - sug.fuelLitersPerKm) * distanceKm;
  const estimatedFuelSavedLiters =
    cur.fuelLitersPerKm > 0 && fuelSavedRaw > 0 ? round2(fuelSavedRaw) : undefined;

  const assumptions = [
    lang === 'hi' ? cur.basisHi : cur.basisEn,
    lang === 'hi' ? sug.basisHi : sug.basisEn,
    lang === 'hi'
      ? 'सभी मान सामान्य उत्सर्जन कारकों पर आधारित अनुमान हैं, सटीक माप नहीं।'
      : 'All figures are approximate estimates based on standard average factors, not exact measurements.',
  ];

  const directImpact =
    lang === 'hi'
      ? `${distanceKm} किमी की यात्रा में लगभग ${savedKg} किग्रा CO2e उत्सर्जन घट सकता है।`
      : `Approx. ${savedKg} kg CO2e saved on this ${distanceKm} km trip, reducing local tailpipe exhaust.`;

  return {
    currentMode,
    suggestedMode,
    distanceKm,
    estimatedCo2eCurrentKg: currentKg,
    estimatedCo2eSuggestedKg: suggestedKg,
    estimatedCo2eSavedKg: savedKg,
    estimatedFuelSavedLiters,
    directImpact,
    assumptions,
    safetyNote,
  };
}

export function calculateIdlingEstimate(
  idleMinutes = 10,
  lang: PreferredLanguage = 'en',
): IdlingEstimate {
  const safeMinutes = Math.max(0, idleMinutes);
  // Approx. 0.015 L fuel and 0.035 kg CO2e per minute of passenger car idling.
  const estimatedFuelSavedLiters = round2(safeMinutes * 0.015);
  const estimatedCo2eSavedKg = round2(safeMinutes * 0.035);

  const note =
    lang === 'hi'
      ? `अनुमान: 30 सेकंड से अधिक रुकने पर इंजन बंद रखने से ${safeMinutes} मिनट में ~${estimatedFuelSavedLiters} ली. ईंधन और ~${estimatedCo2eSavedKg} किग्रा CO2e बचता है।`
      : `Estimate: switching off the engine during stops over 30s avoids ~${estimatedFuelSavedLiters} L fuel and ~${estimatedCo2eSavedKg} kg CO2e per ${safeMinutes} min of idling.`;

  return {
    idleMinutes: safeMinutes,
    estimatedCo2eSavedKg,
    estimatedFuelSavedLiters,
    note,
  };
}

export interface LowEmissionInput {
  currentMode: TransportMode;
  distanceKm: number;
  tripPurpose: string;
  currentAqi: number;
  aqiCategory: AqiCategory;
  idleMinutes?: number;
  lang?: PreferredLanguage;
}

function buildEmissionSafetyNote(
  aqi: number,
  aqiCategory: AqiCategory,
  isHindi: boolean,
): string | undefined {
  if (aqi <= 200) return undefined;
  if (aqi >= 401) {
    return isHindi
      ? `AQI ${aqi} (${aqiCategory}) है — पैदल व साइकिल विकल्प हटा दिए गए हैं। केवल आवश्यक होने पर ढका हुआ परिवहन चुनें या यात्रा टालें।`
      : `Outdoor walking and cycling suppressed — AQI is ${aqi} (${aqiCategory.replace('_', ' ')}). Delay non-essential trips or use enclosed transit.`;
  }
  return isHindi
    ? `AQI ${aqi} (${aqiCategory}) है — खुली पैदल/साइकिल यात्रा के बजाय ढका हुआ सार्वजनिक परिवहन या कारपूल चुनें।`
    : `Walking and cycling suppressed — AQI is ${aqi} (${aqiCategory.replace('_', ' ')}). Prefer covered public transport or carpooling.`;
}

export function suggestLowEmissionAlternatives(
  input: LowEmissionInput,
): LowEmissionResult {
  if (!Number.isFinite(input.distanceKm) || input.distanceKm <= 0) {
    throw new Error('Trip distance must be greater than 0 km.');
  }

  const lang = input.lang ?? 'en';
  const outdoorSafe = input.currentAqi <= 200;
  const safetyNote = buildEmissionSafetyNote(
    input.currentAqi,
    input.aqiCategory,
    lang === 'hi',
  );

  const candidateModes: TransportMode[] = [];
  if (outdoorSafe && input.distanceKm <= 2.5) candidateModes.push('walking');
  if (outdoorSafe && input.distanceKm <= 8) candidateModes.push('cycling');
  candidateModes.push('public_transport', 'carpool', 'ev');

  const currentFactor = EMISSION_FACTORS[input.currentMode].co2eGramsPerKm;
  const alternatives = candidateModes
    .filter(
      (mode) =>
        mode !== input.currentMode &&
        EMISSION_FACTORS[mode].co2eGramsPerKm < currentFactor,
    )
    .map((mode) =>
      calculateModeShiftEstimate(
        input.currentMode,
        mode,
        input.distanceKm,
        lang,
        safetyNote,
      ),
    );

  // If user already uses a very clean mode (e.g., walking/cycling/EV), still provide safe enclosed fallback when AQI is poor.
  if (
    alternatives.length === 0 &&
    !outdoorSafe &&
    input.currentMode !== 'public_transport'
  ) {
    alternatives.push(
      calculateModeShiftEstimate(
        input.currentMode,
        'public_transport',
        input.distanceKm,
        lang,
        safetyNote,
      ),
    );
  }

  const idlingEstimate = calculateIdlingEstimate(input.idleMinutes ?? 10, lang);

  const routineTips =
    lang === 'hi'
      ? [
          'काम एक साथ निपटाएँ (Combine errands): कई छोटे चक्करों के बजाय एक ही संयुक्त ट्रिप की योजना बनाएँ।',
          'अनावश्यक आइडलिंग से बचें: ट्रैफ़िक सिग्नल या प्रतीक्षा में 30 सेकंड से अधिक रुकने पर इंजन बंद करें।',
          'खुले में कचरा जलाने से बचें: सूखे पत्ते या कचरा जलाने से स्थानीय PM2.5 तुरंत बढ़ता है।',
        ]
      : [
          'Combine errands into a single trip to cut cold-start fuel use and total kilometres.',
          'Avoid unnecessary vehicle idling — switch off the engine when waiting over 30 seconds.',
          'Avoid open waste burning of leaves or trash, which sharply spikes local neighborhood smoke.',
        ];

  const disclaimer =
    lang === 'hi'
      ? 'सभी बचत मान औसत उत्सर्जन कारकों पर आधारित अनुमान हैं, सटीक माप नहीं। स्वास्थ्य के लिए चिकित्सा सलाह नहीं।'
      : 'All CO2e and fuel figures are approximate estimates based on documented average factors, not exact measurements or medical advice.';

  return {
    alternatives,
    safetyNote,
    routineTips,
    idlingEstimate,
    disclaimer,
  };
}
