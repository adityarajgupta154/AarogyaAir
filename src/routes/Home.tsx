import * as React from 'react';
import {
  ArrowRight,
  Bike,
  Megaphone,
  RefreshCw,
  ShieldCheck,
  Users,
  Wind,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AirSafetyDial } from '@/components/air-status/AirSafetyDial';
import { HouseholdMemberCard } from '@/components/household/HouseholdMemberCard';
import { RiskTimeline } from '@/components/plan/RiskTimeline';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { useAirQuality } from '@/hooks/useAirQuality';
import { requestDailyPlan } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { DailyProtectionPlan, HouseholdProfile, Recommendation } from '@/types';

function formatSafeWindow(
  startIso?: string,
  endIso?: string,
  expectedAqi?: number,
): string | undefined {
  if (!startIso || !endIso) return undefined;
  const fmt = (iso: string) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? iso
      : d.toLocaleTimeString('en-IN', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
  };
  return `${fmt(startIso)} – ${fmt(endIso)}${expectedAqi ? ` (est. AQI ${expectedAqi})` : ''}`;
}

function buildClientFallbackPlan(
  profile: HouseholdProfile,
  aqi: number,
  aqiCategory: DailyProtectionPlan['aqiCategory'],
  pm25: number,
): DailyProtectionPlan {
  const isHindi = profile.preferredLanguage === 'hi';
  const highRisk = aqi >= 201;
  const recs: Recommendation[] = [
    {
      id: 'offline-rec-1',
      actionId: highRisk ? 'delay_outdoor_activity' : 'choose_walking_or_cycling',
      timeWindow: 'Now',
      title: highRisk
        ? isHindi
          ? 'बाहरी व्यायाम और भारी गतिविधि सीमित रखें'
          : 'Limit strenuous outdoor activity right now'
        : isHindi
          ? 'बाहरी गतिविधि और सक्रिय यात्रा उपयुक्त है'
          : 'Normal outdoor activity is suitable',
      action: highRisk
        ? isHindi
          ? 'बच्चों, वरिष्ठ नागरिकों और संवेदनशील सदस्यों को धुंध कम होने तक अंदर रखें।'
          : 'Keep children, older adults, and sensitive members indoors during peak haze; use covered transport if travel is essential.'
        : isHindi
          ? 'कम दूरी के लिए पैदल या साइकिल चुन सकते हैं।'
          : 'Short errands by foot or bicycle are suitable while particulate levels remain moderate or lower.',
      reason: isHindi
        ? `वर्तमान CPCB AQI ${aqi} और PM2.5 ${pm25} µg/m³ है।`
        : `Current CPCB AQI is ${aqi} with PM2.5 at ${pm25} µg/m³.`,
      impact: isHindi
        ? 'सीधे बारीक कणों के संपर्क को कम करने में मदद करता है।'
        : 'Helps lower direct fine-particle exposure for vulnerable household members.',
      confidence: 'high',
      category: 'outdoor_activity',
      evidenceLinks: ['https://cpcb.nic.in/AQI_Bulletin.html'],
      dataTrigger: `CPCB AQI ${aqi} · PM2.5 ${pm25} µg/m³`,
      limitations: 'Offline deterministic guidance — general information, not medical advice.',
    },
    {
      id: 'offline-rec-2',
      actionId: profile.availableResources.hepaPurifier
        ? 'run_purifier'
        : 'use_clean_air_room',
      timeWindow: 'Indoors today',
      title: profile.availableResources.hepaPurifier
        ? isHindi
          ? 'क्लीन-एयर कमरे में HEPA प्यूरीफ़ायर चलाएँ'
          : 'Run HEPA purifier in a sealed clean-air room'
        : isHindi
          ? 'कम खिड़कियों वाला क्लीन-एयर कमरा तैयार करें'
          : 'Maintain a low-infiltration clean-air room',
      action: isHindi
        ? 'बाहरी धुंध अधिक होने पर खिड़कियाँ बंद रखें और अगरबत्ती/धूम्रपान से बचें।'
        : 'Keep exterior doors and windows closed during high PM2.5 and avoid indoor smoke sources such as incense or candles.',
      reason: isHindi
        ? 'घर के अंदर का हवा प्रबंधन धुंध के समय जोखिम घटाता है।'
        : 'Reducing indoor particle sources and infiltration helps lower overall daily exposure.',
      impact: isHindi
        ? 'इनडोर हवा की गुणवत्ता बेहतर बनाए रखने में मदद।'
        : 'Helps keep indoor air cleaner throughout high-smog hours.',
      confidence: 'high',
      category: 'indoor_air',
      evidenceLinks: ['https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home'],
      dataTrigger: `CPCB AQI ${aqi}`,
    },
  ];

  return {
    id: `plan_offline_${Date.now().toString(36)}`,
    generatedAt: new Date().toISOString(),
    locationLabel: profile.location.label,
    aqiCategory,
    currentAqi: aqi,
    recommendations: recs,
    medicalDisclaimer: t('plan.disclaimer', profile.preferredLanguage),
    source: 'deterministic',
  };
}

