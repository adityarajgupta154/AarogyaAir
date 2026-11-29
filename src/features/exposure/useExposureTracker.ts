import * as React from 'react';
import { useToast } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { useAirQuality } from '@/hooks/useAirQuality';
import {
  createExposureActivity,
  deleteExposureActivity,
  fetchExposureSummary,
  updateExposureActivity,
} from '@/lib/api';
import type {
  ActivityCategory,
  ActivityEnvironment,
  ActivityRecord,
  DailyExposureOverview,
  ProtectionActionTag,
  WeeklyExposureInsights,
} from '@/types';
import { todayIso } from './exposureConstants';

export interface ExposureTrackerState {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  overview: DailyExposureOverview | null;
  weekly: WeeklyExposureInsights | null;
  loadingSummary: boolean;
  editingId: string | null;
  category: ActivityCategory;
  setCategory: (category: ActivityCategory) => void;
  environment: ActivityEnvironment;
  setEnvironment: (env: ActivityEnvironment) => void;
  startTime: string;
  setStartTime: (val: string) => void;
  durationMinutes: string;
  setDurationMinutes: (val: string) => void;
  locationArea: string;
  setLocationArea: (val: string) => void;
  protectionActions: ProtectionActionTag[];
  notes: string;
  setNotes: (val: string) => void;
  saving: boolean;
  maxWeeklyVal: number;
  liveAqi: number | null;
  toggleProtection: (tag: ProtectionActionTag) => void;
  resetForm: () => void;
  startEdit: (act: ActivityRecord) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  handleDelete: (id: string) => Promise<void>;
}

