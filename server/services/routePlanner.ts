import type {
  PreferredLanguage,
  RouteAlternativeComparison,
  RouteComparisonResponse,
  RouteCoordinate,
  RouteTravelMode,
} from '../../src/types/index.js';
import type { NormalizedAirQualityData } from './openMeteo.js';
import {
  createOsrmRoutingAdapter,
  type ProviderRoute,
  type RoutingProvider,
} from './routeAdapter.js';

const MODE_EXPOSURE_WEIGHT: Record<RouteTravelMode, number> = {
  driving: 0.72,
  public_transport: 0.85,
  walking: 1.2,
  cycling: 1.45,
};

export interface CompareRoutesInput {
  origin: RouteCoordinate;
  destination: RouteCoordinate;
  travelMode: RouteTravelMode;
  lang?: PreferredLanguage;
}

export interface CompareRoutesDeps {
  routingProvider?: RoutingProvider;
  fetchAirQuality?: (lat: number, lon: number) => Promise<NormalizedAirQualityData>;
}

async function resolveEndpointAirSamples(
  input: CompareRoutesInput,
  fetchAirQuality?: (lat: number, lon: number) => Promise<NormalizedAirQualityData>,
) {
  if (!fetchAirQuality) {
    return {
      samples: [] as NormalizedAirQualityData[],
      avgPm25: null,
      avgAqi: null,
      worstCategory: null,
      freshness: null,
    };
  }

  const [oRes, dRes] = await Promise.allSettled([
    fetchAirQuality(input.origin.latitude, input.origin.longitude),
    fetchAirQuality(input.destination.latitude, input.destination.longitude),
  ]);
  const originAir = oRes.status === 'fulfilled' ? oRes.value : null;
  const destAir = dRes.status === 'fulfilled' ? dRes.value : null;
  const samples = [originAir, destAir].filter(
    (s): s is NormalizedAirQualityData => s !== null,
  );

  if (samples.length === 0) {
    return { samples, avgPm25: null, avgAqi: null, worstCategory: null, freshness: null };
  }

  const avgPm25 =
    Math.round(
      (samples.reduce((s, item) => s + item.current.pm25, 0) / samples.length) * 10,
    ) / 10;
  const avgAqi = Math.round(
    samples.reduce((s, item) => s + item.current.aqi, 0) / samples.length,
  );
  return {
    samples,
    avgPm25,
    avgAqi,
    worstCategory: originAir?.current.aqiCategory ?? destAir?.current.aqiCategory ?? null,
    freshness: originAir?.current.timestamp ?? destAir?.current.timestamp ?? null,
  };
}

function labelScoredRoutes(scored: RouteAlternativeComparison[]): void {
  const validScores = scored
    .map((r) => r.estimatedExposureScore)
    .filter((v): v is number => v !== null);
  if (validScores.length === 0) return;

  const minScore = Math.min(...validScores);
  const maxScore = Math.max(...validScores);
  for (const r of scored) {
    if (r.estimatedExposureScore === null) r.exposureComparisonLabel = 'Unavailable';
    else if (minScore === maxScore) r.exposureComparisonLabel = 'Baseline estimate';
    else if (r.estimatedExposureScore === minScore)
      r.exposureComparisonLabel = 'Lower estimate';
    else r.exposureComparisonLabel = 'Higher estimate';
  }
}

function buildRouteLimitations(
  rawRoutes: ProviderRoute[],
  hasRegionalAq: boolean,
  isHindi: boolean,
): string[] {
  const limitations = [
    isHindi
      ? 'वायु गुणवत्ता डेटा Open-Meteo क्षेत्रीय मॉडल पर आधारित है — सड़क-स्तरीय ट्रैफ़िक हॉटस्पॉट मापे नहीं गए हैं।'
      : 'Air-quality values come from regional Open-Meteo gridded estimates — street-level traffic hotspots are not measured or fabricated.',
  ];
  if (rawRoutes.some((r) => r.providerSource === 'geometric_fallback')) {
    limitations.push(
      isHindi
        ? 'लाइव रोड रूटिंग सेवा उपलब्ध न होने के कारण ज्यामितीय दूरी अनुमान दिखाया गया है।'
        : 'Live road routing was unavailable; route distance and duration show labelled geometric corridor estimates.',
    );
  }
  if (!hasRegionalAq) {
    limitations.push(
      isHindi
        ? 'इस मार्ग के लिए वायु गुणवत्ता डेटा अभी अनुपलब्ध है (अज्ञात माना गया)।'
        : 'Regional air-quality readings are currently unavailable and treated as unknown.',
    );
  }
  return limitations;
}

export async function compareSmartRoutes(
  input: CompareRoutesInput,
  deps: CompareRoutesDeps = {},
): Promise<RouteComparisonResponse> {
  const isHindi = (input.lang ?? 'en') === 'hi';
  const routingProvider = deps.routingProvider ?? createOsrmRoutingAdapter();
  const rawRoutes = await routingProvider.getRoutes({
    origin: input.origin,
    destination: input.destination,
    mode: input.travelMode,
  });

  const aq = await resolveEndpointAirSamples(input, deps.fetchAirQuality);
  const hasRegionalAq = aq.samples.length > 0;
  const modeWeight = MODE_EXPOSURE_WEIGHT[input.travelMode];

  const scored: RouteAlternativeComparison[] = rawRoutes.map((route) => {
    const score =
      aq.avgPm25 !== null
        ? Math.round(
            (aq.avgPm25 / 15) * (route.durationMinutes / 60) * modeWeight * 100,
          ) / 100
        : null;
    return {
      id: route.id,
      label: route.label,
      travelMode: input.travelMode,
      distanceKm: route.distanceKm,
      durationMinutes: route.durationMinutes,
      coordinates: route.coordinates,
      regionalAqi: aq.avgAqi,
      regionalPm25: aq.avgPm25,
      aqiCategory: aq.worstCategory,
      estimatedExposureScore: score,
      exposureComparisonLabel: 'Unavailable',
      providerSource: route.providerSource,
      pollutionCoverage: hasRegionalAq ? 'regional_model' : 'unavailable',
      freshnessTimestamp: aq.freshness,
      confidence: route.providerSource === 'osrm' && hasRegionalAq ? 'medium' : 'low',
    };
  });

  labelScoredRoutes(scored);

  const isActive = input.travelMode === 'walking' || input.travelMode === 'cycling';
  const safetyWarning =
    aq.avgAqi !== null && aq.avgAqi >= 201 && isActive
      ? isHindi
        ? `क्षेत्रीय AQI ${aq.avgAqi} (खराब/गंभीर) है। पैदल या साइकिल के बजाय ढके हुए सार्वजनिक परिवहन का उपयोग करना सुरक्षित है।`
        : `Regional AQI is ${aq.avgAqi} (Poor+). Consider covered public transit instead of prolonged walking or cycling.`
      : undefined;

  return {
    origin: input.origin,
    destination: input.destination,
    travelMode: input.travelMode,
    routes: scored,
    safetyWarning,
    limitations: buildRouteLimitations(rawRoutes, hasRegionalAq, isHindi),
    disclaimer: isHindi
      ? 'मार्ग तुलना केवल उपलब्ध क्षेत्रीय डेटा पर आधारित सामान्य मार्गदर्शन है।'
      : 'Route exposure comparisons are relative regional estimates only — never street-level air measurements.',
  };
}
