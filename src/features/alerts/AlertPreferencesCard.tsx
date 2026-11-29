import * as React from 'react';
import { Settings2 } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Slider,
  Toggle,
} from '@/components/ui';
import type { PreferredLanguage } from '@/types';
import type { EditableAlertPrefs } from './useAlertsCentre';

interface Props {
  lang: PreferredLanguage;
  prefs: EditableAlertPrefs;
  setPrefs: React.Dispatch<React.SetStateAction<EditableAlertPrefs>>;
  savingPrefs: boolean;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onToggleWebPush: (checked: boolean) => Promise<void>;
}

/** Configuration card for alert thresholds, quiet hours, language, and web push opt-in. */
export function AlertPreferencesCard({
  lang,
  prefs,
  setPrefs,
  savingPrefs,
  onSubmit,
  onToggleWebPush,
}: Props): React.ReactElement {
  return (
    <Card surface="primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Settings2 className="h-4 w-4 text-teal" aria-hidden="true" />
          <span>{lang === 'hi' ? 'अलर्ट और शांत घंटे नियम' : 'Alert Preferences'}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            void onSubmit(e);
          }}
          className="space-y-4"
        >
          <Slider
            label={lang === 'hi' ? 'CPCB AQI अलर्ट सीमा' : 'Alert AQI threshold'}
            value={[prefs.aqiThreshold]}
            onValueChange={([v]) => setPrefs((p) => ({ ...p, aqiThreshold: v ?? 200 }))}
            min={50}
            max={450}
            step={25}
            unit="AQI"
          />

          <div className="divide-y divide-border-subtle">
            <Toggle
              label={lang === 'hi' ? 'पूर्वानुमान अलर्ट सक्षम करें' : 'Forecast spike alerts'}
              checked={prefs.forecastAlerts}
              onCheckedChange={(v) => setPrefs((p) => ({ ...p, forecastAlerts: v }))}
              className="py-2"
            />
            <Toggle
              label={lang === 'hi' ? 'सुबह का सारांश' : 'Morning protection digest'}
              checked={prefs.morningDigest}
              onCheckedChange={(v) => setPrefs((p) => ({ ...p, morningDigest: v }))}
              className="py-2"
            />
            <Toggle
              label={lang === 'hi' ? 'शाम का सारांश' : 'Evening outlook summary'}
              checked={prefs.eveningSummary}
              onCheckedChange={(v) => setPrefs((p) => ({ ...p, eveningSummary: v }))}
              className="py-2"
            />
            <Toggle
              label={lang === 'hi' ? 'शांत घंटे (Quiet hours)' : 'Enable quiet hours'}
              checked={prefs.quietHoursEnabled}
              onCheckedChange={(v) => setPrefs((p) => ({ ...p, quietHoursEnabled: v }))}
              className="py-2"
            />
          </div>

          {prefs.quietHoursEnabled && (
            <div className="grid grid-cols-2 gap-3">
              <Input
                label={lang === 'hi' ? 'शांत समय शुरू' : 'Quiet start'}
                type="time"
                value={prefs.quietStart}
                onChange={(e) => setPrefs((p) => ({ ...p, quietStart: e.target.value }))}
              />
              <Input
                label={lang === 'hi' ? 'शांत समय समाप्त' : 'Quiet end'}
                type="time"
                value={prefs.quietEnd}
                onChange={(e) => setPrefs((p) => ({ ...p, quietEnd: e.target.value }))}
              />
            </div>
          )}

          <Select
            label={lang === 'hi' ? 'अलर्ट भाषा' : 'Alert language'}
            value={prefs.language}
            onValueChange={(v) => setPrefs((p) => ({ ...p, language: v as 'en' | 'hi' }))}
            options={[
              { value: 'en', label: 'English' },
              { value: 'hi', label: 'हिन्दी (Hindi)' },
            ]}
          />

          <Toggle
            label={
              lang === 'hi'
                ? 'ब्राउज़र पुश नोटिफ़िकेशन (Firebase FCM)'
                : 'Browser push notifications (Firebase FCM)'
            }
            description={
              lang === 'hi'
                ? 'इन-ऐप अलर्ट हमेशा सक्रिय रहते हैं; पुश के लिए ब्राउज़र अनुमति व VAPID कुंजी आवश्यक है।'
                : 'In-app alerts are always active; push requires browser permission and FCM VAPID config.'
            }
            checked={prefs.channels.includes('web_push')}
            onCheckedChange={(checked) => {
              void onToggleWebPush(checked);
            }}
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={savingPrefs}
            className="w-full"
          >
            {lang === 'hi' ? 'प्राथमिकताएँ सहेजें' : 'Save Preferences'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
