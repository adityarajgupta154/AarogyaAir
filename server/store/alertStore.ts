import type { AlertPreferences, PredictiveAlert } from '../../src/types/alerts.js';

export function buildDefaultAlertPreferences(ownerUid: string): AlertPreferences {
  return {
    ownerUid,
    aqiThreshold: 200,
    morningDigest: true,
    eveningSummary: true,
    forecastAlerts: true,
    quietHoursEnabled: true,
    quietStart: '22:00',
    quietEnd: '06:30',
    language: 'en',
    channels: ['in_app'],
    updatedAt: new Date().toISOString(),
  };
}

export interface AlertRepository {
  getPreferences(ownerUid: string): AlertPreferences;
  savePreferences(prefs: AlertPreferences): AlertPreferences;
  listAlerts(ownerUid: string): PredictiveAlert[];
  findAlertById(id: string): PredictiveAlert | undefined;
  addAlerts(alerts: PredictiveAlert[]): void;
  updateAlertState(
    id: string,
    patch: Partial<Pick<PredictiveAlert, 'read' | 'dismissed'>>,
  ): PredictiveAlert | undefined;
  deleteByOwner(ownerUid: string): number;
}

export class InMemoryAlertStore implements AlertRepository {
  private readonly prefsMap = new Map<string, AlertPreferences>();
  private readonly alertsMap = new Map<string, PredictiveAlert>();

  getPreferences(ownerUid: string): AlertPreferences {
    const existing = this.prefsMap.get(ownerUid);
    if (existing) return existing;
    const defaults = buildDefaultAlertPreferences(ownerUid);
    this.prefsMap.set(ownerUid, defaults);
    return defaults;
  }

  savePreferences(prefs: AlertPreferences): AlertPreferences {
    const saved: AlertPreferences = {
      ...prefs,
      updatedAt: new Date().toISOString(),
    };
    this.prefsMap.set(prefs.ownerUid, saved);
    return saved;
  }

  listAlerts(ownerUid: string): PredictiveAlert[] {
    const items: PredictiveAlert[] = [];
    for (const alert of this.alertsMap.values()) {
      if (alert.ownerUid !== ownerUid || alert.dismissed) continue;
      items.push(alert);
    }
    return items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }

  findAlertById(id: string): PredictiveAlert | undefined {
    return this.alertsMap.get(id);
  }

  addAlerts(alerts: PredictiveAlert[]): void {
    for (const alert of alerts) {
      this.alertsMap.set(alert.id, alert);
    }
  }

  updateAlertState(
    id: string,
    patch: Partial<Pick<PredictiveAlert, 'read' | 'dismissed'>>,
  ): PredictiveAlert | undefined {
    const existing = this.alertsMap.get(id);
    if (!existing) return undefined;
    const updated: PredictiveAlert = { ...existing, ...patch };
    this.alertsMap.set(id, updated);
    return updated;
  }

  deleteByOwner(ownerUid: string): number {
    this.prefsMap.delete(ownerUid);
    let removed = 0;
    for (const [id, alert] of this.alertsMap.entries()) {
      if (alert.ownerUid === ownerUid) {
        this.alertsMap.delete(id);
        removed += 1;
      }
    }
    return removed;
  }
}

export const defaultAlertStore = new InMemoryAlertStore();
