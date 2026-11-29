import * as React from 'react';
import { createServerProfile, deleteServerProfile } from '@/lib/api';
import type { HouseholdProfile, PreferredLanguage } from '@/types';

const PROFILE_STORAGE_KEY = 'aarogyaair_profile_v1';
const LANG_STORAGE_KEY = 'aarogyaair_lang_v1';

interface ProfileContextValue {
  profile: HouseholdProfile | null;
  lang: PreferredLanguage;
  setLang: (lang: PreferredLanguage) => void;
  saveProfile: (input: Omit<HouseholdProfile, 'id' | 'createdAt'>) => Promise<HouseholdProfile>;
  updateLocation: (location: HouseholdProfile['location']) => Promise<void>;
  deleteProfile: () => Promise<void>;
  loadSampleFamily: () => Promise<HouseholdProfile>;
}

const ProfileContext = React.createContext<ProfileContextValue | null>(null);

function readStoredProfile(): HouseholdProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as HouseholdProfile) : null;
  } catch {
    return null;
  }
}

function readStoredLang(): PreferredLanguage {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    return raw === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export function ProfileProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [profile, setProfile] = React.useState<HouseholdProfile | null>(() =>
    readStoredProfile(),
  );
  const [lang, setLangState] = React.useState<PreferredLanguage>(() =>
    readStoredLang(),
  );

  React.useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage quota errors in restricted browsing modes.
    }
  }, [lang]);

  const setLang = React.useCallback((next: PreferredLanguage) => {
    setLangState(next);
    setProfile((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, preferredLanguage: next };
      try {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const saveProfile = React.useCallback(
    async (
      input: Omit<HouseholdProfile, 'id' | 'createdAt'>,
    ): Promise<HouseholdProfile> => {
      let saved: HouseholdProfile;
      try {
        saved = await createServerProfile(input);
      } catch {
        // Offline / client-only resilient fallback
        saved = {
          ...input,
          id: `prof_local_${Date.now().toString(36)}`,
          createdAt: new Date().toISOString(),
        };
      }

      setProfile(saved);
      setLangState(saved.preferredLanguage);
      try {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(saved));
      } catch {
        // ignore
      }
      return saved;
    },
    [],
  );

  const updateLocation = React.useCallback(
    async (location: HouseholdProfile['location']): Promise<void> => {
      const base: Omit<HouseholdProfile, 'id' | 'createdAt'> = profile
        ? {
            location,
            members: profile.members,
            schoolOrWorkTime: profile.schoolOrWorkTime,
            availableResources: profile.availableResources,
            preferredLanguage: lang,
            consentGiven: profile.consentGiven,
          }
        : {
            location,
            members: [
              {
                id: 'member_default_1',
                ageGroup: 'adult',
                sensitivity: ['none'],
                outdoorExposure: 'medium',
              },
            ],
            availableResources: {
              hepaPurifier: false,
              n95Masks: true,
              car: false,
              publicTransportAccess: true,
            },
            preferredLanguage: lang,
            consentGiven: true,
          };

      await saveProfile(base);
    },
    [profile, lang, saveProfile],
  );

  const deleteProfile = React.useCallback(async (): Promise<void> => {
    if (profile && !profile.id.startsWith('prof_local_')) {
      try {
        await deleteServerProfile(profile.id);
      } catch {
        // Still clear local profile state cleanly.
      }
    }
    setProfile(null);
    try {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [profile]);

  const loadSampleFamily = React.useCallback(async (): Promise<HouseholdProfile> => {
    return saveProfile({
      location: { label: 'Dwarka, New Delhi', latitude: 28.59, longitude: 77.05 },
      members: [
        {
          id: 'demo_child',
          ageGroup: 'child',
          sensitivity: ['asthma'],
          outdoorExposure: 'medium',
        },
        {
          id: 'demo_elder',
          ageGroup: 'older_adult',
          sensitivity: ['copd'],
          outdoorExposure: 'low',
        },
        {
          id: 'demo_adult',
          ageGroup: 'adult',
          sensitivity: ['none'],
          outdoorExposure: 'medium',
        },
      ],
      schoolOrWorkTime: '08:00',
      availableResources: {
        hepaPurifier: true,
        n95Masks: true,
        car: true,
        publicTransportAccess: true,
      },
      preferredLanguage: lang,
      consentGiven: true,
    });
  }, [lang, saveProfile]);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        lang,
        setLang,
        saveProfile,
        updateLocation,
        deleteProfile,
        loadSampleFamily,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextValue {
  const ctx = React.useContext(ProfileContext);
  if (!ctx) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return ctx;
}
