import type { AirQualitySnapshot, HourlyAirQuality } from '../../src/types/airQuality.js';
import type { PreferredLanguage } from '../../src/types/household.js';
import type {
  InstitutionRole,
  SchoolActivityGuidance,
} from '../../src/types/institution.js';

const ROLE_MANAGEMENT_ALLOWED = new Set<InstitutionRole>(['owner', 'admin']);
const ADVISORY_PUBLISH_ALLOWED = new Set<InstitutionRole>([
  'owner',
  'admin',
  'coordinator',
]);

export function canManageInstitutionMembers(role: InstitutionRole | undefined): boolean {
  return role !== undefined && ROLE_MANAGEMENT_ALLOWED.has(role);
}

export function canPublishInstitutionAdvisory(
  role: InstitutionRole | undefined,
): boolean {
  return role !== undefined && ADVISORY_PUBLISH_ALLOWED.has(role);
}

export function canAssignInstitutionRole(
  actorRole: InstitutionRole,
  targetRole: InstitutionRole,
): boolean {
  if (actorRole === 'owner') return targetRole !== 'owner';
  if (actorRole === 'admin')
    return targetRole === 'coordinator' || targetRole === 'member';
  return false;
}

function buildNormalGuidance(aqi: number, isHindi: boolean): SchoolActivityGuidance {
  return {
    alertLevel: 'normal',
    outdoorSports: isHindi
      ? `CPCB AQI ${aqi} है — नियमित बाहरी खेल और पीटी कक्षाएँ उपयुक्त हैं। अस्थमा-संवेदनशील छात्रों पर सामान्य ध्यान रखें।`
      : `CPCB AQI is ${aqi} — regular outdoor sports and PE periods are suitable; monitor asthma-sensitive students routinely.`,
    assemblyGuidance: isHindi
      ? 'खुले मैदान में प्रार्थना सभा सामान्य रूप से आयोजित की जा सकती है।'
      : 'Outdoor morning assembly may proceed normally.',
    outdoorEventTiming: isHindi
      ? 'स्कूल समय के दौरान बाहरी कार्यक्रम अनुकूल हैं।'
      : 'Outdoor school events remain suitable through operating hours.',
    indoorAlternatives: [isHindi ? 'सक्रिय छात्र खेल जारी रखें' : 'Normal outdoor curriculum'],
    classroomVentilation: isHindi
      ? 'कक्षा की खिड़कियाँ खोलकर प्राकृतिक क्रॉस-वेंटिलेशन बनाए रखें।'
      : 'Open classroom windows for fresh natural cross-ventilation.',
    disclaimer: isHindi
      ? 'सामान्य संस्थागत मार्गदर्शन — स्थानीय प्रशासनिक निर्देशों के साथ उपयोग करें।'
      : 'General environmental school guidance — apply alongside official CAQM/education department directives.',
  };
}

function buildCautionGuidance(
  aqi: number,
  cleanLabel: string | null,
  isHindi: boolean,
): SchoolActivityGuidance {
  const timingEn = cleanLabel
    ? `Schedule discretionary outdoor sessions around ${cleanLabel} when conditions ease.`
    : 'Prefer midday timing when morning surface haze begins dispersing.';
  const timingHi = cleanLabel
    ? `बाहरी गतिविधियों के लिए ${cleanLabel} के आसपास का समय चुनें।`
    : 'दोपहर के मध्य का समय चुनें जब धुंध कुछ कम हो।';

  return {
    alertLevel: 'caution',
    outdoorSports: isHindi
      ? `AQI ${aqi} (मध्यम) है — अत्यधिक दौड़-भाग वाले खेल छोटे अंतराल में रखें और संवेदनशील बच्चों को विश्राम विकल्प दें।`
      : `AQI is ${aqi} (Moderate) — shorten high-intensity sprints and offer low-exertion options for sensitive students.`,
    assemblyGuidance: isHindi
      ? 'सुबह की सभा 10 मिनट से कम रखें या ढके हुए हॉल में करें।'
      : 'Keep outdoor assembly brief (under 10 minutes) or hold in a covered hall.',
    outdoorEventTiming: isHindi ? timingHi : timingEn,
    indoorAlternatives: [
      isHindi
        ? 'इनडोर योग / स्ट्रेचिंग और टेबल गेम्स'
        : 'Indoor stretching, yoga, and classroom team activities',
    ],
    classroomVentilation: isHindi
      ? 'केवल स्वच्छ दोपहर के घंटों में संक्षिप्त वेंटिलेशन करें; सड़क की तरफ की खिड़कियाँ बंद रखें।'
      : 'Ventilate classrooms briefly only during cleaner midday hours; keep traffic-facing windows closed.',
    disclaimer: isHindi
      ? 'सामान्य संस्थागत मार्गदर्शन — चिकित्सा सलाह नहीं।'
      : 'General institutional guidance — not medical advice or clinical student assessment.',
  };
}

