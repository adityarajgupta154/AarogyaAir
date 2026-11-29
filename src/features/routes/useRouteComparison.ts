import * as React from 'react';
import { useProfile } from '@/context/ProfileContext';
import { compareSmartRoutes } from '@/lib/api';
import type { RouteComparisonResponse, RouteTravelMode } from '@/types';
import { DEFAULT_ROUTE_PRESET, ROUTE_PRESETS } from './routePresets';

export interface RouteComparisonState {
  presetId: string;
  originLabel: string;
  setOriginLabel: (val: string) => void;
  originLat: string;
  setOriginLat: (val: string) => void;
  originLon: string;
  setOriginLon: (val: string) => void;
  destLabel: string;
  setDestLabel: (val: string) => void;
  destLat: string;
  setDestLat: (val: string) => void;
  destLon: string;
  setDestLon: (val: string) => void;
  travelMode: RouteTravelMode;
  setTravelMode: (val: RouteTravelMode) => void;
  comparison: RouteComparisonResponse | null;
  loading: boolean;
  errorMsg: string | null;
  selectedRouteId: string | null;
  setSelectedRouteId: (id: string | null) => void;
  applyPreset: (id: string) => void;
  runCompare: () => Promise<void>;
}

/** Manages route corridor presets, coordinate validation, and route comparison queries. */
export function useRouteComparison(): RouteComparisonState {
  const { lang } = useProfile();

  const [presetId, setPresetId] = React.useState(DEFAULT_ROUTE_PRESET.id);
  const [originLabel, setOriginLabel] = React.useState(DEFAULT_ROUTE_PRESET.origin.label);
  const [originLat, setOriginLat] = React.useState(
    String(DEFAULT_ROUTE_PRESET.origin.latitude),
  );
  const [originLon, setOriginLon] = React.useState(
    String(DEFAULT_ROUTE_PRESET.origin.longitude),
  );
  const [destLabel, setDestLabel] = React.useState(
    DEFAULT_ROUTE_PRESET.destination.label,
  );
  const [destLat, setDestLat] = React.useState(
    String(DEFAULT_ROUTE_PRESET.destination.latitude),
  );
  const [destLon, setDestLon] = React.useState(
    String(DEFAULT_ROUTE_PRESET.destination.longitude),
  );
  const [travelMode, setTravelMode] = React.useState<RouteTravelMode>('public_transport');

  const [comparison, setComparison] = React.useState<RouteComparisonResponse | null>(
    null,
  );
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [selectedRouteId, setSelectedRouteId] = React.useState<string | null>(null);

  const applyPreset = (id: string): void => {
    setPresetId(id);
    const found = ROUTE_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setOriginLabel(found.origin.label);
    setOriginLat(String(found.origin.latitude));
    setOriginLon(String(found.origin.longitude));
    setDestLabel(found.destination.label);
    setDestLat(String(found.destination.latitude));
    setDestLon(String(found.destination.longitude));
  };

  const runCompare = React.useCallback(async () => {
    const oLat = Number(originLat);
    const oLon = Number(originLon);
    const dLat = Number(destLat);
    const dLon = Number(destLon);
    if (
      !Number.isFinite(oLat) ||
      !Number.isFinite(oLon) ||
      !Number.isFinite(dLat) ||
      !Number.isFinite(dLon)
    ) {
      setErrorMsg(
        lang === 'hi'
          ? 'कृपया वैध अक्षांश और देशांतर निर्देशांक दर्ज करें।'
          : 'Enter valid latitude and longitude coordinates.',
      );
      return;
    }

    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await compareSmartRoutes({
        origin: {
          label: originLabel.trim() || 'Start',
          latitude: oLat,
          longitude: oLon,
        },
        destination: {
          label: destLabel.trim() || 'Destination',
          latitude: dLat,
          longitude: dLon,
        },
        travelMode,
        lang,
      });
      setComparison(res);
      setSelectedRouteId(res.routes[0]?.id ?? null);
    } catch {
      setErrorMsg(
        lang === 'hi'
          ? 'मार्ग तुलना अभी उपलब्ध नहीं है। कृपया पुनः प्रयास करें।'
          : 'Unable to compare routes right now. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, [originLabel, originLat, originLon, destLabel, destLat, destLon, travelMode, lang]);

  React.useEffect(() => {
    void runCompare();
  }, [runCompare]);

  return {
    presetId,
    originLabel,
    setOriginLabel,
    originLat,
    setOriginLat,
    originLon,
    setOriginLon,
    destLabel,
    setDestLabel,
    destLat,
    setDestLat,
    destLon,
    setDestLon,
    travelMode,
    setTravelMode,
    comparison,
    loading,
    errorMsg,
    selectedRouteId,
    setSelectedRouteId,
    applyPreset,
    runCompare,
  };
}
