import type { ActivityCategory, ActivityEnvironment, ProtectionActionTag } from '@/types';

export const CATEGORY_OPTIONS: Array<{
  value: ActivityCategory;
  en: string;
  hi: string;
  defaultEnv: ActivityEnvironment;
}> = [
  { value: 'walking', en: 'Walking', hi: 'पैदल चलना', defaultEnv: 'outdoor' },
  { value: 'cycling', en: 'Cycling', hi: 'साइकिल चलाना', defaultEnv: 'outdoor' },
  { value: 'commuting', en: 'Commuting', hi: 'दैनिक यात्रा', defaultEnv: 'outdoor' },
  {
    value: 'outdoor_exercise',
    en: 'Outdoor exercise',
    hi: 'बाहरी व्यायाम',
    defaultEnv: 'outdoor',
  },
  {
    value: 'school_travel',
    en: 'School travel',
    hi: 'स्कूल आना-जाना',
    defaultEnv: 'outdoor',
  },
  { value: 'outdoor_work', en: 'Outdoor work', hi: 'बाहरी कार्य', defaultEnv: 'outdoor' },
  { value: 'indoor', en: 'Indoor activities', hi: 'इनडोर गतिविधि', defaultEnv: 'indoor' },
];

export const PROTECTION_OPTIONS: Array<{
  value: ProtectionActionTag;
  en: string;
  hi: string;
}> = [
  { value: 'n95_mask', en: 'N95 mask', hi: 'N95 मास्क' },
  { value: 'hepa_purifier', en: 'HEPA purifier', hi: 'HEPA प्यूरीफ़ायर' },
  { value: 'clean_room', en: 'Clean-air room', hi: 'क्लीन-एयर रूम' },
  { value: 'windows_closed', en: 'Windows closed', hi: 'खिड़कियाँ बंद' },
];

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
