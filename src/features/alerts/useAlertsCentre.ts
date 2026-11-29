import * as React from 'react';
import { useToast } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import {
  evaluateForecastAlerts,
  fetchAlertsState,
  saveAlertPreferences,
  updateAlertReadState,
} from '@/lib/api';
import { registerWebPushToken, unregisterWebPushToken } from '@/lib/fcm';
import type { AlertPreferences, PredictiveAlert } from '@/types';

export type EditableAlertPrefs = Omit<AlertPreferences, 'ownerUid' | 'updatedAt'>;

const DEFAULT_PREFS: EditableAlertPrefs = {
  aqiThreshold: 200,
  morningDigest: true,
  eveningSummary: true,
  forecastAlerts: true,
  quietHoursEnabled: true,
  quietStart: '22:00',
  quietEnd: '06:30',
  language: 'en',
  channels: ['in_app'],
};

function toEditablePrefs(data: AlertPreferences): EditableAlertPrefs {
  return {
    aqiThreshold: data.aqiThreshold,
    morningDigest: data.morningDigest,
    eveningSummary: data.eveningSummary,
    forecastAlerts: data.forecastAlerts,
    quietHoursEnabled: data.quietHoursEnabled,
    quietStart: data.quietStart,
    quietEnd: data.quietEnd,
    language: data.language,
    channels: data.channels,
    fcmToken: data.fcmToken,
  };
}

export interface AlertsCentreState {
  alerts: PredictiveAlert[];
  unreadCount: number;
  prefs: EditableAlertPrefs;
  setPrefs: React.Dispatch<React.SetStateAction<EditableAlertPrefs>>;
  loading: boolean;
  evaluating: boolean;
  savingPrefs: boolean;
  handleEvaluateNow: () => Promise<void>;
  handleSavePrefs: (e: React.FormEvent) => Promise<void>;
  handleToggleWebPush: (enabled: boolean) => Promise<void>;
  markRead: (id: string, dismissed?: boolean) => Promise<void>;
}

/** Manages predictive forecast alerts, quiet hours, web push registration, and read state. */
export function useAlertsCentre(): AlertsCentreState {
  const { profile, lang } = useProfile();
  const { notify } = useToast();

  const [alerts, setAlerts] = React.useState<PredictiveAlert[]>([]);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [prefs, setPrefs] = React.useState<EditableAlertPrefs>(DEFAULT_PREFS);
  const [loading, setLoading] = React.useState(true);
  const [evaluating, setEvaluating] = React.useState(false);
  const [savingPrefs, setSavingPrefs] = React.useState(false);

  const loadState = React.useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAlertsState();
      setAlerts(data.alerts);
      setUnreadCount(data.unreadCount);
      setPrefs(toEditablePrefs(data.preferences));
    } catch {
      // keep fallback state cleanly
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadState();
  }, [loadState]);

  const handleEvaluateNow = async (): Promise<void> => {
    const hasSensitiveMembers = profile?.members.some(
      (m) =>
        m.ageGroup !== 'adult' ||
        !m.sensitivity.includes('none') ||
        m.outdoorExposure === 'high',
    );
    setEvaluating(true);
    try {
      const res = await evaluateForecastAlerts({
        latitude: profile?.location.latitude ?? 28.59,
        longitude: profile?.location.longitude ?? 77.05,
        hasSensitiveMembers,
      });
      setAlerts(res.alerts);
      setUnreadCount(res.unreadCount);
      const noDup =
        lang === 'hi'
          ? 'कोई नया डुप्लिकेट अलर्ट नहीं'
          : 'Forecast checked (duplicates suppressed cleanly)';
      notify({
        title:
          res.newlyCreated > 0
            ? `${res.newlyCreated} forecast alert(s) generated`
            : noDup,
        variant: res.newlyCreated > 0 ? 'warning' : 'info',
      });
    } catch {
      notify({
        title:
          lang === 'hi'
            ? 'पूर्वानुमान जांच अभी उपलब्ध नहीं है'
            : 'Unable to evaluate forecast right now',
        variant: 'error',
      });
    } finally {
      setEvaluating(false);
    }
  };

  const handleSavePrefs = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      const saved = await saveAlertPreferences(prefs);
      setPrefs(toEditablePrefs(saved));
      notify({
        title: lang === 'hi' ? 'अलर्ट प्राथमिकताएँ सहेजी गईं' : 'Alert preferences saved',
        variant: 'success',
      });
    } catch {
      notify({ title: 'Unable to save alert settings.', variant: 'error' });
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleToggleWebPush = async (enabled: boolean): Promise<void> => {
    if (!enabled) {
      await unregisterWebPushToken();
      setPrefs((p) => ({ ...p, channels: ['in_app'], fcmToken: undefined }));
      return;
    }
    const res = await registerWebPushToken();
    if (res.token) {
      setPrefs((p) => ({ ...p, channels: ['in_app', 'web_push'], fcmToken: res.token }));
      notify({ title: 'Browser push notifications enabled', variant: 'success' });
      return;
    }
    notify({
      title: res.reason ?? 'Browser push requires Firebase VAPID setup.',
      variant: 'info',
    });
  };

  const markRead = async (id: string, dismissed = false): Promise<void> => {
    try {
      await updateAlertReadState(id, { read: true, dismissed });
      await loadState();
    } catch {
      // ignore cleanly
    }
  };

  return {
    alerts,
    unreadCount,
    prefs,
    setPrefs,
    loading,
    evaluating,
    savingPrefs,
    handleEvaluateNow,
    handleSavePrefs,
    handleToggleWebPush,
    markRead,
  };
}
