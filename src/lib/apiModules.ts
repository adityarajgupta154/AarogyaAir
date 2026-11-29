import type {
  ActivityCategory,
  ActivityEnvironment,
  ActivityRecord,
  AlertPreferences,
  CommunityAdvisory,
  DailyExposureOverview,
  InstitutionDashboardData,
  InstitutionMember,
  InstitutionProfile,
  InstitutionRole,
  InstitutionType,
  PredictiveAlert,
  ProtectionActionTag,
  RouteComparisonResponse,
  RouteCoordinate,
  RouteTravelMode,
  SavedScenario,
  ScenarioSimulationInput,
  ScenarioSimulationResult,
  VoiceQueryRequest,
  VoiceQueryResponse,
  WeeklyExposureInsights,
} from '@/types';
import { apiFetch, parseApiErrorMessage } from './apiCore';

export async function createExposureActivity(params: {
  category: ActivityCategory;
  environment: ActivityEnvironment;
  date: string;
  startTime: string;
  durationMinutes: number;
  locationArea: string;
  latitude?: number;
  longitude?: number;
  aqiAtTime?: number | null;
  pm25AtTime?: number | null;
  protectionActions: ProtectionActionTag[];
  notes?: string;
}): Promise<ActivityRecord> {
  const res = await apiFetch('/api/exposure/activity', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  if (!res.ok)
    throw new Error(await parseApiErrorMessage(res, 'Unable to save activity.'));
  const json = (await res.json()) as { activity: ActivityRecord };
  return json.activity;
}

export async function updateExposureActivity(
  id: string,
  patch: Partial<{
    category: ActivityCategory;
    environment: ActivityEnvironment;
    startTime: string;
    durationMinutes: number;
    locationArea: string;
    protectionActions: ProtectionActionTag[];
    notes: string;
  }>,
): Promise<ActivityRecord> {
  const res = await apiFetch(`/api/exposure/activity/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  if (!res.ok)
    throw new Error(await parseApiErrorMessage(res, 'Unable to update activity.'));
  const json = (await res.json()) as { activity: ActivityRecord };
  return json.activity;
}

export async function deleteExposureActivity(id: string): Promise<void> {
  const res = await apiFetch(`/api/exposure/activity/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to delete activity.'));
  }
}

export async function fetchExposureSummary(params: {
  date: string;
  lat?: number;
  lon?: number;
  lang: 'en' | 'hi';
}): Promise<{ overview: DailyExposureOverview; weekly: WeeklyExposureInsights }> {
  const qs = new URLSearchParams({ date: params.date, lang: params.lang });
  if (params.lat !== undefined) qs.set('lat', String(params.lat));
  if (params.lon !== undefined) qs.set('lon', String(params.lon));
  const res = await apiFetch(`/api/exposure/summary?${qs.toString()}`);
  if (!res.ok) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to fetch exposure summary.'));
  }
  return (await res.json()) as {
    overview: DailyExposureOverview;
    weekly: WeeklyExposureInsights;
  };
}

export async function compareSmartRoutes(params: {
  origin: RouteCoordinate;
  destination: RouteCoordinate;
  travelMode: RouteTravelMode;
  lang: 'en' | 'hi';
}): Promise<RouteComparisonResponse> {
  const res = await apiFetch('/api/routes/compare', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to compare travel routes.'));
  }
  return (await res.json()) as RouteComparisonResponse;
}

export async function fetchAlertsState(): Promise<{
  alerts: PredictiveAlert[];
  unreadCount: number;
  preferences: AlertPreferences;
}> {
  const res = await apiFetch('/api/alerts');
  if (!res.ok) throw new Error(await parseApiErrorMessage(res, 'Unable to load alerts.'));
  return (await res.json()) as {
    alerts: PredictiveAlert[];
    unreadCount: number;
    preferences: AlertPreferences;
  };
}

export async function saveAlertPreferences(
  prefs: Omit<AlertPreferences, 'ownerUid' | 'updatedAt'>,
): Promise<AlertPreferences> {
  const res = await apiFetch('/api/alerts/preferences', {
    method: 'POST',
    body: JSON.stringify(prefs),
  });
  if (!res.ok) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to save alert preferences.'));
  }
  const json = (await res.json()) as { preferences: AlertPreferences };
  return json.preferences;
}

export async function evaluateForecastAlerts(params: {
  latitude: number;
  longitude: number;
  hasSensitiveMembers?: boolean;
}): Promise<{ newlyCreated: number; alerts: PredictiveAlert[]; unreadCount: number }> {
  const res = await apiFetch('/api/alerts/evaluate', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(
      await parseApiErrorMessage(res, 'Unable to evaluate forecast alerts.'),
    );
  }
  return (await res.json()) as {
    newlyCreated: number;
    alerts: PredictiveAlert[];
    unreadCount: number;
  };
}

