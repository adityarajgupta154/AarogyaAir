import type {
  AirQualitySnapshot,
  HourlyAirQuality,
  TimeWindow,
} from '../../src/types/airQuality.js';
import type { HouseholdProfile } from '../../src/types/household.js';
import type {
  Recommendation,
  RiskContext,
} from '../../src/types/recommendation.js';

export const MEDICAL_DISCLAIMER_EN =
  'General air-quality guidance only — not medical advice, diagnosis, or treatment. Consult a healthcare provider if symptoms occur.';
export const MEDICAL_DISCLAIMER_HI =
  'यह केवल सामान्य वायु-गुणवत्ता मार्गदर्शन है — चिकित्सा सलाह, निदान या उपचार नहीं। लक्षण होने पर चिकित्सक से संपर्क करें।';

const CPCB_URL = 'https://cpcb.nic.in/AQI_Bulletin.html';
const WHO_URL = 'https://www.who.int/publications/i/item/9789240034228';
const EPA_URL = 'https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home';

interface SensitivitySummary {
  isSensitive: boolean;
  hasChild: boolean;
  hasOlderAdult: boolean;
  hasRespiratoryOrCardiac: boolean;
  hasPregnancy: boolean;
  hasHighExposure: boolean;
}

function analyzeHousehold(household: HouseholdProfile): SensitivitySummary {
  let hasChild = false;
  let hasOlderAdult = false;
  let hasRespiratoryOrCardiac = false;
  let hasPregnancy = false;
  let hasHighExposure = false;

  for (const member of household.members) {
    if (member.ageGroup === 'child') hasChild = true;
    if (member.ageGroup === 'older_adult') hasOlderAdult = true;
    if (member.outdoorExposure === 'high') hasHighExposure = true;
    if (
      member.sensitivity.includes('asthma') ||
      member.sensitivity.includes('copd') ||
      member.sensitivity.includes('heart_condition')
    ) {
      hasRespiratoryOrCardiac = true;
    }
    if (member.sensitivity.includes('pregnancy')) {
      hasPregnancy = true;
    }
  }

  return {
    isSensitive:
      hasChild ||
      hasOlderAdult ||
      hasRespiratoryOrCardiac ||
      hasPregnancy ||
      hasHighExposure,
    hasChild,
    hasOlderAdult,
    hasRespiratoryOrCardiac,
    hasPregnancy,
    hasHighExposure,
  };
}

function findNextSafeWindow(
  forecast: HourlyAirQuality[],
  currentTimeMs: number,
  thresholdAqi: number,
): TimeWindow | undefined {
  const future = forecast.filter((h) => Date.parse(h.time) >= currentTimeMs);
  let startIdx = -1;

  for (let i = 0; i < future.length; i++) {
    if (future[i]!.aqi <= thresholdAqi) {
      if (startIdx === -1) startIdx = i;
    } else if (startIdx !== -1) {
      return buildWindow(future.slice(startIdx, i));
    }
  }

  return startIdx !== -1 ? buildWindow(future.slice(startIdx)) : undefined;
}

function findHighPollutionWindows(
  forecast: HourlyAirQuality[],
  currentTimeMs: number,
  thresholdAqi: number,
): TimeWindow[] {
  const future = forecast.filter((h) => Date.parse(h.time) >= currentTimeMs);
  const windows: TimeWindow[] = [];
  let startIdx = -1;

  for (let i = 0; i < future.length; i++) {
    if (future[i]!.aqi >= thresholdAqi) {
      if (startIdx === -1) startIdx = i;
    } else if (startIdx !== -1) {
      windows.push(buildWindow(future.slice(startIdx, i)));
      startIdx = -1;
    }
  }

  if (startIdx !== -1) {
    windows.push(buildWindow(future.slice(startIdx)));
  }

  return windows;
}

function buildWindow(slice: HourlyAirQuality[]): TimeWindow {
  const avgAqi = Math.round(
    slice.reduce((sum, item) => sum + item.aqi, 0) / slice.length,
  );
  return {
    start: slice[0]!.time,
    end: slice[slice.length - 1]!.time,
    expectedAqi: avgAqi,
  };
}

