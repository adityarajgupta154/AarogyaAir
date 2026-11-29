import type { AqiCategory, GrapStage, TimeWindow } from '../types/airQuality.js';
import type { PreferredLanguage } from '../types/household.js';
import type { AdvisoryAudience, CommunityAdvisory } from '../types/recommendation.js';

export interface DeterministicAdvisoryInput {
  communityName: string;
  locationLabel: string;
  audience: AdvisoryAudience;
  currentAqi: number;
  aqiCategory: AqiCategory;
  grapStage?: GrapStage;
  nextSafeWindow?: TimeWindow;
  availableResources?: string[];
  customNote?: string;
  lang?: PreferredLanguage;
}

const PHONE_REGEX = /(?:\+91[\s-]?)?[6-9]\d{9}\b|\b\d{10,12}\b/g;
const ADDRESS_REGEX =
  /\b(?:flat|apt|apartment|house|plot|door|room)\s*(?:no\.?|#)?\s*[a-z0-9-]+\b/gi;

export function sanitizePublicText(text: string): string {
  return text
    .replace(PHONE_REGEX, '[redacted]')
    .replace(ADDRESS_REGEX, '[redacted]')
    .trim();
}

export function hasPrivateOrUnsafeAdvisoryContent(text: string): boolean {
  if (PHONE_REGEX.test(text)) {
    PHONE_REGEX.lastIndex = 0;
    return true;
  }
  if (ADDRESS_REGEX.test(text)) {
    ADDRESS_REGEX.lastIndex = 0;
    return true;
  }
  return /\b(diagnose|prescribe|dosage|cure|100%\s*safe|eliminates?\s*all)\b|\b\d+\s*(mg|ml)\b/i.test(
    text,
  );
}

const AUDIENCE_GUIDANCE: Record<AdvisoryAudience, { en: string; hi: string }> = {
  families: {
    en: 'Children, older adults, and members with asthma or heart sensitivities should keep outdoor play brief and stay indoors during peak haze.',
    hi: 'बच्चे, वरिष्ठ नागरिक और अस्थमा/हृदय संवेदनशीलता वाले सदस्य धुंध के समय घर के अंदर रहें और बाहरी खेल सीमित रखें।',
  },
  elderly: {
    en: 'Older residents and those with COPD or heart conditions should skip early-morning walks, rest indoors, and keep prescribed medication accessible.',
    hi: 'वरिष्ठ नागरिक और श्वसन/हृदय संवेदनशीलता वाले लोग सुबह की सैर टालें, घर के अंदर रहें और निर्धारित दवा पास रखें।',
  },
  schools: {
    en: 'Move morning assembly, sports, and recess indoors. Keep classroom windows sealed during peak smog and ensure covered pick-up/drop-off without bus idling.',
    hi: 'सुबह की प्रार्थना, खेल और अवकाश गतिविधियाँ कक्षा के अंदर रखें। धुंध के समय खिड़कियाँ बंद रखें और स्कूल बसों का इंजन बंद रखें।',
  },
  outdoor_workers: {
    en: 'Schedule staggered indoor/shaded rest breaks, wear a well-fitting N95 mask during high-AQI shifts, stay hydrated, and step indoors if irritation starts.',
    hi: 'बाहरी कर्मियों के लिए छायादार/इनडोर विश्राम अंतराल रखें, काम के दौरान सही फिट N95 मास्क पहनें और परेशानी होने पर अंदर विश्राम करें।',
  },
};

const CATEGORY_LABELS: Record<AqiCategory, { en: string; hi: string }> = {
  good: { en: 'Good', hi: 'अच्छा' },
  satisfactory: { en: 'Satisfactory', hi: 'संतोषजनक' },
  moderate: { en: 'Moderate', hi: 'मध्यम' },
  poor: { en: 'Poor', hi: 'खराब' },
  very_poor: { en: 'Very Poor', hi: 'बहुत खराब' },
  severe: { en: 'Severe', hi: 'गंभीर' },
  severe_plus: { en: 'Severe+', hi: 'अति गंभीर' },
};

const GRAP_LABELS: Record<GrapStage, string> = {
  stage_1: 'GRAP Stage I',
  stage_2: 'GRAP Stage II',
  stage_3: 'GRAP Stage III',
  stage_4: 'GRAP Stage IV',
};

function formatWindow(win: TimeWindow): string {
  const fmt = (iso: string): string => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? iso
      : d.toLocaleTimeString('en-IN', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
  };
  return `${fmt(win.start)} – ${fmt(win.end)}`;
}

function buildOutdoorTimingLine(
  nextSafeWindow: DeterministicAdvisoryInput['nextSafeWindow'],
  isHindi: boolean,
): string {
  if (!nextSafeWindow) {
    return isHindi
      ? 'बाहरी समय: बाहरी गतिविधि कम रखें और केवल आवश्यक कार्य ही करें।'
      : 'Outdoor timing: Keep outdoor activity brief and postpone strenuous exercise until air quality improves.';
  }
  return isHindi
    ? `बेहतर बाहरी समय: ${formatWindow(nextSafeWindow)} (अनुमानित AQI ${nextSafeWindow.expectedAqi})।`
    : `Safer outdoor window: ${formatWindow(nextSafeWindow)} (est. AQI ${nextSafeWindow.expectedAqi}).`;
}

export function buildDeterministicAdvisory(
  input: DeterministicAdvisoryInput,
): CommunityAdvisory {
  const lang = input.lang ?? 'en';
  const isHindi = lang === 'hi';
  const catLabel = CATEGORY_LABELS[input.aqiCategory][lang];
  const grapPart = input.grapStage ? ` | ${GRAP_LABELS[input.grapStage]}` : '';
  const timingLine = buildOutdoorTimingLine(input.nextSafeWindow, isHindi);

  const indoorLine = isHindi
    ? 'घर के अंदर: खिड़कियाँ बंद रखें, HEPA प्यूरीफ़ायर (या गीला पोंछा व दरार सीलिंग) अपनाएँ और अगरबत्ती/धूम्रपान से बचें।'
    : 'Indoor air: Keep windows closed during peak haze, run HEPA filtration where available, and avoid indoor smoking or incense.';

  const emissionLine = isHindi
    ? 'समुदाय सहयोग: वाहन आइडलिंग बंद रखें, कारपूल/मेट्रो चुनें और खुले में कचरा या पत्ते न जलाएँ (स्थानीय समस्या नगर निगम/CPCB को रिपोर्ट करें)।'
    : 'Low-emission request: Switch off idling vehicles, share rides/use transit, and avoid open waste burning (report burning via official municipal/CPCB helplines).';

  const resourcesLine =
    input.availableResources && input.availableResources.length > 0
      ? isHindi
        ? `उपलब्ध संसाधन: ${input.availableResources.join(', ')}।`
        : `Community resources: ${input.availableResources.join(', ')}.`
      : '';

  const cleanNote = input.customNote ? sanitizePublicText(input.customNote) : '';
  const disclaimer = isHindi
    ? 'केवल सामान्य मार्गदर्शन — चिकित्सा सलाह नहीं। सांस लेने में कठिनाई होने पर तुरंत डॉक्टर या आपातकालीन सेवा से संपर्क करें।'
    : 'General air-quality guidance only — not medical advice. Seek medical help promptly if anyone has breathing trouble or chest discomfort.';

  const lines = [
    `${input.communityName} (${input.locationLabel}) — ${isHindi ? 'वायु गुणवत्ता सूचना' : 'Air Quality Advisory'}`,
    `Status: AQI ${input.currentAqi} (${catLabel})${grapPart}`,
    '',
    timingLine,
    AUDIENCE_GUIDANCE[input.audience][lang],
    indoorLine,
    emissionLine,
    resourcesLine,
    cleanNote ? (isHindi ? `नोट: ${cleanNote}` : `Note: ${cleanNote}`) : '',
    '',
    disclaimer,
  ].filter((line, idx, arr) => line !== '' || arr[idx - 1] !== '');

  const advisoryText = lines.join('\n').trim();

  return {
    id: `adv_${Date.now().toString(36)}`,
    communityName: input.communityName,
    generatedAt: new Date().toISOString(),
    audience: input.audience,
    locationLabel: input.locationLabel,
    aqiCategory: input.aqiCategory,
    currentAqi: input.currentAqi,
    advisoryText,
    characterCount: advisoryText.length,
    medicalDisclaimer: disclaimer,
    source: 'deterministic',
  };
}
