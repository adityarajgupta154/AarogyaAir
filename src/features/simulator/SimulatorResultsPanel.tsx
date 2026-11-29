import * as React from 'react';
import { AlertTriangle, Info, Trash2 } from 'lucide-react';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import type {
  PreferredLanguage,
  SavedScenario,
  ScenarioMetricPair,
  ScenarioSimulationInput,
  ScenarioSimulationResult,
} from '@/types';

function MetricComparisonRow({
  metric,
}: {
  metric: ScenarioMetricPair;
}): React.ReactElement {
  const maxVal = Math.max(metric.baseline ?? 0, metric.alternative ?? 0, 0.01);
  const basePct =
    metric.baseline !== null ? Math.round((metric.baseline / maxVal) * 100) : 0;
  const altPct =
    metric.alternative !== null ? Math.round((metric.alternative / maxVal) * 100) : 0;

  return (
    <div className="space-y-2 rounded-card border border-border-subtle bg-surface-elevated p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-text-heading">{metric.label}</span>
        <div className="flex items-center gap-2">
          <Badge variant={metric.classification === 'calculated' ? 'safe' : 'info'}>
            {metric.classification === 'calculated' ? 'Calculated' : 'Estimated'}
          </Badge>
          {metric.deltaPercent !== null && (
            <Badge variant={metric.deltaPercent <= 0 ? 'safe' : 'warning'}>
              {metric.deltaPercent > 0 ? '+' : ''}
              {metric.deltaPercent}%
            </Badge>
          )}
        </div>
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between text-text-secondary">
          <span>Baseline</span>
          <span className="tabular-nums font-semibold">
            {metric.baseline ?? 'N/A'} {metric.unit}
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full border border-border-subtle bg-surface-primary">
          <div
            className="h-full rounded-full bg-coral"
            style={{ width: `${basePct}%` }}
          />
        </div>
        <div className="flex justify-between text-text-heading">
          <span>Alternative</span>
          <span className="tabular-nums font-bold text-teal">
            {metric.alternative ?? 'N/A'} {metric.unit}
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full border border-border-subtle bg-surface-primary">
          <div className="h-full rounded-full bg-teal" style={{ width: `${altPct}%` }} />
        </div>
      </div>
    </div>
  );
}

function AccessibleMetricsTable({
  allMetrics,
}: {
  allMetrics: ScenarioMetricPair[];
}): React.ReactElement {
  return (
    <div className="sr-only">
      <table>
        <caption>Baseline versus alternative scenario metrics</caption>
        <thead>
          <tr>
            <th scope="col">Metric</th>
            <th scope="col">Classification</th>
            <th scope="col">Baseline</th>
            <th scope="col">Alternative</th>
            <th scope="col">Delta</th>
          </tr>
        </thead>
        <tbody>
          {allMetrics.map((metric) => (
            <tr key={`tbl-${metric.label}`}>
              <td>{metric.label}</td>
              <td>{metric.classification}</td>
              <td>
                {metric.baseline ?? 'N/A'} {metric.unit}
              </td>
              <td>
                {metric.alternative ?? 'N/A'} {metric.unit}
              </td>
              <td>{metric.deltaPercent !== null ? `${metric.deltaPercent}%` : 'N/A'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface Props {
  lang: PreferredLanguage;
  running: boolean;
  result: ScenarioSimulationResult | null;
  allMetrics: ScenarioMetricPair[];
  savedList: SavedScenario[];
  onLoadScenario: (input: ScenarioSimulationInput) => void;
  onDeleteScenario: (id: string) => Promise<void>;
}

/** Baseline vs alternative comparison bars, accessible table summary, and saved scenarios. */
export function SimulatorResultsPanel({
  lang,
  running,
  result,
  allMetrics,
  savedList,
  onLoadScenario,
  onDeleteScenario,
}: Props): React.ReactElement {
  return (
    <div className="space-y-6">
      {result?.safetyNotice && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-card border border-amber-fill bg-amber-surface px-4 py-3 text-sm font-medium text-text-primary"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber"
            aria-hidden="true"
          />
          <span>{result.safetyNotice}</span>
        </div>
      )}

      <Card surface="primary">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">
              {lang === 'hi'
                ? 'वर्तमान बनाम वैकल्पिक तुलना'
                : 'Baseline vs. Alternative Comparison'}
            </CardTitle>
            <Badge variant="info">{running ? 'Updating…' : 'Deterministic Engine'}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {allMetrics.map((metric) => (
            <MetricComparisonRow key={metric.label} metric={metric} />
          ))}
          {allMetrics.length > 0 && <AccessibleMetricsTable allMetrics={allMetrics} />}
          {result && (
            <div className="space-y-3 rounded-control border border-border-subtle bg-surface-sky p-4 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-text-heading">
                <Info className="h-4 w-4 text-info" aria-hidden="true" />
                <span>
                  {lang === 'hi'
                    ? 'मान्यताएँ और अज्ञात डेटा'
                    : 'Assumptions & Unavailable Measurements'}
                </span>
              </p>
              {result.assumptions.map((a) => (
                <p key={a} className="text-text-secondary">
                  • {a}
                </p>
              ))}
              {result.unavailableMeasurements.map((u) => (
                <p key={u} className="font-medium text-amber">
                  • {u}
                </p>
              ))}
              <p className="pt-1 text-text-muted">{result.disclaimer}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {savedList.length > 0 && (
        <Card surface="primary">
          <CardHeader>
            <CardTitle className="text-base">
              {lang === 'hi' ? 'सहेजे गए परिदृश्य' : 'Saved Scenarios'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {savedList.map((scn) => (
                <li
                  key={scn.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border-subtle bg-surface-elevated px-3.5 py-2.5 text-sm"
                >
                  <button
                    type="button"
                    onClick={() => onLoadScenario(scn.input)}
                    className="font-semibold text-text-heading hover:text-teal"
                  >
                    {scn.name}
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${scn.name}`}
                    onClick={() => {
                      void onDeleteScenario(scn.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-severe" aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