export async function updateAlertReadState(
  id: string,
  patch: { read?: boolean; dismissed?: boolean },
): Promise<PredictiveAlert> {
  const res = await apiFetch(`/api/alerts/${encodeURIComponent(id)}/read`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  if (!res.ok) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to update alert state.'));
  }
  const json = (await res.json()) as { alert: PredictiveAlert };
  return json.alert;
}

export async function simulateWhatIfScenario(
  input: ScenarioSimulationInput,
): Promise<ScenarioSimulationResult> {
  const res = await apiFetch('/api/scenarios/simulate', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(
      await parseApiErrorMessage(res, 'Unable to run scenario simulation.'),
    );
  }
  const json = (await res.json()) as { result: ScenarioSimulationResult };
  return json.result;
}

export async function listSavedScenarios(): Promise<SavedScenario[]> {
  const res = await apiFetch('/api/scenarios');
  if (!res.ok) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to load saved scenarios.'));
  }
  const json = (await res.json()) as { scenarios: SavedScenario[] };
  return json.scenarios;
}

export async function saveWhatIfScenario(
  name: string,
  input: ScenarioSimulationInput,
): Promise<SavedScenario> {
  const res = await apiFetch('/api/scenarios', {
    method: 'POST',
    body: JSON.stringify({ name, input }),
  });
  if (!res.ok)
    throw new Error(await parseApiErrorMessage(res, 'Unable to save scenario.'));
  const json = (await res.json()) as { scenario: SavedScenario };
  return json.scenario;
}

export async function deleteSavedScenario(id: string): Promise<void> {
  const res = await apiFetch(`/api/scenarios/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to delete scenario.'));
  }
}

export async function queryVoiceAssistant(
  params: VoiceQueryRequest,
): Promise<VoiceQueryResponse> {
  const res = await apiFetch('/api/voice/query', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to reach Voice Copilot.'));
  }
  return (await res.json()) as VoiceQueryResponse;
}

export async function listMyInstitutions(): Promise<
  Array<{
    institution: InstitutionProfile;
    callerRole: InstitutionRole;
    memberCount: number;
    advisoryCount: number;
  }>
> {
  const res = await apiFetch('/api/institutions');
  if (!res.ok) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to load institutions.'));
  }
  const json = (await res.json()) as {
    institutions: Array<{
      institution: InstitutionProfile;
      callerRole: InstitutionRole;
      memberCount: number;
      advisoryCount: number;
    }>;
  };
  return json.institutions;
}

export async function createInstitution(params: {
  name: string;
  locationLabel: string;
  latitude: number;
  longitude: number;
  type: InstitutionType;
  operatingHours: string;
  contactInfo?: string;
}): Promise<InstitutionProfile> {
  const res = await apiFetch('/api/institutions', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to create institution.'));
  }
  const json = (await res.json()) as { institution: InstitutionProfile };
  return json.institution;
}

export async function fetchInstitutionDashboard(
  id: string,
  lang: 'en' | 'hi',
): Promise<InstitutionDashboardData> {
  const res = await apiFetch(
    `/api/institutions/${encodeURIComponent(id)}?lang=${encodeURIComponent(lang)}`,
  );
  if (!res.ok) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to load school dashboard.'));
  }
  return (await res.json()) as InstitutionDashboardData;
}

export async function addInstitutionMember(
  institutionId: string,
  params: { memberUid: string; displayLabel: string; role: InstitutionRole },
): Promise<InstitutionMember> {
  const res = await apiFetch(
    `/api/institutions/${encodeURIComponent(institutionId)}/members`,
    {
      method: 'POST',
      body: JSON.stringify(params),
    },
  );
  if (!res.ok) {
    throw new Error(await parseApiErrorMessage(res, 'Unable to add institution member.'));
  }
  const json = (await res.json()) as { member: InstitutionMember };
  return json.member;
}

export async function createInstitutionAdvisory(
  institutionId: string,
  params: { customNote?: string; availableResources?: string[]; lang: 'en' | 'hi' },
): Promise<CommunityAdvisory> {
  const res = await apiFetch(
    `/api/institutions/${encodeURIComponent(institutionId)}/advisories`,
    {
      method: 'POST',
      body: JSON.stringify(params),
    },
  );
  if (!res.ok) {
    throw new Error(
      await parseApiErrorMessage(res, 'Unable to generate parent advisory.'),
    );
  }
  const json = (await res.json()) as { advisory: CommunityAdvisory };
  return json.advisory;
}