function useExposureFormState(defaultLocation: string) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [category, setCategory] = React.useState<ActivityCategory>('commuting');
  const [environment, setEnvironment] = React.useState<ActivityEnvironment>('outdoor');
  const [startTime, setStartTime] = React.useState('08:30');
  const [durationMinutes, setDurationMinutes] = React.useState('35');
  const [locationArea, setLocationArea] = React.useState(defaultLocation);
  const [protectionActions, setProtectionActions] = React.useState<ProtectionActionTag[]>(
    [],
  );
  const [notes, setNotes] = React.useState('');

  const toggleProtection = (tag: ProtectionActionTag): void => {
    setProtectionActions((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };
  const resetForm = (): void => {
    setEditingId(null);
    setCategory('commuting');
    setEnvironment('outdoor');
    setStartTime('08:30');
    setDurationMinutes('35');
    setLocationArea(defaultLocation);
    setProtectionActions([]);
    setNotes('');
  };
  const startEdit = (act: ActivityRecord): void => {
    setEditingId(act.id);
    setCategory(act.category);
    setEnvironment(act.environment);
    setStartTime(act.startTime);
    setDurationMinutes(String(act.durationMinutes));
    setLocationArea(act.locationArea);
    setProtectionActions(act.protectionActions);
    setNotes(act.notes ?? '');
  };

  return {
    editingId,
    category,
    setCategory,
    environment,
    setEnvironment,
    startTime,
    setStartTime,
    durationMinutes,
    setDurationMinutes,
    locationArea,
    setLocationArea,
    protectionActions,
    notes,
    setNotes,
    toggleProtection,
    resetForm,
    startEdit,
  };
}

async function persistExposureActivity(args: {
  form: ReturnType<typeof useExposureFormState>;
  duration: number;
  selectedDate: string;
  latitude?: number;
  longitude?: number;
  aqiAtTime: number | null;
  pm25AtTime: number | null;
}): Promise<'updated' | 'created'> {
  const area = args.form.locationArea.trim() || 'Local area';
  const noteVal = args.form.notes.trim() || undefined;
  if (args.form.editingId) {
    await updateExposureActivity(args.form.editingId, {
      category: args.form.category,
      environment: args.form.environment,
      startTime: args.form.startTime,
      durationMinutes: args.duration,
      locationArea: area,
      protectionActions: args.form.protectionActions,
      notes: noteVal,
    });
    return 'updated';
  }
  await createExposureActivity({
    category: args.form.category,
    environment: args.form.environment,
    date: args.selectedDate,
    startTime: args.form.startTime,
    durationMinutes: args.duration,
    locationArea: area,
    latitude: args.latitude,
    longitude: args.longitude,
    aqiAtTime: args.aqiAtTime,
    pm25AtTime: args.pm25AtTime,
    protectionActions: args.form.protectionActions,
    notes: noteVal,
  });
  return 'created';
}

function savedToastTitle(mode: 'updated' | 'created', lang: 'en' | 'hi'): string {
  if (mode === 'updated') {
    return lang === 'hi' ? 'गतिविधि अपडेट हो गई' : 'Activity updated';
  }
  return lang === 'hi' ? 'गतिविधि लॉग हो गई' : 'Activity logged';
}

/** Manages daily exposure activity logging, summary loading, and form actions. */
export function useExposureTracker(): ExposureTrackerState {
  const { profile, lang } = useProfile();
  const { notify } = useToast();
  const airQuery = useAirQuality(profile?.location.latitude, profile?.location.longitude);

  const [selectedDate, setSelectedDate] = React.useState(todayIso);
  const [overview, setOverview] = React.useState<DailyExposureOverview | null>(null);
  const [weekly, setWeekly] = React.useState<WeeklyExposureInsights | null>(null);
  const [loadingSummary, setLoadingSummary] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const form = useExposureFormState(profile?.location.label ?? 'Dwarka, New Delhi');

  const loadSummary = React.useCallback(async () => {
    setLoadingSummary(true);
    try {
      const data = await fetchExposureSummary({
        date: selectedDate,
        lat: profile?.location.latitude,
        lon: profile?.location.longitude,
        lang,
      });
      setOverview(data.overview);
      setWeekly(data.weekly);
    } catch {
      setOverview(null);
    } finally {
      setLoadingSummary(false);
    }
  }, [selectedDate, profile?.location.latitude, profile?.location.longitude, lang]);

  React.useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    const duration = Number(form.durationMinutes);
    if (!Number.isFinite(duration) || duration < 5 || duration > 1440) {
      notify({
        title:
          lang === 'hi'
            ? 'अवधि 5 से 1440 मिनट के बीच होनी चाहिए।'
            : 'Duration must be between 5 and 1440 minutes.',
        variant: 'warning',
      });
      return;
    }
    setSaving(true);
    try {
      const mode = await persistExposureActivity({
        form,
        duration,
        selectedDate,
        latitude: profile?.location.latitude,
        longitude: profile?.location.longitude,
        aqiAtTime: airQuery.data?.current.aqi ?? null,
        pm25AtTime: airQuery.data?.current.pm25 ?? null,
      });
      notify({ title: savedToastTitle(mode, lang), variant: 'success' });
      form.resetForm();
      await loadSummary();
    } catch {
      notify({
        title: lang === 'hi' ? 'सहेजने में समस्या आई' : 'Could not save activity',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string): Promise<void> => {
    try {
      await deleteExposureActivity(id);
      if (form.editingId === id) form.resetForm();
      await loadSummary();
      notify({
        title: lang === 'hi' ? 'गतिविधि हटाई गई' : 'Activity deleted',
        variant: 'info',
      });
    } catch {
      notify({
        title: lang === 'hi' ? 'हटाने में समस्या आई' : 'Unable to delete activity',
        variant: 'error',
      });
    }
  };

  const maxWeeklyVal = Math.max(
    10,
    ...(weekly?.days.map((d) => d.estimatedExposureIndex ?? 0) ?? [0]),
  );
  return {
    selectedDate,
    setSelectedDate,
    overview,
    weekly,
    loadingSummary,
    saving,
    maxWeeklyVal,
    liveAqi: airQuery.data?.current.aqi ?? null,
    ...form,
    handleSubmit,
    handleDelete,
  };
}
