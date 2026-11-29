import * as React from 'react';
import { IndoorSourceChecklist } from '@/components/indoor/IndoorSourceChecklist';
import { PurifierSizer } from '@/components/indoor/PurifierSizer';
import { VentilationAdvisor } from '@/components/indoor/VentilationAdvisor';
import { useProfile } from '@/context/ProfileContext';
import { useAirQuality } from '@/hooks/useAirQuality';
import { findVentilationWindow } from '@/lib/purifierMath';

export default function IndoorCoachPage(): React.ReactElement {
  const { profile, lang } = useProfile();
  const airQuery = useAirQuality(
    profile?.location.latitude,
    profile?.location.longitude,
  );

  const currentAqi = airQuery.data?.current.aqi ?? 285;
  const aqiCategory = airQuery.data?.current.aqiCategory ?? 'poor';
  const forecast = airQuery.data?.forecast ?? [];
  const ventilationWindow = findVentilationWindow(forecast);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold text-text-primary">
          {lang === 'hi' ? 'इनडोर वायु गुणवत्ता कोच' : 'Indoor Air Quality Coach'}
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          {lang === 'hi'
            ? 'EPA दो-तिहाई CADR नियम से कमरे के प्यूरीफ़ायर का आकलन करें और सुरक्षित वेंटिलेशन समय जानें।'
            : 'Size your clean-air room using the US EPA two-thirds CADR rule, check ventilation windows, and reduce indoor particle sources.'}
        </p>
      </header>

      <PurifierSizer forecast={forecast} lang={lang} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <VentilationAdvisor
          currentAqi={currentAqi}
          aqiCategory={aqiCategory}
          ventilationWindow={ventilationWindow}
          lang={lang}
        />
        <IndoorSourceChecklist lang={lang} />
      </div>
    </div>
  );
}
