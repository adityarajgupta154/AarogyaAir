import type { HourlyAirQuality, TimeWindow } from '../types/airQuality.js';
import type { PreferredLanguage } from '../types/household.js';
import type { IndoorAirAdvice, PurifierStatus } from '../types/recommendation.js';

export type RoomUnit = 'feet' | 'metres';

const SQ_FT_PER_SQ_M = 10.764;

export interface PurifierSizingInput {
  roomLength: number;
  roomWidth: number;
  unit: RoomUnit;
  hasPurifier: boolean;
  purifierCADR?: number;
  purifierRoomRatingSqFt?: number;
  forecast?: HourlyAirQuality[];
  currentTime?: string;
  lang?: PreferredLanguage;
}

export function findVentilationWindow(
  forecast: HourlyAirQuality[] = [],
  currentTime = new Date().toISOString(),
): TimeWindow | undefined {
  const nowMs = Date.parse(currentTime);
  const cutoffMs = Number.isNaN(nowMs) ? 0 : nowMs;
  const future = forecast.filter((h) => Date.parse(h.time) >= cutoffMs);

  let startIdx = -1;
  for (let i = 0; i < future.length; i++) {
    const item = future[i];
    if (!item) continue;
    if (item.aqi <= 100) {
      if (startIdx === -1) startIdx = i;
    } else if (startIdx !== -1) {
      return buildVentilationWindow(future.slice(startIdx, i));
    }
  }

  return startIdx !== -1 ? buildVentilationWindow(future.slice(startIdx)) : undefined;
}

function buildVentilationWindow(slice: HourlyAirQuality[]): TimeWindow {
  const first = slice[0];
  const last = slice[slice.length - 1];
  const expectedAqi = Math.round(
    slice.reduce((sum, item) => sum + item.aqi, 0) / Math.max(1, slice.length),
  );
  return {
    start: first ? first.time : '',
    end: last ? last.time : '',
    expectedAqi,
  };
}

function resolvePurifierStatus(
  input: PurifierSizingInput,
  recommendedCADR: number,
): { userCADR?: number; purifierStatus: PurifierStatus } {
  if (!input.hasPurifier) {
    return { userCADR: undefined, purifierStatus: 'no_purifier' };
  }
  let userCADR: number | undefined;
  if (input.purifierCADR !== undefined && input.purifierCADR > 0) {
    userCADR = Math.round(input.purifierCADR);
  } else if (
    input.purifierRoomRatingSqFt !== undefined &&
    input.purifierRoomRatingSqFt > 0
  ) {
    userCADR = Math.round(input.purifierRoomRatingSqFt * (2 / 3));
  }

  if (userCADR === undefined) return { userCADR, purifierStatus: 'no_purifier' };
  if (userCADR < recommendedCADR) return { userCADR, purifierStatus: 'underpowered' };
  if (userCADR >= Math.round(recommendedCADR * 1.5)) {
    return { userCADR, purifierStatus: 'well_sized' };
  }
  return { userCADR, purifierStatus: 'adequate' };
}

