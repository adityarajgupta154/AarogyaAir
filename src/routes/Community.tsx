import * as React from 'react';
import { PhoneCall } from 'lucide-react';
import { CommunityAdvisoryBuilder } from '@/components/community/CommunityAdvisoryBuilder';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { useAirQuality } from '@/hooks/useAirQuality';
import { requestCommunityAdvisory } from '@/lib/api';
import { findVentilationWindow } from '@/lib/purifierMath';

export default function CommunityPage(): React.ReactElement {
  const { profile, lang } = useProfile();
  const airQuery = useAirQuality(
    profile?.location.latitude,
    profile?.location.longitude,
  );

  const latitude = profile?.location.latitude ?? 28.57;
  const longitude = profile?.location.longitude ?? 77.35;
  const currentAqi = airQuery.data?.current.aqi ?? 285;
  const aqiCategory = airQuery.data?.current.aqiCategory ?? 'poor';
  const grapStage = airQuery.data?.current.grapStage;
  const nextSafeWindow = findVentilationWindow(airQuery.data?.forecast ?? []);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold text-text-primary">
          {lang === 'hi' ? 'समुदाय सलाह निर्माता' : 'Community Advisory Generator'}
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          {lang === 'hi'
            ? 'आरडब्ल्यूए, विद्यालयों और कार्यस्थलों के लिए WhatsApp/SMS-तैयार गोपनीयता-सुरक्षित सूचना बनाएँ।'
            : 'Create clear, privacy-safe WhatsApp and SMS notices for housing societies, schools, and local teams.'}
        </p>
      </header>

      <CommunityAdvisoryBuilder
        defaultLocationLabel={profile?.location.label ?? 'Sector 50, Noida'}
        currentAqi={currentAqi}
        aqiCategory={aqiCategory}
        grapStage={grapStage}
        nextSafeWindow={nextSafeWindow}
        onGenerateAi={(params) =>
          requestCommunityAdvisory({
            ...params,
            latitude,
            longitude,
            lang,
          })
        }
        lang={lang}
      />

      <Card surface="secondary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <PhoneCall className="h-4 w-4 text-teal" aria-hidden="true" />
            <span>
              {lang === 'hi'
                ? 'स्थानीय प्रदूषण समस्या की सुरक्षित रिपोर्टिंग'
                : 'Report a local pollution issue safely'}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm leading-relaxed text-text-secondary">
          <p>
            {lang === 'hi'
              ? 'खुले में कचरा जलाने या निर्माण धूल पर स्वयं टकराव से बचें। केवल आधिकारिक माध्यमों से फोटो व स्थान साझा करें:'
              : 'Never confront individuals directly. Use official municipal or pollution-board channels to report open waste burning or uncovered construction dust:'}
          </p>
          <ul className="list-disc space-y-1 pl-5 text-xs text-text-muted">
            <li>CPCB SAMEER App / Central Control Room (India-wide)</li>
            <li>Green Delhi App / Municipal Helpline 311 (Delhi-NCR)</li>
            <li>State Pollution Control Board citizen grievance portals</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
