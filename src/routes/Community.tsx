import * as React from 'react';
import { PhoneCall } from 'lucide-react';
import { CommunityAdvisoryBuilder } from '@/components/community/CommunityAdvisoryBuilder';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { useAirQuality } from '@/hooks/useAirQuality';
import { requestCommunityAdvisory } from '@/lib/apiCore';
import { findVentilationWindow } from '@/lib/purifierMath';

function ReportingChannelsCard({ isHindi }: { isHindi: boolean }): React.ReactElement {
  return (
    <Card surface="secondary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <PhoneCall className="h-4 w-4 text-teal" aria-hidden="true" />
          <span>
            {isHindi
              ? 'स्थानीय प्रदूषण समस्या की सुरक्षित रिपोर्टिंग'
              : 'Report a local pollution issue safely'}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm leading-relaxed text-text-secondary">
        <p>
          {isHindi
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
  );
}

const COMMUNITY_COPY = {
  en: {
    title: 'Community Advisory Generator',
    subtitle:
      'Create clear, privacy-safe WhatsApp and SMS notices for housing societies, schools, and local teams.',
  },
  hi: {
    title: 'समुदाय सलाह निर्माता',
    subtitle:
      'आरडब्ल्यूए, विद्यालयों और कार्यस्थलों के लिए WhatsApp/SMS-तैयार गोपनीयता-सुरक्षित सूचना बनाएँ।',
  },
} as const;

export default function CommunityPage(): React.ReactElement {
  const { profile, lang } = useProfile();
  const c = COMMUNITY_COPY[lang];
  const airQuery = useAirQuality(profile?.location.latitude, profile?.location.longitude);
  const current = airQuery.data?.current;

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold text-text-primary">{c.title}</h1>
        <p className="text-sm leading-relaxed text-text-secondary">{c.subtitle}</p>
      </header>
      <CommunityAdvisoryBuilder
        defaultLocationLabel={profile?.location.label ?? 'Sector 50, Noida'}
        currentAqi={current?.aqi ?? 285}
        aqiCategory={current?.aqiCategory ?? 'poor'}
        grapStage={current?.grapStage}
        nextSafeWindow={findVentilationWindow(airQuery.data?.forecast ?? [])}
        onGenerateAi={(params) =>
          requestCommunityAdvisory({
            ...params,
            latitude: profile?.location.latitude ?? 28.57,
            longitude: profile?.location.longitude ?? 77.35,
            lang,
          })
        }
        lang={lang}
      />
      <ReportingChannelsCard isHindi={lang === 'hi'} />
    </div>
  );
}