export function calculateIndoorAirAdvice(input: PurifierSizingInput): IndoorAirAdvice {
  if (
    !Number.isFinite(input.roomLength) ||
    !Number.isFinite(input.roomWidth) ||
    input.roomLength <= 0 ||
    input.roomWidth <= 0
  ) {
    throw new Error('Room length and width must be positive numbers.');
  }

  const lang = input.lang ?? 'en';
  const rawSqFt =
    input.unit === 'metres'
      ? input.roomLength * input.roomWidth * SQ_FT_PER_SQ_M
      : input.roomLength * input.roomWidth;
  const roomAreaSqFt = Math.round(rawSqFt * 10) / 10;
  const recommendedCADR = Math.round(roomAreaSqFt * (2 / 3));
  const { userCADR: resolvedUserCADR, purifierStatus } = resolvePurifierStatus(
    input,
    recommendedCADR,
  );

  const ventilationWindow = findVentilationWindow(input.forecast, input.currentTime);

  const cleanRoomTips =
    lang === 'hi'
      ? [
          'कम से कम बाहरी खिड़कियों और दरवाज़ों वाला कमरा चुनें।',
          'जिस कमरे में चिमनी या अनवेंटेड हीटर न हो, उसे प्राथमिकता दें।',
          'सुनिश्चित करें कि कमरे में परिवार के सभी सदस्यों के लिए पर्याप्त जगह हो।',
          'बाहरी PM2.5 अधिक होने पर खिड़कियाँ-दरवाज़े बंद रखें और सही आकार का HEPA प्यूरीफ़ायर चलाएँ।',
        ]
      : [
          'Choose a room with fewer exterior windows and doors to limit smog entry.',
          'Avoid rooms with fireplaces or unvented combustion heaters.',
          'Ensure enough comfortable space for household members during long smog spells.',
          'Keep windows closed during high outdoor PM2.5 and run a properly sized HEPA cleaner.',
        ];

  const indoorSourceWarnings =
    lang === 'hi'
      ? [
          'घर के अंदर धूम्रपान बिल्कुल न करें।',
          'उच्च प्रदूषण के दिनों में अगरबत्ती, धूप और मोमबत्ती से बचें।',
          'खाना पकाते समय रसोई का एग्जॉस्ट फैन या चिमनी चलाएँ।',
          'घर के अंदर या बाहर कचरा न जलाएँ।',
          'ओज़ोन उत्पन्न करने वाले एयर क्लीनर (बिना HEPA आयोनाइज़र) का उपयोग न करें।',
        ]
      : [
          'Do not smoke indoors.',
          'Avoid burning incense, dhoop, or candles during high-pollution days.',
          'Use kitchen exhaust fans or range hoods while cooking.',
          'Avoid burning waste indoors or outdoors.',
          'Avoid ozone-generating air cleaners, which can irritate lungs.',
        ];

  const lowCostAlternatives =
    purifierStatus === 'no_purifier' || purifierStatus === 'underpowered'
      ? lang === 'hi'
        ? [
            'फर्श पर रोज़ाना दो बार गीला पोंछा लगाएँ ताकि जमी हुई धूल फिर से हवा में न उड़े।',
            'दरवाज़ों और खिड़कियों की दरारों को गीले तौलिये या वेदर-स्ट्रिप से बंद करें।',
            'केवल बेहतर बाहरी समय में ही संक्षिप्त वेंटिलेशन करें (यदि उपलब्ध हो)।',
          ]
        : [
            'Wet-mop floors twice daily instead of dry sweeping to keep settled dust down.',
            'Seal noticeable window and door gaps with weather-stripping or damp towels.',
            'Ventilate briefly only during cleaner outdoor windows; avoid unsafe DIY electrical modifications.',
          ]
      : [];

  const limitations =
    lang === 'hi'
      ? [
          'एयर फ़िल्ट्रेशन जोखिम को कम करता है, लेकिन प्रदूषण से खतरा पूरी तरह समाप्त नहीं करता।',
          'कम प्यूरीफ़ायर क्षमता या खुले दरवाज़े प्रभावशीलता घटा सकते हैं; कम लागत वाले उपाय सीमित राहत देते हैं।',
        ]
      : [
          'Air filtration reduces fine-particle exposure but does not eliminate all pollution risk.',
          'Low-cost sealing and mopping reduce indoor sources only modestly compared with certified HEPA filtration.',
        ];

  const disclaimer =
    lang === 'hi'
      ? 'EPA दिशानिर्देशों पर आधारित सामान्य मार्गदर्शन — यह चिकित्सा सलाह नहीं है।'
      : 'General guidance based on US EPA indoor filtration standards — not medical advice.';

  return {
    roomAreaSqFt,
    recommendedCADR,
    userCADR: resolvedUserCADR,
    purifierStatus,
    cleanRoomTips,
    ventilationWindow,
    indoorSourceWarnings,
    lowCostAlternatives,
    limitations,
    disclaimer,
  };
}
