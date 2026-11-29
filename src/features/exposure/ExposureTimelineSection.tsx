import * as React from 'react';
import { Activity, Clock, Info, Pencil, Trash2 } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
} from '@/components/ui';
import type {
  ActivityRecord,
  DailyExposureOverview,
  ExposureTimelineEntry,
  PreferredLanguage,
  WeeklyExposureInsights,
} from '@/types';
import { CATEGORY_OPTIONS } from './exposureConstants';
import type { ExposureTrackerState } from './useExposureTracker';

function TimelineEntryRow({
  entry,
  lang,
  onEdit,
  onDelete,
}: {
  entry: ExposureTimelineEntry;
  lang: PreferredLanguage;
  onEdit: (act: ActivityRecord) => void;
  onDelete: (id: string) => Promise<void>;
}): React.ReactElement {
  const catMeta = CATEGORY_OPTIONS.find((c) => c.value === entry.activity.category);
  const contributionText =
    entry.estimatedContribution !== null
      ? `Estimated contribution: ${entry.estimatedContribution} index pts (weight ${entry.activityWeight}× · protection ${entry.protectionMultiplier}×)`
      : 'Contribution unknown (missing pollution reading — not treated as zero)';

  return (
    <li className="flex flex-col justify-between gap-3 rounded-card border border-border-subtle bg-surface-elevated p-4 sm:flex-row sm:items-center">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tabular-nums text-xs font-bold text-teal">
            {entry.activity.startTime} · {entry.activity.durationMinutes} min
          </span>
          <Badge variant={entry.activity.environment === 'outdoor' ? 'warning' : 'safe'}>
            {catMeta?.[lang] ?? entry.activity.category} ({entry.activity.environment})
          </Badge>
          <Badge variant={entry.dataStatus === 'unknown' ? 'neutral' : 'info'}>
            {entry.dataStatus === 'unknown'
              ? 'AQI Unknown'
              : `CPCB AQI ${entry.activity.aqiAtTime}`}
          </Badge>
        </div>
        <p className="text-xs text-text-secondary">
          {entry.activity.locationArea}
          {entry.activity.notes ? ` — ${entry.activity.notes}` : ''}
        </p>
        <p className="tabular-nums text-xs font-semibold text-text-heading">
          {contributionText}
        </p>
      </div>
      <div className="flex items-center gap-1 self-end sm:self-center">
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Edit ${entry.activity.category}`}
          onClick={() => onEdit(entry.activity)}
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Delete ${entry.activity.category}`}
          onClick={() => {
            void onDelete(entry.activity.id);
          }}
        >
          <Trash2 className="h-4 w-4 text-severe" aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}

function WeeklyTrendCard({
  lang,
  weekly,
  overview,
  maxWeeklyVal,
}: {
  lang: PreferredLanguage;
  weekly: WeeklyExposureInsights;
  overview: DailyExposureOverview | null;
  maxWeeklyVal: number;
}): React.ReactElement {
  return (
    <Card surface="primary">
      <CardHeader>
        <CardTitle className="text-lg">
          {lang === 'hi' ? '7-दिवसीय अनुमानित संपर्क रुझान' : '7-Day Estimated Trend'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          role="img"
          aria-label="7-day estimated exposure bar chart"
          className="grid h-40 grid-cols-7 items-end gap-2 rounded-control border border-border-subtle bg-surface-elevated p-4"
        >
          {weekly.days.map((day) => {
            const val = day.estimatedExposureIndex;
            const heightPct =
              val !== null
                ? Math.max(8, Math.min(100, Math.round((val / maxWeeklyVal) * 100)))
                : 6;
            return (
              <div
                key={day.date}
                className="flex h-full flex-col items-center justify-end gap-1.5"
              >
                <span className="tabular-nums text-[10px] font-semibold text-text-secondary">
                  {val ?? '—'}
                </span>
                <div
                  className={`w-full max-w-[32px] rounded-t-md ${val !== null ? 'bg-teal' : 'bg-border-default'}`}
                  style={{ height: `${heightPct}%` }}
                />
                <span className="tabular-nums text-[10px] text-text-muted">
                  {day.date.slice(5)}
                </span>
              </div>
            );
          })}
        </div>

        <div className="sr-only">
          <table>
            <caption>7-day estimated exposure summary</caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Estimated exposure index</th>
              </tr>
            </thead>
            <tbody>
              {weekly.days.map((day) => (
                <tr key={`row-${day.date}`}>
                  <td>{day.date}</td>
                  <td>{day.estimatedExposureIndex ?? 'Unknown'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {overview && overview.suggestions.length > 0 && (
          <div className="space-y-1.5 rounded-control border border-sage/60 bg-surface-mint p-4 text-xs">
            <p className="font-bold text-text-heading">
              {lang === 'hi' ? 'व्यावहारिक सुधार सुझाव' : 'Routine Suggestions'}
            </p>
            <ul className="list-disc space-y-1 pl-4 text-text-primary">
              {overview.suggestions.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        )}

        {overview && (
          <Accordion type="single" collapsible>
            <AccordionItem value="methodology">
              <AccordionTrigger className="text-xs font-semibold text-teal">
                <span className="inline-flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'hi'
                      ? 'गणना आधार, मान्यताएँ और सीमाएँ देखें'
                      : 'View calculation assumptions & limitations'}
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="space-y-2 text-xs text-text-secondary">
                {overview.assumptions.map((a) => (
                  <p key={a}>• {a}</p>
                ))}
                {overview.limitations.map((l) => (
                  <p key={l} className="text-amber">
                    • {l}
                  </p>
                ))}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
}

interface Props {
  lang: PreferredLanguage;
  tracker: ExposureTrackerState;
}

/** Displays daily timeline items, weekly 7-day trend chart + data table, and calculation notes. */
export function ExposureTimelineSection({ lang, tracker }: Props): React.ReactElement {
  const { overview, weekly, loadingSummary, maxWeeklyVal } = tracker;

  return (
    <div className="space-y-6">
      <Card surface="primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-4 w-4 text-teal" aria-hidden="true" />
            <span>{lang === 'hi' ? 'दैनिक संपर्क समयरेखा' : 'Daily Exposure Timeline'}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingSummary && !overview ? (
            <p className="text-sm text-text-muted">Loading timeline…</p>
          ) : !overview || overview.timeline.length === 0 ? (
            <EmptyState
              icon={<Activity className="h-6 w-6" />}
              title={
                lang === 'hi'
                  ? 'इस दिन कोई गतिविधि लॉग नहीं है'
                  : 'No activities logged for this date'
              }
              description={
                lang === 'hi'
                  ? 'अपनी अनुमानित संपर्क समयरेखा देखने के लिए बाईं ओर से गतिविधि जोड़ें।'
                  : 'Add a commute, walk, exercise, or indoor stay on the left to build your exposure timeline.'
              }
            />
          ) : (
            <ol className="space-y-3">
              {overview.timeline.map((entry) => (
                <TimelineEntryRow
                  key={entry.activity.id}
                  entry={entry}
                  lang={lang}
                  onEdit={tracker.startEdit}
                  onDelete={tracker.handleDelete}
                />
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
      {weekly && (
        <WeeklyTrendCard
          lang={lang}
          weekly={weekly}
          overview={overview}
          maxWeeklyVal={maxWeeklyVal}
        />
      )}
    </div>
  );
}
