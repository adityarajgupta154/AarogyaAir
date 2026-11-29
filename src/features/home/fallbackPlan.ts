import { t } from '@/lib/i18n';
import type { DailyProtectionPlan, HouseholdProfile, Recommendation } from '@/types';

export function formatSafeWindow(
  startIso?: string,
  endIso?: string,
  expectedAqi?: number,
): string | undefined {
  if (!startIso || !endIso) return undefined;
  const fmt = (iso: string) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? iso
      : d.toLocaleTimeString('en-IN', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
  };
  return `${fmt(startIso)} – ${fmt(endIso)}${expectedAqi ? ` (est. AQI ${expectedAqi})` : ''}`;
}

function buildOfflineOutdoorRec(
  highRisk: boolean,
  isHindi: boolean,
  aqi: number,
  pm25: number,
): Recommendation {
  return {
    id: 'offline-rec-1',
    actionId: highRisk ? 'delay_outdoor_activity' : 'choose_walking_or_cycling',
    timeWindow: 'Now',
    title: highRisk
      ? isHindi
        ? 'बाहरी व्यायाम और भारी गतिविधि सीमित रखें'
        : 'Limit strenuous outdoor activity right now'
      : isHindi
        ? 'बाहरी गतिविधि और सक्रिय यात्रा उपयुक्त है'
        : 'Normal outdoor activity is suitable',
    action: highRisk
      ? isHindi
        ? 'बच्चों, वरिष्ठ नागरिकों और संवेदनशील सदस्यों को धुंध कम होने तक अंदर रखें।'
        : 'Keep children, older adults, and sensitive members indoors during peak haze; use covered transport if travel is essential.'
      : isHindi
        ? 'कम दूरी के लिए पैदल या साइकिल चुन सकते हैं।'
        : 'Short errands by foot or bicycle are suitable while particulate levels remain moderate or lower.',
    reason: isHindi
      ? `वर्तमान CPCB AQI ${aqi} और PM2.5 ${pm25} µg/m³ है।`
      : `Current CPCB AQI is ${aqi} with PM2.5 at ${pm25} µg/m³.`,
    impact: isHindi
      ? 'सीधे बारीक कणों के संपर्क को कम करने में मदद करता है।'
      : 'Helps lower direct fine-particle exposure for vulnerable household members.',
    confidence: 'high',
    category: 'outdoor_activity',
    evidenceLinks: ['https://cpcb.nic.in/AQI_Bulletin.html'],
    dataTrigger: `CPCB AQI ${aqi} · PM2.5 ${pm25} µg/m³`,
    limitations:
      'Offline deterministic guidance — general information, not medical advice.',
  };
}

export function buildClientFallbackPlan(
  profile: HouseholdProfile,
  aqi: number,
  aqiCategory: DailyProtectionPlan['aqiCategory'],
  pm25: number,
): DailyProtectionPlan {
  const isHindi = profile.preferredLanguage === 'hi';
  const hasHepa = profile.availableResources.hepaPurifier;
  const recs: Recommendation[] = [
    buildOfflineOutdoorRec(aqi >= 201, isHindi, aqi, pm25),
    {
      id: 'offline-rec-2',
      actionId: hasHepa ? 'run_purifier' : 'use_clean_air_room',
      timeWindow: 'Indoors today',
      title: hasHepa
        ? isHindi
          ? 'क्लीन-एयर कमरे में HEPA प्यूरीफ़ायर चलाएँ'
          : 'Run HEPA purifier in a sealed clean-air room'
        : isHindi
          ? 'कम खिड़कियों वाला क्लीन-एयर कमरा तैयार करें'
          : 'Maintain a low-infiltration clean-air room',
      action: isHindi
        ? 'बाहरी धुंध अधिक होने पर खिड़कियाँ बंद रखें और अगरबत्ती/धूम्रपान से बचें।'
        : 'Keep exterior doors and windows closed during high PM2.5 and avoid indoor smoke sources such as incense or candles.',
      reason: isHindi
        ? 'घर के अंदर का हवा प्रबंधन धुंध के समय जोखिम घटाता है।'
        : 'Reducing indoor particle sources and infiltration helps lower overall daily exposure.',
      impact: isHindi
        ? 'इनडोर हवा की गुणवत्ता बेहतर बनाए रखने में मदद।'
        : 'Helps keep indoor air cleaner throughout high-smog hours.',
      confidence: 'high',
      category: 'indoor_air',
      evidenceLinks: [
        'https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home',
      ],
      dataTrigger: `CPCB AQI ${aqi}`,
    },
  ];

  return {
    id: `plan_offline_${Date.now().toString(36)}`,
    generatedAt: new Date().toISOString(),
    locationLabel: profile.location.label,
    aqiCategory,
    currentAqi: aqi,
    recommendations: recs,
    medicalDisclaimer: t('plan.disclaimer', profile.preferredLanguage),
    source: 'deterministic',
  };
}
