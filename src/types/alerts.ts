export type AlertType =
  | 'deteriorating_trend'
  | 'poor_air_period'
  | 'cleaner_window'
  | 'forecast_change'
  | 'household_precaution';

export type AlertSeverity = 'info' | 'warning' | 'severe';

export type NotificationChannel = 'in_app' | 'web_push';

export interface AlertPreferences {
  ownerUid: string;
  aqiThreshold: number;
  morningDigest: boolean;
  eveningSummary: boolean;
  forecastAlerts: boolean;
  quietHoursEnabled: boolean;
  quietStart: string; // HH:mm
  quietEnd: string; // HH:mm
  language: 'en' | 'hi';
  channels: NotificationChannel[];
  fcmToken?: string;
  updatedAt: string;
}

export interface PredictiveAlert {
  id: string;
  ownerUid: string;
  dedupeKey: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  recommendedAction: string;
  relatedTimeWindow: string;
  dataSource: string;
  publishedAt: string;
  read: boolean;
  dismissed: boolean;
  deliveryStatus: 'delivered_in_app' | 'deferred_quiet_hours' | 'failed_retryable';
}