function buildRestrictedGuidance(
  aqi: number,
  cleanLabel: string | null,
  isHindi: boolean,
): SchoolActivityGuidance {
  const timingEn = cleanLabel
    ? `Postpone non-essential outdoor events; next cleaner forecast hint is around ${cleanLabel}.`
    : 'No clean outdoor window appears in the 24h forecast — keep all school activities indoors.';
  const timingHi = cleanLabel
    ? `गैर-जरूरी बाहरी कार्यक्रम स्थगित करें; अगला बेहतर समय ~${cleanLabel} पर संभावित है।`
    : 'अगले 24 घंटों में कोई स्वच्छ समय न होने से सभी बाहरी कार्यक्रम इनडोर रखें।';
  const severityEn = aqi >= 301 ? 'Very Poor / Severe' : 'Poor';

  return {
    alertLevel: aqi >= 301 ? 'indoor_only' : 'restricted',
    outdoorSports: isHindi
      ? `CPCB AQI ${aqi} (खराब/गंभीर) है — सभी बाहरी खेल, पीटी परेड और दौड़ गतिविधियाँ घर के अंदर (इनडोर) स्थानांतरित करें।`
      : `CPCB AQI is ${aqi} (${severityEn}) — move all outdoor sports, PT drills, and strenuous recess indoors.`,
    assemblyGuidance: isHindi
      ? 'खुले मैदान की प्रार्थना सभा रद्द कर कक्षा या ऑडिटोरियम में आयोजित करें।'
      : 'Hold morning assembly inside classrooms or an enclosed auditorium rather than outdoors.',
    outdoorEventTiming: isHindi ? timingHi : timingEn,
    indoorAlternatives: [
      isHindi
        ? 'हॉल या कक्षा में इनडोर व्यायाम व कला गतिविधियाँ'
        : 'Indoor auditorium games, light mobility drills, and art/STEM clubs',
      isHindi
        ? 'संवेदनशील छात्रों के लिए शांत कक्षा विश्राम'
        : 'Quiet classroom break stations for sensitive students',
    ],
    classroomVentilation: isHindi
      ? 'बाहरी खिड़कियाँ व दरवाज़े बंद रखें; यदि उपलब्ध हो तो HEPA एयर प्यूरीफ़ायर चलाएँ और गीला पोछा लगवाएँ।'
      : 'Keep exterior doors and windows closed; operate HEPA purifiers if equipped and wet-mop floors after dismissal.',
    disclaimer: isHindi
      ? 'सामान्य संस्थागत सुरक्षा मार्गदर्शन — आधिकारिक CAQM/स्कूल बोर्ड आदेशों का पालन करें; यह चिकित्सा सलाह नहीं है।'
      : 'General institutional guidance — always follow official state/CAQM school directives; not medical advice.',
  };
}

export function buildSchoolActivityGuidance(
  currentAir: AirQualitySnapshot,
  forecast: HourlyAirQuality[],
  lang: PreferredLanguage = 'en',
): SchoolActivityGuidance {
  const isHindi = lang === 'hi';
  const aqi = currentAir.aqi;
  const cleanHour = forecast.find((h) => h.aqi <= 120);
  const cleanLabel = cleanHour
    ? new Date(cleanHour.time).toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    : null;

  if (aqi <= 100) return buildNormalGuidance(aqi, isHindi);
  if (aqi <= 200) return buildCautionGuidance(aqi, cleanLabel, isHindi);
  return buildRestrictedGuidance(aqi, cleanLabel, isHindi);
}
