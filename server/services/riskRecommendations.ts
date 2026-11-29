import type { AirQualitySnapshot, TimeWindow } from '../../src/types/airQuality.js';
import type { HouseholdProfile, PreferredLanguage } from '../../src/types/household.js';
import type { Recommendation } from '../../src/types/recommendation.js';

const CPCB_URL = 'https://cpcb.nic.in/AQI_Bulletin.html';
const WHO_URL = 'https://www.who.int/publications/i/item/9789240034228';
const EPA_URL = 'https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home';

export interface HouseholdRiskSummary {
  isSensitive: boolean;
  hasChild: boolean;
  hasOlderAdult: boolean;
  hasRespiratoryOrCardiac: boolean;
  hasPregnancy: boolean;
  hasHighExposure: boolean;
}

export function formatHourRange(window: TimeWindow): string {
  const fmt = (iso: string): string => {
    const date = new Date(iso);
    return Number.isNaN(date.getTime())
      ? iso
      : date.toLocaleTimeString('en-IN', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
  };
  return `${fmt(window.start)} – ${fmt(window.end)}`;
}

interface RuleBuilderArgs {
  currentAir: AirQualitySnapshot;
  household: HouseholdProfile;
  summary: HouseholdRiskSummary;
  nextSafeWindow?: TimeWindow;
  dataTrigger: string;
  limitationNote: string;
  lang: PreferredLanguage;
}

function buildSafeOutdoorRec(args: RuleBuilderArgs): Recommendation {
  const { currentAir, dataTrigger, limitationNote, lang } = args;
  const aqi = currentAir.aqi;
  const isHindi = lang === 'hi';
  return {
    id: 'base-outdoor-safe',
    actionId: 'choose_walking_or_cycling',
    timeWindow: 'Daytime',
    title: isHindi
      ? 'सक्रिय यात्रा और बाहरी गतिविधि उपयुक्त है'
      : 'Outdoor activity and active travel are suitable',
    action: isHindi
      ? 'कम दूरी के लिए पैदल चलना या साइकिल चुनें, और संवेदनशील सदस्यों के लक्षणों पर नज़र रखें।'
      : 'Walking or cycling is suitable for short errands today while air quality stays within Good/Satisfactory levels.',
    reason: isHindi
      ? `वर्तमान CPCB AQI ${aqi} है, जो सामान्य बाहरी गतिविधियों के लिए स्वीकार्य सीमा में है।`
      : `Current CPCB AQI is ${aqi}, within acceptable limits for outdoor activity.`,
    impact: isHindi
      ? 'स्थानीय वाहन उत्सर्जन घटाने में मदद मिलती है।'
      : 'Avoids short-trip vehicle emissions without elevating pollution exposure.',
    confidence: 'high',
    category: 'low_emission',
    evidenceLinks: [CPCB_URL, WHO_URL],
    dataTrigger,
    limitations: limitationNote,
  };
}

function buildOutdoorRec(args: RuleBuilderArgs): Recommendation | null {
  const { currentAir, summary, nextSafeWindow, dataTrigger, limitationNote, lang } = args;
  const aqi = currentAir.aqi;
  if (aqi <= 100 && !summary.hasRespiratoryOrCardiac) {
    return buildSafeOutdoorRec(args);
  }
  if (aqi < 201 && !(summary.isSensitive && aqi >= 101)) return null;

  const isHindi = lang === 'hi';
  const hint = nextSafeWindow ? ` (${formatHourRange(nextSafeWindow)})` : '';
  const enTitle =
    aqi >= 301
      ? 'Avoid outdoor exercise and vigorous exertion'
      : 'Delay strenuous outdoor activity for sensitive members';
  const enAction = nextSafeWindow
    ? `Shift outdoor play or exercise to the cleaner forecast window${hint} (est. AQI ${nextSafeWindow.expectedAqi}).`
    : 'Keep outdoor time brief and low-intensity until particulate levels improve.';

  return {
    id: 'base-outdoor-limit',
    actionId: aqi >= 301 ? 'avoid_outdoor_exercise' : 'delay_outdoor_activity',
    timeWindow: 'Now – Next 4 hrs',
    title: isHindi ? 'बाहरी व्यायाम और कठिन गतिविधि टालें' : enTitle,
    action: isHindi
      ? `बच्चों, बुजुर्गों और संवेदनशील सदस्यों की बाहरी गतिविधि${hint} तक सीमित रखें।`
      : enAction,
    reason: isHindi
      ? `PM2.5 ${currentAir.pm25} µg/m³ है, जो संवेदनशील समूहों के लिए जोखिम बढ़ाता है।`
      : `Current PM2.5 is ${currentAir.pm25} µg/m³ (WHO 24h guideline: 15 µg/m³). Physical exertion increases breathing rate and particle intake.`,
    impact: isHindi
      ? 'सीधे बारीक कणों (PM2.5) के संपर्क को कम करने में मदद करता है।'
      : 'Helps reduce peak fine-particle inhalation during high-smog hours.',
    confidence: nextSafeWindow ? 'medium' : 'high',
    category: 'outdoor_activity',
    evidenceLinks: [CPCB_URL, WHO_URL],
    dataTrigger,
    limitations: limitationNote,
  };
}

function buildCommuteRec(args: RuleBuilderArgs): Recommendation | null {
  const { currentAir, household, summary, dataTrigger, limitationNote, lang } = args;
  const aqi = currentAir.aqi;
  if (aqi < 201 && !(summary.hasHighExposure && aqi >= 101)) return null;

  const isHindi = lang === 'hi';
  const hasN95 = household.availableResources.n95Masks;
  const actionEn = hasN95
    ? 'Use enclosed transit or car and wear a well-fitting N95 mask when outdoors; avoid waiting beside busy roads.'
    : 'Prefer enclosed transport over open walking/two-wheelers and keep outdoor transit waits brief.';

  return {
    id: 'base-commute',
    actionId: hasN95 ? 'use_mask_for_essential_travel' : 'choose_covered_commute',
    timeWindow: household.schoolOrWorkTime
      ? `Around ${household.schoolOrWorkTime}`
      : 'Morning commute',
    title: isHindi
      ? 'आवश्यक यात्रा के लिए ढका हुआ मार्ग और N95 मास्क चुनें'
      : 'Use covered commute and well-fitting mask for essential travel',
    action: isHindi
      ? 'सड़क किनारे इंतजार से बचें; यदि बाहर निकलना आवश्यक हो तो अच्छी तरह फिट N95 मास्क का उपयोग करें।'
      : actionEn,
    reason: isHindi
      ? 'खराब और गंभीर AQI स्तरों पर यातायात के पास कणों की सांद्रता अधिक होती है।'
      : `At AQI ${aqi}, roadside fine particulates pose elevated exposure for commuters, children, and older adults.`,
    impact: isHindi
      ? 'आने-जाने के दौरान कणों के संपर्क को कम करने में मदद करता है।'
      : 'Helps lower inhaled particulate exposure during daily school or work travel.',
    confidence: 'high',
    category: 'commute',
    evidenceLinks: [CPCB_URL],
    dataTrigger,
    limitations: limitationNote,
  };
}

function buildSealedIndoorRec(args: RuleBuilderArgs): Recommendation {
  const { household, dataTrigger, limitationNote, lang } = args;
  const isHindi = lang === 'hi';
  const hasHepa = household.availableResources.hepaPurifier;
  const enTitle = hasHepa
    ? 'Run HEPA purifier in a sealed clean-air room'
    : 'Set up a low-infiltration clean-air room';
  const hiTitle = hasHepa
    ? 'क्लीन-एयर रूम में HEPA प्यूरीफ़ायर चलाएँ'
    : 'कम खिड़कियों वाला क्लीन-एयर कमरा तैयार करें';
  const enAction = hasHepa
    ? 'Keep windows and exterior doors closed, run your HEPA purifier continuously in the main occupied room, and avoid indoor smoke sources.'
    : 'Designate the room with fewest windows as a clean-air space, keep doors closed, damp-mop surfaces, and avoid incense or candles.';

  return {
    id: 'base-indoor-air',
    actionId: hasHepa ? 'run_purifier' : 'use_clean_air_room',
    timeWindow: 'All day indoors',
    title: isHindi ? hiTitle : enTitle,
    action: isHindi
      ? 'बाहरी धुंध अधिक होने पर खिड़कियाँ बंद रखें, अगरबत्ती/धूप से बचें, और रसोई में एग्जॉस्ट फैन चलाएँ।'
      : enAction,
    reason: isHindi
      ? 'बाहरी PM2.5 घर के भीतर भी प्रवेश करता है; इनडोर स्रोतों को कम रखना आवश्यक है।'
      : 'Outdoor smog infiltrates indoors; sealing gaps and HEPA filtration help reduce indoor particle buildup without eliminating all risk.',
    impact: isHindi
      ? 'घर के अंदर सांस लेने वाली हवा में कणों का स्तर घटाने में मदद करता है।'
      : 'Helps reduce indoor PM2.5 concentrations while household members stay inside.',
    confidence: 'high',
    category: 'indoor_air',
    evidenceLinks: [EPA_URL],
    dataTrigger,
    limitations: limitationNote,
  };
}

function buildIndoorRec(args: RuleBuilderArgs): Recommendation | null {
  const { currentAir, summary, nextSafeWindow, dataTrigger, limitationNote, lang } = args;
  const aqi = currentAir.aqi;
  if (aqi >= 201 || (summary.isSensitive && aqi >= 101)) {
    return buildSealedIndoorRec(args);
  }
  if (!nextSafeWindow) return null;
  const isHindi = lang === 'hi';
  return {
    id: 'base-ventilate',
    actionId: 'ventilate_during_clean_window',
    timeWindow: formatHourRange(nextSafeWindow),
    title: isHindi
      ? 'बेहतर बाहरी समय में कमरे में वेंटिलेशन करें'
      : 'Ventilate briefly during the cleaner outdoor window',
    action: isHindi
      ? 'अपेक्षित स्वच्छ समय में 15–20 मिनट के लिए खिड़कियाँ खोलकर ताज़ा हवा आने दें।'
      : 'Open windows for 15–20 minutes during the cleaner forecast window to refresh indoor air.',
    reason: isHindi
      ? `अनुमानित AQI ${nextSafeWindow.expectedAqi} तक गिरने की संभावना है।`
      : `Forecast AQI is expected near ${nextSafeWindow.expectedAqi}, making short cross-ventilation practical.`,
    impact: isHindi
      ? 'इनडोर CO2 और खाना पकाने के धुएँ को कम करने में मदद करता है।'
      : 'Helps clear accumulated indoor pollutants and carbon dioxide.',
    confidence: 'medium',
    category: 'indoor_air',
    evidenceLinks: [EPA_URL],
    dataTrigger,
    limitations: limitationNote,
  };
}

function buildMedicalRec(args: RuleBuilderArgs): Recommendation | null {
  const { currentAir, summary, dataTrigger, limitationNote, lang } = args;
  if (!summary.hasRespiratoryOrCardiac || currentAir.aqi < 51) return null;
  const isHindi = lang === 'hi';
  return {
    id: 'base-med-precaution',
    actionId: 'keep_rescue_medication_accessible',
    timeWindow: 'All day',
    title: isHindi
      ? 'निर्धारित दवा और इनहेलर पास रखें'
      : 'Keep prescribed rescue medication accessible',
    action: isHindi
      ? 'सांस या हृदय संवेदनशीलता वाले सदस्यों के लिए चिकित्सक द्वारा दी गई दवा हमेशा पहुँच में रखें।'
      : 'Ensure prescribed inhalers or clinician-recommended medications stay within easy reach at home and during travel.',
    reason: isHindi
      ? 'प्रदूषित हवा श्वसन और हृदय संवेदनशील लोगों में लक्षण बढ़ा सकती है।'
      : 'Elevated particulate matter can trigger airway irritation in sensitive household members.',
    impact: isHindi
      ? 'लक्षण दिखने पर समय पर सावधानी बरतने में सहायक।'
      : 'Supports prompt precaution if mild irritation occurs; contact a doctor if symptoms worsen.',
    confidence: 'high',
    category: 'health_precaution',
    evidenceLinks: [WHO_URL],
    dataTrigger,
    limitations: limitationNote,
  };
}

function buildLowEmissionRec(args: RuleBuilderArgs): Recommendation | null {
  const { currentAir, household, dataTrigger, limitationNote, lang } = args;
  if (currentAir.aqi < 101) return null;
  const isHindi = lang === 'hi';
  const useTransit = household.availableResources.publicTransportAccess;
  const hiTitle = useTransit
    ? 'सार्वजनिक परिवहन चुनें और काम एक साथ निपटाएँ'
    : 'अनावश्यक ट्रिप कम करें और इंजन आइडलिंग से बचें';
  const enTitle = useTransit
    ? 'Prefer metro/public transit and combine errands'
    : 'Batch errands into one trip and avoid engine idling';
  const enAction = useTransit
    ? 'Use covered metro or bus instead of solo car/two-wheeler trips, and avoid outdoor cycling while AQI is elevated.'
    : 'Combine multiple errands into a single trip and switch off engines when waiting over 30 seconds.';

  return {
    id: 'base-low-emission',
    actionId: useTransit ? 'choose_public_transport' : 'combine_errands',
    timeWindow: 'Errands & travel',
    title: isHindi ? hiTitle : enTitle,
    action: isHindi
      ? 'खराब हवा में पैदल या साइकिल लंबी दूरी से बचें; मेट्रो/बस चुनें और 30 सेकंड से अधिक रुकने पर इंजन बंद करें।'
      : enAction,
    reason: isHindi
      ? 'सड़क उत्सर्जन कम करने से स्थानीय धुंध घटाने में मदद मिलती है, जबकि ढका परिवहन बाहरी संपर्क बचाता है।'
      : 'Covered transit lowers per-person tailpipe emissions while protecting riders from open-road smog exposure.',
    impact: isHindi
      ? 'अनुमानित ईंधन बचत और स्थानीय CO2e उत्सर्जन में कमी।'
      : 'Approximate reduction in local tailpipe emissions and fuel use per trip.',
    confidence: 'medium',
    category: 'low_emission',
    evidenceLinks: [CPCB_URL],
    dataTrigger,
    limitations: limitationNote,
  };
}

export function buildBaselineRecommendations(args: RuleBuilderArgs): Recommendation[] {
  return [
    buildOutdoorRec(args),
    buildCommuteRec(args),
    buildIndoorRec(args),
    buildMedicalRec(args),
    buildLowEmissionRec(args),
  ].filter((rec): rec is Recommendation => rec !== null);
}
