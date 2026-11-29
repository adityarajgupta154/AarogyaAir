import * as React from 'react';
import { RefreshCw, ShieldCheck, Users } from 'lucide-react';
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
import { buildClientFallbackPlan, formatSafeWindow } from '@/features/home/fallbackPlan';
import {
  ForecastSummaryTable,
  HomeCopilotToolsGrid,
  PollutantBreakdownGrid,
} from '@/features/home/HomeDashboardSections';
import { useAirQuality } from '@/hooks/useAirQuality';
import { requestDailyPlan } from '@/lib/apiCore';
import { t } from '@/lib/i18n';
import type { DailyProtectionPlan, HouseholdProfile, PreferredLanguage } from '@/types';

const HOME_COPY = {
  en: {
    pageTitle: 'Daily Air Protection Plan',
    subtitle: 'Live CPCB-mapped air overview and calm action timeline',
    emptyTitle: 'Choose your location to start',
    emptyDesc:
      'Select your city or load the Delhi family demo to see live CPCB AQI status and a personalized daily protection plan.',
    emptyAction: 'Set up location',
    demoBtn: 'Load Delhi family demo',
    errTitle: 'Unable to fetch live air quality',
    errDesc:
      'Check your connection or retry. Your household profile remains saved locally.',
    retryBtn: 'Retry live refresh',
    whyHelps: 'Why this helps: ',
    timelineTitle: 'Today’s Protection Timeline',
    householdTitle: 'Household Protection',
    editHousehold: 'Edit household',
    memberPrefix: 'Member',
  },
  hi: {
    pageTitle: 'दैनिक वायु सुरक्षा योजना',
    subtitle: 'आपके परिवार की वर्तमान वायु स्थिति और सुरक्षित समयरेखा',
    emptyTitle: 'शुरू करने के लिए अपना स्थान चुनें',
    emptyDesc:
      'लाइव AQI स्थिति और अपने परिवार की दैनिक सुरक्षा योजना देखने के लिए शहर चुनें या डेमो लोड करें।',
    emptyAction: 'स्थान चुनें',
    demoBtn: 'दिल्ली परिवार डेमो लोड करें',
    errTitle: 'वायु गुणवत्ता डेटा लोड नहीं हो सका',
    errDesc: 'कृपया इंटरनेट कनेक्शन जांचें या कुछ देर बाद पुनः प्रयास करें।',
    retryBtn: 'पुनः प्रयास करें',
    whyHelps: 'अपेक्षित प्रभाव: ',
    timelineTitle: 'आज की व्यक्तिगत सुरक्षा समयरेखा',
    householdTitle: 'परिवार के सदस्य',
    editHousehold: 'प्रोफ़ाइल संपादित करें',
    memberPrefix: 'सदस्य',
  },
} as const;

function PrimaryRecommendationCard({
  plan,
  planLoading,
  lang,
  onRefresh,
}: {
  plan: DailyProtectionPlan | null;
  planLoading: boolean;
  lang: PreferredLanguage;
  onRefresh: () => void;
}): React.ReactElement {
  const primary = plan?.recommendations[0];
  if (!primary) return <LoadingSkeleton variant="card" label="Preparing guidance" />;
  return (
    <Card surface="mint" className="flex-1 border-sage">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base text-text-heading">
            {t('plan.whatNow', lang)}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={plan.source === 'ai' ? 'safe' : 'info'}>
              {plan.source === 'ai' ? 'AI Personalized' : 'Rule-based safety plan'}
            </Badge>
            <Button variant="ghost" size="sm" isLoading={planLoading} onClick={onRefresh}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('plan.refresh', lang)}</span>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="font-heading text-xl font-bold leading-snug text-text-heading">
          {primary.title}
        </p>
        <p className="text-sm leading-relaxed text-text-primary">{primary.action}</p>
        <div className="rounded-control border border-sage/60 bg-surface-primary/80 px-3.5 py-2.5 text-xs text-text-secondary">
          <span className="font-semibold text-text-heading">
            {HOME_COPY[lang].whyHelps}
          </span>
          {primary.impact}
        </div>
      </CardContent>
    </Card>
  );
}

function useHomePlan(profile: HouseholdProfile | null) {
  const airQuery = useAirQuality(profile?.location.latitude, profile?.location.longitude);
  const [plan, setPlan] = React.useState<DailyProtectionPlan | null>(null);
  const [planLoading, setPlanLoading] = React.useState(false);

  const fetchPlan = React.useCallback(async () => {
    if (!profile || !airQuery.data) return;
    setPlanLoading(true);
    try {
      setPlan(
        await requestDailyPlan({
          profileId: profile.id,
          latitude: profile.location.latitude,
          longitude: profile.location.longitude,
        }),
      );
    } catch {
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
    if (profile && airQuery.data) void fetchPlan();
  }, [profile, airQuery.data, fetchPlan]);

  return { airQuery, plan, planLoading, fetchPlan };
}

function HomeHouseholdSection({
  members,
  title,
  editLabel,
  memberPrefix,
  lang,
}: {
  members: HouseholdProfile['members'];
  title: string;
  editLabel: string;
  memberPrefix: string;
  lang: PreferredLanguage;
}): React.ReactElement {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-bold text-text-heading">
          <Users className="h-5 w-5 text-teal" aria-hidden="true" />
          <span>{title}</span>
        </h2>
        <Link
          to="/app/profile"
          className="text-sm font-semibold text-teal hover:underline"
        >
          {editLabel}
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((member, index) => (
          <HouseholdMemberCard
            key={member.id}
            member={member}
            label={`${memberPrefix} ${index + 1}`}
            lang={lang}
          />
        ))}
      </div>
    </section>
  );
}

