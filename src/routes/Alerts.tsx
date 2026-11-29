import * as React from 'react';
import { Bell, BellRing, Check, Clock, RefreshCw, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
} from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { AlertPreferencesCard } from '@/features/alerts/AlertPreferencesCard';
import { useAlertsCentre } from '@/features/alerts/useAlertsCentre';
import type { PreferredLanguage, PredictiveAlert } from '@/types';

function AlertItemCard({
  alert,
  onMarkRead,
}: {
  alert: PredictiveAlert;
  onMarkRead: (id: string, dismissed?: boolean) => Promise<void>;
}): React.ReactElement {
  const severityVariant =
    alert.severity === 'severe'
      ? 'severe'
      : alert.severity === 'warning'
        ? 'warning'
        : 'info';
  const timeStr = new Date(alert.publishedAt).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <li>
      <Card
        surface={alert.read ? 'primary' : 'mint'}
        className={!alert.read ? 'border-teal' : undefined}
      >
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={severityVariant}>{alert.severity.toUpperCase()}</Badge>
              <Badge variant="neutral">{alert.type.replace(/_/g, ' ')}</Badge>
              {!alert.read && <Badge variant="safe">Unread</Badge>}
            </div>
            <span className="flex items-center gap-1 text-xs text-text-muted">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {alert.relatedTimeWindow}
            </span>
          </div>
          <CardTitle className="pt-1 text-base">{alert.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="text-text-secondary">{alert.recommendedAction}</p>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 text-xs text-text-muted">
            <span>
              {alert.dataSource} · {timeStr}
              {alert.deliveryStatus === 'deferred_quiet_hours'
                ? ' · Quiet hours deferred'
                : ''}
            </span>
            <div className="flex items-center gap-2">
              {!alert.read && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    void onMarkRead(alert.id, false);
                  }}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mark read</span>
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  void onMarkRead(alert.id, true);
                }}
              >
                <Trash2 className="h-3.5 w-3.5 text-severe" aria-hidden="true" />
                <span>Dismiss</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </li>
  );
}

function AlertFeed({
  lang,
  loading,
  alerts,
  onEvaluate,
  onMarkRead,
}: {
  lang: PreferredLanguage;
  loading: boolean;
  alerts: PredictiveAlert[];
  onEvaluate: () => Promise<void>;
  onMarkRead: (id: string, dismissed?: boolean) => Promise<void>;
}): React.ReactElement {
  if (loading) return <p className="text-sm text-text-muted">Loading alerts…</p>;
  if (alerts.length === 0) {
    return (
      <EmptyState
        icon={<Bell className="h-6 w-6" />}
        title={lang === 'hi' ? 'कोई सक्रिय अलर्ट नहीं' : 'No active alerts yet'}
        description={
          lang === 'hi'
            ? 'अपने चुने हुए स्थान के अगले 24 घंटों का पूर्वानुमान जांचने के लिए क्लिक करें।'
            : 'Click "Evaluate forecast now" to scan the next 24 hours against your thresholds.'
        }
        actionLabel={lang === 'hi' ? 'अभी जाँचें' : 'Evaluate forecast now'}
        onAction={() => {
          void onEvaluate();
        }}
      />
    );
  }
  return (
    <ul className="space-y-3">
      {alerts.map((alert) => (
        <AlertItemCard key={alert.id} alert={alert} onMarkRead={onMarkRead} />
      ))}
    </ul>
  );
}

export default function AlertsPage(): React.ReactElement {
  const { lang } = useProfile();
  const state = useAlertsCentre();

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-extrabold text-text-heading sm:text-3xl">
              {lang === 'hi' ? 'पूर्वानुमान वायु अलर्ट केंद्र' : 'Predictive Alert Intelligence'}
            </h1>
            <Badge variant={state.unreadCount > 0 ? 'warning' : 'safe'}>
              {state.unreadCount} unread
            </Badge>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
            {lang === 'hi'
              ? 'वायु गुणवत्ता खराब होने से पहले ही पूर्वानुमान रुझानों, शांत घंटों और कस्टम सीमाओं के आधार पर समय पर सूचना पाएँ।'
              : 'Get ahead of air-quality deterioration with forecast-based alerts, quiet hours, and automatic duplicate suppression.'}
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          isLoading={state.evaluating}
          onClick={() => {
            void state.handleEvaluateNow();
          }}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>{lang === 'hi' ? 'पूर्वानुमान अभी जाँचें' : 'Evaluate forecast now'}</span>
        </Button>
      </header>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section aria-label="Alert Centre" className="space-y-4 lg:col-span-7">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-text-heading">
            <BellRing className="h-5 w-5 text-teal" aria-hidden="true" />
            <span>{lang === 'hi' ? 'अलर्ट केंद्र' : 'Alert Centre'}</span>
          </h2>
          <AlertFeed
            lang={lang}
            loading={state.loading}
            alerts={state.alerts}
            onEvaluate={state.handleEvaluateNow}
            onMarkRead={state.markRead}
          />
        </section>
        <section className="lg:col-span-5">
          <AlertPreferencesCard
            lang={lang}
            prefs={state.prefs}
            setPrefs={state.setPrefs}
            savingPrefs={state.savingPrefs}
            onSubmit={state.handleSavePrefs}
            onToggleWebPush={state.handleToggleWebPush}
          />
        </section>
      </div>
    </div>
  );
}
