import { getActiveAuthToken, getDemoClientSessionId } from '@/context/AuthContext';
import type {
  AirQualityResponse,
  CommunityAdvisory,
  DailyProtectionPlan,
  HouseholdProfile,
} from '@/types';

export interface CityCandidate {
  label: string;
  latitude: number;
  longitude: number;
}

export const PRESET_INDIAN_CITIES: CityCandidate[] = [
  { label: 'Dwarka, New Delhi', latitude: 28.59, longitude: 77.05 },
  { label: 'Sector 50, Noida', latitude: 28.57, longitude: 77.35 },
  { label: 'Gurugram, Haryana', latitude: 28.46, longitude: 77.03 },
  { label: 'Lucknow, Uttar Pradesh', latitude: 26.85, longitude: 80.95 },
  { label: 'Patna, Bihar', latitude: 25.59, longitude: 85.14 },
  { label: 'Bengaluru, Karnataka', latitude: 12.97, longitude: 77.59 },
];

export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = await getActiveAuthToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  } else {
    headers.set('X-Demo-Session', getDemoClientSessionId());
  }
  return fetch(input, { ...init, headers });
}

export async function parseApiErrorMessage(
  res: Response,
  fallback: string,
): Promise<string> {
  try {
    const json = (await res.json()) as { error?: { message?: string } | string };
    if (typeof json.error === 'object' && json.error?.message) {
      return json.error.message;
    }
    if (typeof json.error === 'string' && json.error.trim()) {
      return json.error;
    }
  } catch {
    // Ignore non-JSON bodies
  }
  return fallback;
}

export async function searchCities(query: string): Promise<CityCandidate[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return PRESET_INDIAN_CITIES;

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed,
  )}&count=6&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Location search unavailable right now.');
  }

  const data = (await res.json()) as {
    results?: Array<{
      name: string;
      admin1?: string;
      country?: string;
      latitude: number;
      longitude: number;
    }>;
  };

  return (data.results ?? []).map((item) => ({
    label: [item.name, item.admin1, item.country].filter(Boolean).join(', '),
    latitude: Math.round(item.latitude * 100) / 100,
    longitude: Math.round(item.longitude * 100) / 100,
  }));
}

export async function fetchAirQuality(
  lat: number,
  lon: number,
): Promise<AirQualityResponse> {
  const res = await apiFetch(
    `/api/air-quality?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`,
  );
  if (!res.ok) {
    throw new Error(
      await parseApiErrorMessage(res, 'Could not reach live air-quality service.'),
    );
  }
  return (await res.json()) as AirQualityResponse;
}

export async function createServerProfile(
  input: Omit<HouseholdProfile, 'id' | 'createdAt'>,
): Promise<HouseholdProfile> {
  const res = await apiFetch('/api/profile', {
    method: 'POST',
    body: JSON.stringify({
      ...input,
      members: input.members.map((m) => ({
        id: m.id,
        ageGroup: m.ageGroup,
        sensitivity: m.sensitivity,
        outdoorExposure: m.outdoorExposure,
      })),
    }),
  });
  if (!res.ok) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to save profile on server.'));
  }
  const json = (await res.json()) as { profile: HouseholdProfile };
  return json.profile;
}

export async function deleteServerProfile(id: string): Promise<void> {
  const res = await apiFetch(`/api/profile/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to delete profile.'));
  }
}

export async function deleteServerAccountData(): Promise<void> {
  const res = await apiFetch('/api/profile/account', {
    method: 'DELETE',
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to purge server data.'));
  }
}

export async function requestDailyPlan(params: {
  profileId: string;
  latitude: number;
  longitude: number;
}): Promise<DailyProtectionPlan> {
  const res = await apiFetch('/api/plan', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(
      await parseApiErrorMessage(res, 'Unable to generate protection plan.'),
    );
  }
  const json = (await res.json()) as { plan: DailyProtectionPlan };
  return json.plan;
}

export async function requestCommunityAdvisory(params: {
  communityName: string;
  latitude: number;
  longitude: number;
  locationLabel: string;
  audience: CommunityAdvisory['audience'];
  availableResources?: string[];
  customNote?: string;
  lang: 'en' | 'hi';
}): Promise<CommunityAdvisory> {
  const res = await apiFetch('/api/community-advisory', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to generate advisory.'));
  }
  const json = (await res.json()) as { advisory: CommunityAdvisory };
  return json.advisory;
}