function HomeReadyContent({
  air,
  profile,
  plan,
  planLoading,
  lang,
  onRefetchAir,
  onRefreshPlan,
}: {
  air: NonNullable<ReturnType<typeof useAirQuality>['data']>;
  profile: HouseholdProfile;
  plan: DailyProtectionPlan | null;
  planLoading: boolean;
  lang: PreferredLanguage;
  onRefetchAir: () => void;
  onRefreshPlan: () => void;
}): React.ReactElement {
  const c = HOME_COPY[lang];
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

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-text-heading">
          {c.pageTitle}
        </h1>
        <p className="text-xs text-text-muted">{c.subtitle}</p>
      </header>
      {air.isStale && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-amber-fill bg-amber-surface px-4 py-3 text-xs font-medium text-text-primary"
        >
          <span>
            {t('status.offline', lang)} ({lastUpdated} · Open-Meteo)
          </span>
          <Button variant="secondary" size="sm" onClick={onRefetchAir}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        </div>
      )}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <AirSafetyDial
            aqi={air.current.aqi}
            category={air.current.aqiCategory}
            pm25={air.current.pm25}
            pm10={air.current.pm10}
            usAqi={air.current.usAqi}
            europeanAqi={air.current.europeanAqi}
            locationLabel={profile.location.label}
            grapStage={air.current.grapStage}
            nextSafeWindowLabel={nextSafeLabel}
            lastUpdatedLabel={`${lastUpdated} · Open-Meteo`}
            lang={lang}
          />
        </div>
        <div className="flex flex-col gap-4 xl:col-span-5">
          <PrimaryRecommendationCard
            plan={plan}
            planLoading={planLoading}
            lang={lang}
            onRefresh={onRefreshPlan}
          />
        </div>
      </div>
      <PollutantBreakdownGrid air={air} lang={lang} />
      <ForecastSummaryTable air={air} isHindi={lang === 'hi'} />
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-text-heading">{c.timelineTitle}</h2>
          <span className="text-xs text-text-muted">Source: Open-Meteo & CPCB</span>
        </div>
        {plan ? (
          <RiskTimeline
            recommendations={plan.recommendations}
            activeRecommendationId={plan.recommendations[0]?.id}
            lang={lang}
          />
        ) : (
          <LoadingSkeleton variant="timeline" label="Generating daily protection plan" />
        )}
      </section>
      <HomeHouseholdSection
        members={profile.members}
        title={c.householdTitle}
        editLabel={c.editHousehold}
        memberPrefix={c.memberPrefix}
        lang={lang}
      />
      <HomeCopilotToolsGrid lang={lang} />
      <p className="flex items-center gap-1.5 text-xs text-text-muted">
        <ShieldCheck className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
        <span>Data source: Open-Meteo Air Quality API · Last updated: {lastUpdated}</span>
      </p>
    </div>
  );
}

export default function HomePage(): React.ReactElement {
  const navigate = useNavigate();
  const { profile, lang, loadSampleFamily } = useProfile();
  const { airQuery, plan, planLoading, fetchPlan } = useHomePlan(profile);
  const c = HOME_COPY[lang];

  if (!profile) {
    return (
      <div className="space-y-6">
        <h1 className="sr-only">{c.pageTitle}</h1>
        <EmptyState
          title={c.emptyTitle}
          description={c.emptyDesc}
          actionLabel={c.emptyAction}
          onAction={() => navigate('/app/onboarding')}
        />
        <div className="flex justify-center">
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              void loadSampleFamily();
            }}
          >
            {c.demoBtn}
          </Button>
        </div>
      </div>
    );
  }
  if (airQuery.isLoading && !airQuery.data) {
    return (
      <div className="space-y-6">
        <h1 className="sr-only">{c.pageTitle}</h1>
        <LoadingSkeleton variant="dial" label="Loading current air quality" />
        <LoadingSkeleton variant="timeline" label="Loading protection timeline" />
      </div>
    );
  }
  if ((airQuery.isError && !airQuery.data) || !airQuery.data) {
    return (
      <div className="space-y-6">
        <h1 className="sr-only">{c.pageTitle}</h1>
        <ErrorState
          title={c.errTitle}
          message={c.errDesc}
          recoveryLabel={c.retryBtn}
          onRetry={() => {
            void airQuery.refetch();
          }}
        />
      </div>
    );
  }
  return (
    <HomeReadyContent
      air={airQuery.data}
      profile={profile}
      plan={plan}
      planLoading={planLoading}
      lang={lang}
      onRefetchAir={() => {
        void airQuery.refetch();
      }}
      onRefreshPlan={() => {
        void fetchPlan();
      }}
    />
  );
}