function formatHourRange(window: TimeWindow): string {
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

export function buildRiskContext(
  currentAir: AirQualitySnapshot,
  forecast: HourlyAirQuality[],
  household: HouseholdProfile,
  currentTime: string,
): RiskContext {
  const parsedTime = Date.parse(currentTime);
  const currentTimeMs = Number.isNaN(parsedTime) ? Date.now() : parsedTime;
  const summary = analyzeHousehold(household);

  // Sensitive groups require AQI <= 100 for a clean outdoor window; others <= 150.
  const safeThreshold = summary.isSensitive ? 100 : 150;
  const highThreshold = summary.isSensitive ? 201 : 301;

  const nextSafeWindow = findNextSafeWindow(forecast, currentTimeMs, safeThreshold);
  const highPollutionWindows = findHighPollutionWindows(
    forecast,
    currentTimeMs,
    highThreshold,
  );

  const lang = household.preferredLanguage;
  const aqi = currentAir.aqi;
  const dataTrigger = `CPCB AQI ${aqi} (${currentAir.aqiCategory}) · PM2.5 ${currentAir.pm25} µg/m³`;
  const limitationNote =
    lang === 'hi'
      ? 'Open-Meteo मॉडल डेटा पर आधारित सामान्य मार्गदर्शन; चिकित्सा सलाह नहीं।'
      : 'Based on Open-Meteo regional air-quality estimates. General guidance, not medical advice.';

  const recs: Recommendation[] = [];
  const commuteWindow = household.schoolOrWorkTime
    ? `Around ${household.schoolOrWorkTime}`
    : 'Morning commute';

  // 1. Outdoor activity / exercise rule
  if (aqi <= 100 && !summary.hasRespiratoryOrCardiac) {
    recs.push({
      id: 'base-outdoor-safe',
      actionId: 'choose_walking_or_cycling',
      timeWindow: 'Daytime',
      title:
        lang === 'hi'
          ? 'सक्रिय यात्रा और बाहरी गतिविधि उपयुक्त है'
          : 'Outdoor activity and active travel are suitable',
      action:
        lang === 'hi'
          ? 'कम दूरी के लिए पैदल चलना या साइकिल चुनें, और संवेदनशील सदस्यों के लक्षणों पर नज़र रखें।'
          : 'Walking or cycling is suitable for short errands today while air quality stays within Good/Satisfactory levels.',
      reason:
        lang === 'hi'
          ? `वर्तमान CPCB AQI ${aqi} है, जो सामान्य बाहरी गतिविधियों के लिए स्वीकार्य सीमा में है।`
          : `Current CPCB AQI is ${aqi}, within acceptable limits for outdoor activity.`,
      impact:
        lang === 'hi'
          ? 'स्थानीय वाहन उत्सर्जन घटाने में मदद मिलती है।'
          : 'Avoids short-trip vehicle emissions without elevating pollution exposure.',
      confidence: 'high',
      category: 'low_emission',
      evidenceLinks: [CPCB_URL, WHO_URL],
      dataTrigger,
      limitations: limitationNote,
    });
  } else if (aqi >= 201 || (summary.isSensitive && aqi >= 101)) {
    const windowHint = nextSafeWindow
      ? ` (${formatHourRange(nextSafeWindow)})`
      : '';
    recs.push({
      id: 'base-outdoor-limit',
      actionId: aqi >= 301 ? 'avoid_outdoor_exercise' : 'delay_outdoor_activity',
      timeWindow: 'Now – Next 4 hrs',
      title:
        lang === 'hi'
          ? 'बाहरी व्यायाम और कठिन गतिविधि टालें'
          : aqi >= 301
            ? 'Avoid outdoor exercise and vigorous exertion'
            : 'Delay strenuous outdoor activity for sensitive members',
      action:
        lang === 'hi'
          ? `बच्चों, बुजुर्गों और संवेदनशील सदस्यों की बाहरी गतिविधि${windowHint} तक सीमित रखें।`
          : nextSafeWindow
            ? `Shift outdoor play or exercise to the cleaner forecast window${windowHint} (est. AQI ${nextSafeWindow.expectedAqi}).`
            : 'Keep outdoor time brief and low-intensity until particulate levels improve.',
      reason:
        lang === 'hi'
          ? `PM2.5 ${currentAir.pm25} µg/m³ है, जो संवेदनशील समूहों के लिए जोखिम बढ़ाता है।`
          : `Current PM2.5 is ${currentAir.pm25} µg/m³ (WHO 24h guideline: 15 µg/m³). Physical exertion increases breathing rate and particle intake.`,
      impact:
        lang === 'hi'
          ? 'सीधे बारीक कणों (PM2.5) के संपर्क को कम करने में मदद करता है।'
          : 'Helps reduce peak fine-particle inhalation during high-smog hours.',
      confidence: nextSafeWindow ? 'medium' : 'high',
      category: 'outdoor_activity',
      evidenceLinks: [CPCB_URL, WHO_URL],
      dataTrigger,
      limitations: limitationNote,
    });
  }

  // 2. Commute & mask precautions for Poor+ or high exposure
  if (aqi >= 201 || (summary.hasHighExposure && aqi >= 101)) {
    recs.push({
      id: 'base-commute',
      actionId: household.availableResources.n95Masks
        ? 'use_mask_for_essential_travel'
        : 'choose_covered_commute',
      timeWindow: commuteWindow,
      title:
        lang === 'hi'
          ? 'आवश्यक यात्रा के लिए ढका हुआ मार्ग और N95 मास्क चुनें'
          : 'Use covered commute and well-fitting mask for essential travel',
      action:
        lang === 'hi'
          ? 'सड़क किनारे इंतजार से बचें; यदि बाहर निकलना आवश्यक हो तो अच्छी तरह फिट N95 मास्क का उपयोग करें।'
          : household.availableResources.n95Masks
            ? 'Use enclosed transit or car and wear a well-fitting N95 mask when outdoors; avoid waiting beside busy roads.'
            : 'Prefer enclosed transport over open walking/two-wheelers and keep outdoor transit waits brief.',
      reason:
        lang === 'hi'
          ? 'खराब और गंभीर AQI स्तरों पर यातायात के पास कणों की सांद्रता अधिक होती है।'
          : `At AQI ${aqi}, roadside fine particulates pose elevated exposure for commuters, children, and older adults.`,
      impact:
        lang === 'hi'
          ? 'आने-जाने के दौरान कणों के संपर्क को कम करने में मदद करता है।'
          : 'Helps lower inhaled particulate exposure during daily school or work travel.',
      confidence: 'high',
      category: 'commute',
      evidenceLinks: [CPCB_URL],
      dataTrigger,
      limitations: limitationNote,
    });
  }

  // 3. Indoor clean-air room & filtration
  if (aqi >= 201 || (summary.isSensitive && aqi >= 101)) {
    recs.push({
      id: 'base-indoor-air',
      actionId: household.availableResources.hepaPurifier
        ? 'run_purifier'
        : 'use_clean_air_room',
      timeWindow: 'All day indoors',
      title:
        lang === 'hi'
          ? household.availableResources.hepaPurifier
            ? 'क्लीन-एयर रूम में HEPA प्यूरीफ़ायर चलाएँ'
            : 'कम खिड़कियों वाला क्लीन-एयर कमरा तैयार करें'
          : household.availableResources.hepaPurifier
            ? 'Run HEPA purifier in a sealed clean-air room'
            : 'Set up a low-infiltration clean-air room',
      action:
        lang === 'hi'
          ? 'बाहरी धुंध अधिक होने पर खिड़कियाँ बंद रखें, अगरबत्ती/धूप से बचें, और रसोई में एग्जॉस्ट फैन चलाएँ।'
          : household.availableResources.hepaPurifier
            ? 'Keep windows and exterior doors closed, run your HEPA purifier continuously in the main occupied room, and avoid indoor smoke sources.'
            : 'Designate the room with fewest windows as a clean-air space, keep doors closed, damp-mop surfaces, and avoid incense or candles.',
      reason:
        lang === 'hi'
          ? 'बाहरी PM2.5 घर के भीतर भी प्रवेश करता है; इनडोर स्रोतों को कम रखना आवश्यक है।'
          : 'Outdoor smog infiltrates indoors; sealing gaps and HEPA filtration help reduce indoor particle buildup without eliminating all risk.',
      impact:
        lang === 'hi'
          ? 'घर के अंदर सांस लेने वाली हवा में कणों का स्तर घटाने में मदद करता है।'
          : 'Helps reduce indoor PM2.5 concentrations while household members stay inside.',
      confidence: 'high',
      category: 'indoor_air',
      evidenceLinks: [EPA_URL],
      dataTrigger,
      limitations: limitationNote,
    });
  } else if (nextSafeWindow) {
    recs.push({
      id: 'base-ventilate',
      actionId: 'ventilate_during_clean_window',
      timeWindow: formatHourRange(nextSafeWindow),
      title:
        lang === 'hi'
          ? 'बेहतर बाहरी समय में कमरे में वेंटिलेशन करें'
          : 'Ventilate briefly during the cleaner outdoor window',
      action:
        lang === 'hi'
          ? 'अपेक्षित स्वच्छ समय में 15–20 मिनट के लिए खिड़कियाँ खोलकर ताज़ा हवा आने दें।'
          : 'Open windows for 15–20 minutes during the cleaner forecast window to refresh indoor air.',
      reason:
        lang === 'hi'
          ? `अनुमानित AQI ${nextSafeWindow.expectedAqi} तक गिरने की संभावना है।`
          : `Forecast AQI is expected near ${nextSafeWindow.expectedAqi}, making short cross-ventilation practical.`,
      impact:
        lang === 'hi'
          ? 'इनडोर CO2 और खाना पकाने के धुएँ को कम करने में मदद करता है।'
          : 'Helps clear accumulated indoor pollutants and carbon dioxide.',
      confidence: 'medium',
      category: 'indoor_air',
      evidenceLinks: [EPA_URL],
      dataTrigger,
      limitations: limitationNote,
    });
  }

  // 4. Rescue medication preparedness for asthma/COPD
  if (summary.hasRespiratoryOrCardiac && aqi >= 51) {
    recs.push({
      id: 'base-med-precaution',
      actionId: 'keep_rescue_medication_accessible',
      timeWindow: 'All day',
      title:
        lang === 'hi'
          ? 'निर्धारित दवा और इनहेलर पास रखें'
          : 'Keep prescribed rescue medication accessible',
      action:
        lang === 'hi'
          ? 'सांस या हृदय संवेदनशीलता वाले सदस्यों के लिए चिकित्सक द्वारा दी गई दवा हमेशा पहुँच में रखें।'
          : 'Ensure prescribed inhalers or clinician-recommended medications stay within easy reach at home and during travel.',
      reason:
        lang === 'hi'
          ? 'प्रदूषित हवा श्वसन और हृदय संवेदनशील लोगों में लक्षण बढ़ा सकती है।'
          : 'Elevated particulate matter can trigger airway irritation in sensitive household members.',
      impact:
        lang === 'hi'
          ? 'लक्षण दिखने पर समय पर सावधानी बरतने में सहायक।'
          : 'Supports prompt precaution if mild irritation occurs; contact a doctor if symptoms worsen.',
      confidence: 'high',
      category: 'health_precaution',
      evidenceLinks: [WHO_URL],
      dataTrigger,
      limitations: limitationNote,
    });
  }

  // 5. Low-emission routine recommendation tailored to AQI safety
  if (aqi >= 101) {
    const useTransit = household.availableResources.publicTransportAccess;
    recs.push({
      id: 'base-low-emission',
      actionId: useTransit ? 'choose_public_transport' : 'combine_errands',
      timeWindow: 'Errands & travel',
      title:
        lang === 'hi'
          ? useTransit
            ? 'सार्वजनिक परिवहन चुनें और काम एक साथ निपटाएँ'
            : 'अनावश्यक ट्रिप कम करें और इंजन आइडलिंग से बचें'
          : useTransit
            ? 'Prefer metro/public transit and combine errands'
            : 'Batch errands into one trip and avoid engine idling',
      action:
        lang === 'hi'
          ? 'खराब हवा में पैदल या साइकिल लंबी दूरी से बचें; मेट्रो/बस चुनें और 30 सेकंड से अधिक रुकने पर इंजन बंद करें।'
          : useTransit
            ? 'Use covered metro or bus instead of solo car/two-wheeler trips, and avoid outdoor cycling while AQI is elevated.'
            : 'Combine multiple errands into a single trip and switch off engines when waiting over 30 seconds.',
      reason:
        lang === 'hi'
          ? 'सड़क उत्सर्जन कम करने से स्थानीय धुंध घटाने में मदद मिलती है, जबकि ढका परिवहन बाहरी संपर्क बचाता है।'
          : 'Covered transit lowers per-person tailpipe emissions while protecting riders from open-road smog exposure.',
      impact:
        lang === 'hi'
          ? 'अनुमानित ईंधन बचत और स्थानीय CO2e उत्सर्जन में कमी।'
          : 'Approximate reduction in local tailpipe emissions and fuel use per trip.',
      confidence: 'medium',
      category: 'low_emission',
      evidenceLinks: [CPCB_URL],
      dataTrigger,
      limitations: limitationNote,
    });
  }

  return {
    currentAir,
    forecast,
    household,
    currentTime: new Date(currentTimeMs).toISOString(),
    nextSafeWindow,
    highPollutionWindows,
    grapStage: currentAir.grapStage,
    baselineRecommendations: recs,
    medicalDisclaimer:
      lang === 'hi' ? MEDICAL_DISCLAIMER_HI : MEDICAL_DISCLAIMER_EN,
  };
}
