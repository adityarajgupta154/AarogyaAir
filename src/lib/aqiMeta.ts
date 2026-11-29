import type { AqiCategory, GrapStage } from '@/types';

export interface AqiCategoryMeta {
  category: AqiCategory;
  labelEn: string;
  labelHi: string;
  rangeLabel: string;
  summaryEn: string;
  summaryHi: string;
  accentColor: string;
  badgeVariant: 'safe' | 'info' | 'warning' | 'severe';
  iconKind: 'check' | 'info' | 'alert' | 'octagon';
}

export const AQI_CATEGORY_META: Record<AqiCategory, AqiCategoryMeta> = {
  good: {
    category: 'good',
    labelEn: 'Good',
    labelHi: 'अच्छा',
    rangeLabel: '0–50',
    summaryEn: 'Clean air. Normal outdoor activities are suitable.',
    summaryHi: 'स्वच्छ हवा। सामान्य बाहरी गतिविधियाँ उपयुक्त हैं।',
    accentColor: 'var(--aqi-good)',
    badgeVariant: 'safe',
    iconKind: 'check',
  },
  satisfactory: {
    category: 'satisfactory',
    labelEn: 'Satisfactory',
    labelHi: 'संतोषजनक',
    rangeLabel: '51–100',
    summaryEn: 'Acceptable air. Sensitive members should monitor symptoms.',
    summaryHi: 'स्वीकार्य हवा। संवेदनशील सदस्य लक्षणों पर ध्यान दें।',
    accentColor: 'var(--aqi-satisfactory)',
    badgeVariant: 'safe',
    iconKind: 'check',
  },
  moderate: {
    category: 'moderate',
    labelEn: 'Moderate',
    labelHi: 'मध्यम',
    rangeLabel: '101–200',
    summaryEn: 'Reduce prolonged outdoor exertion; prefer cleaner windows.',
    summaryHi: 'लंबे समय तक भारी बाहरी व्यायाम कम करें; स्वच्छ समय चुनें।',
    accentColor: 'var(--aqi-moderate)',
    badgeVariant: 'warning',
    iconKind: 'info',
  },
  poor: {
    category: 'poor',
    labelEn: 'Poor',
    labelHi: 'खराब',
    rangeLabel: '201–300',
    summaryEn: 'Limit outdoor exertion; protect sensitive groups indoors.',
    summaryHi: 'बाहरी प्रयास सीमित करें; संवेदनशील सदस्यों को घर के अंदर रखें।',
    accentColor: 'var(--aqi-poor)',
    badgeVariant: 'warning',
    iconKind: 'alert',
  },
  very_poor: {
    category: 'very_poor',
    labelEn: 'Very Poor',
    labelHi: 'बहुत खराब',
    rangeLabel: '301–400',
    summaryEn: 'Avoid outdoor exercise; keep clean-air room sealed and filtered.',
    summaryHi: 'बाहरी व्यायाम से बचें; क्लीन-एयर रूम बंद और फ़िल्टर रखें।',
    accentColor: 'var(--aqi-very-poor)',
    badgeVariant: 'warning',
    iconKind: 'alert',
  },
  severe: {
    category: 'severe',
    labelEn: 'Severe',
    labelHi: 'गंभीर',
    rangeLabel: '401–450',
    summaryEn: 'Minimize outdoor exposure; prioritize indoor filtration.',
    summaryHi: 'बाहरी संपर्क न्यूनतम करें; इनडोर फ़िल्ट्रेशन को प्राथमिकता दें।',
    accentColor: 'var(--aqi-severe)',
    badgeVariant: 'severe',
    iconKind: 'octagon',
  },
  severe_plus: {
    category: 'severe_plus',
    labelEn: 'Severe+',
    labelHi: 'अति गंभीर',
    rangeLabel: '> 450',
    summaryEn: 'Urgent exposure reduction; vulnerable members stay indoors.',
    summaryHi: 'तत्काल बचाव आवश्यक; संवेदनशील सदस्य घर के भीतर रहें।',
    accentColor: 'var(--aqi-severe-plus)',
    badgeVariant: 'severe',
    iconKind: 'octagon',
  },
};

export const GRAP_STAGE_LABELS: Record<GrapStage, { en: string; hi: string }> = {
  stage_1: { en: 'GRAP Stage I', hi: 'GRAP चरण I' },
  stage_2: { en: 'GRAP Stage II', hi: 'GRAP चरण II' },
  stage_3: { en: 'GRAP Stage III', hi: 'GRAP चरण III' },
  stage_4: { en: 'GRAP Stage IV', hi: 'GRAP चरण IV' },
};