export default function HomePage(): React.ReactElement {
  const navigate = useNavigate();
  const { profile, lang, loadSampleFamily } = useProfile();
  const airQuery = useAirQuality(
    profile?.location.latitude,
    profile?.location.longitude,
  );

  const [plan, setPlan] = React.useState<DailyProtectionPlan | null>(null);
  const [planLoading, setPlanLoading] = React.useState(false);

  const fetchPlan = React.useCallback(async () => {
    if (!profile || !airQuery.data) return;
    setPlanLoading(true);
    try {
      const serverPlan = await requestDailyPlan({
        profileId: profile.id,
        latitude: profile.location.latitude,
        longitude: profile.location.longitude,
      });
      setPlan(serverPlan);
    } catch {
      // Deterministic resilient fallback when server or network is offline
      setPlan(
        buildClientFallbackPlan(
          profile,
          airQuery.data.current.aqi,
          airQuery.data.current.aqiCategory,
          airQuery.data.current.pm25,
        ),
      );
    } finally {
      setPlanLoading(false);
    }
  }, [profile, airQuery.data]);

  React.useEffect(() => {
    if (profile && airQuery.data) {
      void fetchPlan();
    }
  }, [profile, airQuery.data, fetchPlan]);

  if (!profile) {
    return (
      <div className="space-y-6">
        <EmptyState
          title={
            lang === 'hi'
              ? 'शुरू करने के लिए अपना स्थान चुनें'
              : 'Choose your location to start'
          }
          description={
            lang === 'hi'
              ? 'लाइव AQI स्थिति और अपने परिवार की दैनिक सुरक्षा योजना देखने के लिए शहर चुनें या डेमो लोड करें।'
              : 'Select your city or load the Delhi family demo to see live CPCB AQI status and a personalized daily protection plan.'
          }
          actionLabel={lang === 'hi' ? 'स्थान चुनें' : 'Set up location'}
          onAction={() => navigate('/onboarding')}
        />

        <div className="flex justify-center">
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              void loadSampleFamily();
            }}
          >
            {lang === 'hi' ? 'दिल्ली परिवार डेमो लोड करें' : 'Load Delhi family demo'}
          </Button>
        </div>
      </div>
    );
  }

  if (airQuery.isLoading && !airQuery.data) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton variant="dial" label="Loading current air quality" />
        <LoadingSkeleton variant="timeline" label="Loading protection timeline" />
      </div>
    );
  }

  if (airQuery.isError && !airQuery.data) {
    return (
      <ErrorState
        title={
          lang === 'hi'
            ? 'वायु गुणवत्ता डेटा लोड नहीं हो सका'
            : 'Unable to fetch live air quality'
        }
        message={
          lang === 'hi'
            ? 'कृपया इंटरनेट कनेक्शन जांचें या कुछ देर बाद पुनः प्रयास करें।'
            : 'Check your connection or retry. Your household profile remains saved locally.'
        }
        recoveryLabel={lang === 'hi' ? 'पुनः प्रयास करें' : 'Retry live refresh'}
        onRetry={() => {
          void airQuery.refetch();
        }}
      />
    );
  }

  const air = airQuery.data;
  if (!air) return <></>;

  const nextCleanHour = air.forecast.find((h) => h.aqi <= 100);
  const nextSafeLabel = formatSafeWindow(
    nextCleanHour?.time,
    nextCleanHour?.time,
    nextCleanHour?.aqi,
  );
  const lastUpdated = new Date(air.cachedAt).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const primaryAction = plan?.recommendations[0];

  return (
    <div className="space-y-6">
      {air.isStale && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-amber/40 bg-amber-surface px-4 py-3 text-xs text-text-primary"
        >
          <span>
            {t('status.offline', lang)} ({lastUpdated} · Open-Meteo)
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void airQuery.refetch();
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'hi' ? 'रीफ्रेश' : 'Retry'}</span>
          </Button>
        </div>
      )}

      <AirSafetyDial
        aqi={air.current.aqi}
        category={air.current.aqiCategory}
        pm25={air.current.pm25}
        pm10={air.current.pm10}
        locationLabel={profile.location.label}
        grapStage={air.current.grapStage}
        nextSafeWindowLabel={nextSafeLabel}
        lastUpdatedLabel={`${lastUpdated} · Open-Meteo`}
        lang={lang}
      />

      {/* Primary spotlight: What should I do now? */}
      {primaryAction && (
        <Card surface="elevated" className="border-teal/45">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base text-teal">
                {t('plan.whatNow', lang)}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={plan.source === 'ai' ? 'safe' : 'info'}>
                  {plan.source === 'ai' ? 'AI Personalized' : 'Rule-based safety plan'}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  isLoading={planLoading}
                  onClick={() => {
                    void fetchPlan();
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('plan.refresh', lang)}</span>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-lg font-bold text-text-primary">
              {primaryAction.title}
            </p>
            <p className="text-sm leading-relaxed text-text-secondary">
              {primaryAction.action}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Personalized Daily Timeline */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-text-primary">
            {lang === 'hi' ? 'आज की व्यक्तिगत सुरक्षा समयरेखा' : 'Today’s Protection Timeline'}
          </h2>
          <span className="text-xs text-text-muted">
            {air.current.source === 'open-meteo' ? 'Source: Open-Meteo & CPCB' : ''}
          </span>
        </div>

        {planLoading && !plan ? (
          <LoadingSkeleton variant="timeline" label="Generating daily protection plan" />
        ) : plan ? (
          <RiskTimeline
            recommendations={plan.recommendations}
            activeRecommendationId={plan.recommendations[0]?.id}
            lang={lang}
          />
        ) : null}
      </section>

      {/* Household protection summary */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-text-primary">
            <Users className="h-5 w-5 text-teal" aria-hidden="true" />
            <span>
              {lang === 'hi' ? 'परिवार के सदस्य' : 'Household Protection'}
            </span>
          </h2>
          <Link
            to="/profile"
            className="text-sm font-semibold text-teal hover:underline"
          >
            {lang === 'hi' ? 'प्रोफ़ाइल संपादित करें' : 'Edit household'}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {profile.members.map((member, index) => (
            <HouseholdMemberCard
              key={member.id}
              member={member}
              label={`${lang === 'hi' ? 'सदस्य' : 'Member'} ${index + 1}`}
              lang={lang}
            />
          ))}
        </div>
      </section>

      {/* Entry points to specialized tools */}
      <section aria-label="Copilot tools" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          to="/indoor"
          className="group flex flex-col justify-between rounded-card border border-border-subtle bg-surface-secondary p-4 transition-colors duration-fast ease-calm hover:border-teal"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-teal">
              <Wind className="h-5 w-5" aria-hidden="true" />
              <h3 className="text-base font-bold text-text-primary">
                {t('nav.indoor', lang)}
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-text-secondary">
              {lang === 'hi'
                ? 'EPA CADR कैलकुलेटर, क्लीन-रूम सेटअप और वेंटिलेशन समय।'
                : 'EPA two-thirds CADR sizer, clean-air room setup & window timing.'}
            </p>
          </div>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal">
            <span>{lang === 'hi' ? 'खोलें' : 'Open coach'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>

        <Link
          to="/emissions"
          className="group flex flex-col justify-between rounded-card border border-border-subtle bg-surface-secondary p-4 transition-colors duration-fast ease-calm hover:border-teal"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-teal">
              <Bike className="h-5 w-5" aria-hidden="true" />
              <h3 className="text-base font-bold text-text-primary">
                {t('nav.emissions', lang)}
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-text-secondary">
              {lang === 'hi'
                ? 'AQI-सुरक्षित कम-उत्सर्जन यात्रा और CO2e बचत अनुमान।'
                : 'AQI-safe low-emission travel shifts with transparent CO2e estimates.'}
            </p>
          </div>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal">
            <span>{lang === 'hi' ? 'खोलें' : 'Compare modes'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>

        <Link
          to="/community"
          className="group flex flex-col justify-between rounded-card border border-border-subtle bg-surface-secondary p-4 transition-colors duration-fast ease-calm hover:border-teal"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-teal">
              <Megaphone className="h-5 w-5" aria-hidden="true" />
              <h3 className="text-base font-bold text-text-primary">
                {t('nav.community', lang)}
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-text-secondary">
              {lang === 'hi'
                ? 'WhatsApp व SMS के लिए गोपनीयता-सुरक्षित सोसायटी सलाह।'
                : 'Privacy-safe WhatsApp & SMS advisories for societies and schools.'}
            </p>
          </div>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal">
            <span>{lang === 'hi' ? 'खोलें' : 'Create notice'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>
      </section>

      <p className="flex items-center gap-1.5 text-xs text-text-muted">
        <ShieldCheck className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
        <span>
          {lang === 'hi'
            ? `स्रोत: Open-Meteo वायु गुणवत्ता API · अंतिम अद्यतन: ${lastUpdated}`
            : `Data source: Open-Meteo Air Quality API · Last updated: ${lastUpdated}`}
        </span>
      </p>
    </div>
  );
}
