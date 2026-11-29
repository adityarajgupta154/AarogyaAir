import * as React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Badge, Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { ExposureActivityForm } from '@/features/exposure/ExposureActivityForm';
import { ExposureTimelineSection } from '@/features/exposure/ExposureTimelineSection';
import { useExposureTracker } from '@/features/exposure/useExposureTracker';
import type {
  DailyExposureOverview,
  PreferredLanguage,
  WeeklyExposureInsights,
} from '@/types';

const OVERVIEW_COPY: Record<
  PreferredLanguage,
  {
    title: string;
    subtitle: string;
    date: string;
    disclaimer: string;
    indexLabel: string;
    inOutLabel: string;
    outdoorActivity: string;
    completenessLabel: string;
    weeklyPeakLabel: string;
  }
> = {
  en: {
    title: 'Personal Exposure Intelligence',
    subtitle:
      'Log daily outdoor and indoor routines to see how timing, duration, and precautions influence your relative exposure index.',
    date: 'Date',
    disclaimer:
      'Estimate Notice: This index is a relative environmental routine indicator based on regional air quality and activity duration — NOT actual inhaled dose or a clinical medical measurement.',
    indexLabel: 'Est. Daily Exposure Index',
    inOutLabel: 'Outdoor vs Indoor Time',
    outdoorActivity: 'Outdoor activity:',
    completenessLabel: 'Completeness & Confidence',
    weeklyPeakLabel: 'Weekly Peak Period',
  },
  hi: {
    title: 'व्यक्तिगत संपर्क विश्लेषण (My Exposure)',
    subtitle:
      'दैनिक इनडोर और आउटडोर गतिविधियों को लॉग करें ताकि आप देख सकें कि समय और सुरक्षा कदम आपके अनुमानित संपर्क को कैसे प्रभावित करते हैं।',
    date: 'दिनांक',
    disclaimer:
      'स्पष्टीकरण: यह सापेक्ष पर्यावरणीय संपर्क सूचकांक केवल समय और क्षेत्रीय वायु गुणवत्ता पर आधारित अनुमान है — यह वास्तविक साँस ली गई खुराक या चिकित्सा माप नहीं है।',
    indexLabel: 'अनुमानित दैनिक संपर्क सूचकांक',
    inOutLabel: 'बाहरी बनाम आंतरिक समय',
    outdoorActivity: 'बाहरी व्यायाम/पैदल:',
    completenessLabel: 'डेटा पूर्णता और विश्वास',
    weeklyPeakLabel: 'साप्ताहिक चरम अवधि',
  },
};

function formatDeltaLabel(delta: number | null | undefined): string | null {
  if (delta === null || delta === undefined) return null;
  return `${delta > 0 ? `+${delta}` : delta}% vs prior days`;
}

function getOverviewCardsData(
  overview: DailyExposureOverview | null,
  weekly: WeeklyExposureInsights | null,
) {
  const peakLabel = weekly ? weekly.peakPeriodLabel : 'No data logged';
  const deltaText = formatDeltaLabel(weekly?.changeVsPriorPercent);
  if (!overview) {
    return {
      exposureValue: 'Unknown' as string | number,
      bandLabel: 'NO DATA',
      bandVariant: 'safe' as const,
      outdoorMin: 0,
      indoorMin: 0,
      outdoorActMin: 0,
      completeness: 0,
      confidence: 'low',
      peakLabel,
      deltaText,
    };
  }
  const bandVariant: 'severe' | 'warning' | 'safe' =
    overview.exposureBand === 'high'
      ? 'severe'
      : overview.exposureBand === 'elevated'
        ? 'warning'
        : 'safe';
  return {
    exposureValue: overview.estimatedExposureIndex ?? 'Unknown',
    bandLabel: overview.exposureBand.toUpperCase(),
    bandVariant,
    outdoorMin: overview.outdoorMinutes,
    indoorMin: overview.indoorMinutes,
    outdoorActMin: overview.outdoorActivityMinutes,
    completeness: overview.dataCompletenessPercent,
    confidence: overview.confidence,
    peakLabel,
    deltaText,
  };
}

function OverviewMetricsGrid({
  lang,
  overview,
  weekly,
}: {
  lang: PreferredLanguage;
  overview: DailyExposureOverview | null;
  weekly: WeeklyExposureInsights | null;
}): React.ReactElement {
  const c = OVERVIEW_COPY[lang];
  const d = getOverviewCardsData(overview, weekly);

  return (
    <section
      aria-label="Daily exposure overview"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <Card surface="mint" className="border-sage">
        <CardHeader className="pb-1">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            {c.indexLabel}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p className="font-heading tabular-nums text-3xl font-extrabold text-text-heading">
            {d.exposureValue}
          </p>
          <Badge variant={d.bandVariant}>{d.bandLabel}</Badge>
        </CardContent>
      </Card>
      <Card surface="primary">
        <CardHeader className="pb-1">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            {c.inOutLabel}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-heading tabular-nums text-2xl font-bold text-text-heading">
            {d.outdoorMin}m{' '}
            <span className="text-sm font-medium text-text-muted">out</span> /{' '}
            {d.indoorMin}m <span className="text-sm font-medium text-text-muted">in</span>
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {c.outdoorActivity} {d.outdoorActMin} min
          </p>
        </CardContent>
      </Card>
      <Card surface="sky">
        <CardHeader className="pb-1">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            {c.completenessLabel}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-heading tabular-nums text-2xl font-bold text-text-heading">
            {d.completeness}%
          </p>
          <p className="mt-1 text-xs font-semibold text-info">
            Confidence: {d.confidence}
          </p>
        </CardContent>
      </Card>
      <Card surface="primary">
        <CardHeader className="pb-1">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            {c.weeklyPeakLabel}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm font-bold text-text-heading">{d.peakLabel}</p>
          {d.deltaText && (
            <p className="mt-1 tabular-nums text-xs text-text-secondary">{d.deltaText}</p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

export default function ExposurePage(): React.ReactElement {
  const { lang } = useProfile();
  const tracker = useExposureTracker();
  const c = OVERVIEW_COPY[lang];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-heading text-2xl font-extrabold text-text-heading sm:text-3xl">
            {c.title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
            {c.subtitle}
          </p>
        </div>
        <div className="w-44">
          <Input
            label={c.date}
            type="date"
            value={tracker.selectedDate}
            onChange={(e) => tracker.setSelectedDate(e.target.value)}
          />
        </div>
      </header>

      <div className="flex items-start gap-2.5 rounded-card border border-amber-fill/70 bg-amber-surface px-4 py-3 text-xs text-text-primary">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
        <span>{c.disclaimer}</span>
      </div>

      <OverviewMetricsGrid
        lang={lang}
        overview={tracker.overview}
        weekly={tracker.weekly}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5">
          <ExposureActivityForm lang={lang} tracker={tracker} />
        </section>
        <section className="lg:col-span-7">
          <ExposureTimelineSection lang={lang} tracker={tracker} />
        </section>
      </div>
    </div>
  );
}
