import * as React from 'react';
import { Clock, Navigation, Route as RouteIcon } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from '@/components/ui';
import type {
  PreferredLanguage,
  RouteAlternativeComparison,
  RouteTravelMode,
} from '@/types';
import { ROUTE_PRESETS } from './routePresets';
import type { RouteComparisonState } from './useRouteComparison';

export function RouteConfigCard({
  lang,
  state,
}: {
  lang: PreferredLanguage;
  state: RouteComparisonState;
}): React.ReactElement {
  return (
    <Card surface="primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Navigation className="h-4 w-4 text-teal" aria-hidden="true" />
          <span>{lang === 'hi' ? 'मार्ग विवरण चुनें' : 'Configure Your Route'}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void state.runCompare();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Select
              label={lang === 'hi' ? 'लोकप्रिय कॉरिडोर प्रीसेट' : 'Corridor preset'}
              value={state.presetId}
              onValueChange={state.applyPreset}
              options={ROUTE_PRESETS.map((p) => ({ value: p.id, label: p.label }))}
            />
            <Select
              label={lang === 'hi' ? 'यात्रा माध्यम' : 'Travel mode'}
              value={state.travelMode}
              onValueChange={(v) => state.setTravelMode(v as RouteTravelMode)}
              options={[
                {
                  value: 'public_transport',
                  label: lang === 'hi' ? 'सार्वजनिक परिवहन (मेट्रो/बस)' : 'Public transport',
                },
                { value: 'driving', label: lang === 'hi' ? 'कार ड्राइविंग' : 'Driving' },
                { value: 'cycling', label: lang === 'hi' ? 'साइकिल' : 'Cycling' },
                { value: 'walking', label: lang === 'hi' ? 'पैदल' : 'Walking' },
              ]}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-control border border-border-subtle bg-surface-elevated p-3.5">
              <Input
                label={lang === 'hi' ? 'प्रारंभ बिंदु' : 'Starting point'}
                value={state.originLabel}
                onChange={(e) => state.setOriginLabel(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Origin Lat"
                  value={state.originLat}
                  onChange={(e) => state.setOriginLat(e.target.value)}
                />
                <Input
                  label="Origin Lon"
                  value={state.originLon}
                  onChange={(e) => state.setOriginLon(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-3 rounded-control border border-border-subtle bg-surface-elevated p-3.5">
              <Input
                label={lang === 'hi' ? 'गंतव्य स्थान' : 'Destination'}
                value={state.destLabel}
                onChange={(e) => state.setDestLabel(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Dest Lat"
                  value={state.destLat}
                  onChange={(e) => state.setDestLat(e.target.value)}
                />
                <Input
                  label="Dest Lon"
                  value={state.destLon}
                  onChange={(e) => state.setDestLon(e.target.value)}
                />
              </div>
            </div>
          </div>
          {state.errorMsg && (
            <p role="alert" className="text-xs font-medium text-severe">
              {state.errorMsg}
            </p>
          )}
          <Button type="submit" variant="primary" size="md" isLoading={state.loading}>
            <RouteIcon className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'hi' ? 'मार्गों की तुलना करें' : 'Compare Routes'}</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export function RouteAlternativeCard({
  route,
  selected,
}: {
  route: RouteAlternativeComparison;
  selected: boolean;
}): React.ReactElement {
  const badgeVariant =
    route.exposureComparisonLabel === 'Lower estimate'
      ? 'safe'
      : route.exposureComparisonLabel === 'Higher estimate'
        ? 'warning'
        : 'info';

  return (
    <Card
      surface={route.exposureComparisonLabel === 'Lower estimate' ? 'mint' : 'primary'}
      className={selected ? 'border-teal' : undefined}
    >
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">{route.label}</CardTitle>
          <Badge variant={badgeVariant}>{route.exposureComparisonLabel}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="grid grid-cols-3 gap-2 rounded-control border border-border-subtle bg-surface-primary p-3 text-center">
          <div>
            <p className="text-[11px] text-text-muted">Distance</p>
            <p className="font-heading tabular-nums text-base font-bold text-text-heading">
              {route.distanceKm} km
            </p>
          </div>
          <div>
            <p className="text-[11px] text-text-muted">Duration</p>
            <p className="font-heading tabular-nums text-base font-bold text-text-heading">
              {route.durationMinutes} min
            </p>
          </div>
          <div>
            <p className="text-[11px] text-text-muted">Regional AQI</p>
            <p className="font-heading tabular-nums text-base font-bold text-text-heading">
              {route.regionalAqi ?? 'Unknown'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
          <span className="tabular-nums font-semibold">
            Est. exposure score: {route.estimatedExposureScore ?? 'Unavailable'}
          </span>
          <span>
            Coverage:{' '}
            {route.pollutionCoverage === 'regional_model'
              ? 'Regional Open-Meteo'
              : 'Unavailable'}{' '}
            · Confidence: {route.confidence}
          </span>
        </div>
        {route.freshnessTimestamp && (
          <p className="flex items-center gap-1.5 text-[11px] text-text-muted">
            <Clock className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
            <span>
              AQ updated: {route.freshnessTimestamp} · Source: {route.providerSource}
            </span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
