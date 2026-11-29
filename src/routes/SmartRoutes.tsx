import * as React from 'react';
import { AlertTriangle, Info, List, Map as MapIcon } from 'lucide-react';
import {
  Card,
  CardContent,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import {
  RouteAlternativeCard,
  RouteConfigCard,
} from '@/features/routes/RouteComparisonCards';
import { RouteGeometryMap } from '@/features/routes/RouteGeometryMap';
import { useRouteComparison } from '@/features/routes/useRouteComparison';

export default function SmartRoutesPage(): React.ReactElement {
  const { lang } = useProfile();
  const state = useRouteComparison();
  const { comparison } = state;

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <h1 className="font-heading text-2xl font-extrabold text-text-heading sm:text-3xl">
          {lang === 'hi'
            ? 'प्रदूषण-सचेत स्मार्ट मार्ग योजनाकार'
            : 'Pollution-Aware Smart Route Planner'}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
          {lang === 'hi'
            ? 'दूरी, अवधि और उपलब्ध क्षेत्रीय वायु गुणवत्ता संदर्भ के आधार पर यात्रा विकल्पों की तुलना करें।'
            : 'Compare route options across travel modes with transparent distance, duration, and regional air-quality context.'}
        </p>
      </header>

      <RouteConfigCard lang={lang} state={state} />

      {comparison?.safetyWarning && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-card border border-amber-fill bg-amber-surface px-4 py-3 text-sm font-medium text-text-primary"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber"
            aria-hidden="true"
          />
          <span>{comparison.safetyWarning}</span>
        </div>
      )}

      {comparison && (
        <Tabs defaultValue="list">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-text-heading">
              {lang === 'hi' ? 'उपलब्ध मार्ग विकल्प' : 'Route Alternatives Comparison'}
            </h2>
            <TabsList>
              <TabsTrigger value="list">
                <List className="h-4 w-4" aria-hidden="true" />
                <span>{lang === 'hi' ? 'सूची दृश्य' : 'List view'}</span>
              </TabsTrigger>
              <TabsTrigger value="map">
                <MapIcon className="h-4 w-4" aria-hidden="true" />
                <span>{lang === 'hi' ? 'मानचित्र दृश्य' : 'Map view'}</span>
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="list" className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {comparison.routes.map((route) => (
                <RouteAlternativeCard
                  key={route.id}
                  route={route}
                  selected={route.id === state.selectedRouteId}
                />
              ))}
            </div>
          </TabsContent>
          <TabsContent value="map">
            <RouteGeometryMap
              routes={comparison.routes}
              origin={comparison.origin}
              destination={comparison.destination}
              selectedRouteId={state.selectedRouteId}
              onSelectRoute={state.setSelectedRouteId}
            />
          </TabsContent>
        </Tabs>
      )}

      {comparison && (
        <Card surface="sky">
          <CardContent className="space-y-1.5 pt-5 text-xs text-text-secondary">
            <p className="flex items-center gap-1.5 font-bold text-text-heading">
              <Info className="h-4 w-4 text-info" aria-hidden="true" />
              <span>{lang === 'hi' ? 'डेटा सीमाएँ' : 'Coverage & Limitations'}</span>
            </p>
            {comparison.limitations.map((lim) => (
              <p key={lim}>• {lim}</p>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
