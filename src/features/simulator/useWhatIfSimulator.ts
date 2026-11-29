import * as React from 'react';
import { useToast } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { useAirQuality } from '@/hooks/useAirQuality';
import {
  deleteSavedScenario,
  listSavedScenarios,
  saveWhatIfScenario,
  simulateWhatIfScenario,
} from '@/lib/api';
import type {
  SavedScenario,
  ScenarioMetricPair,
  ScenarioSimulationInput,
  ScenarioSimulationResult,
} from '@/types';
import { DEFAULT_SIMULATOR_INPUT } from './simulatorConstants';

export interface WhatIfSimulatorState {
  input: ScenarioSimulationInput;
  setInput: React.Dispatch<React.SetStateAction<ScenarioSimulationInput>>;
  scenarioName: string;
  setScenarioName: (val: string) => void;
  result: ScenarioSimulationResult | null;
  savedList: SavedScenario[];
  running: boolean;
  allMetrics: ScenarioMetricPair[];
  handleSave: () => Promise<void>;
  handleDeleteScenario: (id: string) => Promise<void>;
  handleReset: () => void;
}

/** Manages What-If environmental scenario simulation and saved scenarios. */
export function useWhatIfSimulator(): WhatIfSimulatorState {
  const { profile, lang } = useProfile();
  const { notify } = useToast();
  const airQuery = useAirQuality(profile?.location.latitude, profile?.location.longitude);

  const [input, setInput] = React.useState<ScenarioSimulationInput>(() => ({
    ...DEFAULT_SIMULATOR_INPUT,
    baselineAqi: airQuery.data?.current.aqi ?? DEFAULT_SIMULATOR_INPUT.baselineAqi,
    lang,
  }));
  const [scenarioName, setScenarioName] = React.useState('Winter Commute Shift');
  const [result, setResult] = React.useState<ScenarioSimulationResult | null>(null);
  const [savedList, setSavedList] = React.useState<SavedScenario[]>([]);
  const [running, setRunning] = React.useState(false);

  const runSimulation = React.useCallback(
    async (nextInput: ScenarioSimulationInput) => {
      setRunning(true);
      try {
        const res = await simulateWhatIfScenario({ ...nextInput, lang });
        setResult(res);
      } catch {
        // ignore transient error cleanly
      } finally {
        setRunning(false);
      }
    },
    [lang],
  );

  const loadSaved = React.useCallback(async () => {
    try {
      const list = await listSavedScenarios();
      setSavedList(list);
    } catch {
      // ignore
    }
  }, []);

  React.useEffect(() => {
    void runSimulation(input);
  }, [input, runSimulation]);

  React.useEffect(() => {
    void loadSaved();
  }, [loadSaved]);

  const handleSave = async (): Promise<void> => {
    try {
      await saveWhatIfScenario(scenarioName.trim() || 'Saved Scenario', {
        ...input,
        lang,
      });
      await loadSaved();
      notify({
        title: lang === 'hi' ? 'परिदृश्य सहेजा गया' : 'Scenario saved',
        variant: 'success',
      });
    } catch {
      notify({ title: 'Unable to save scenario.', variant: 'error' });
    }
  };

  const handleDeleteScenario = async (id: string): Promise<void> => {
    try {
      await deleteSavedScenario(id);
      await loadSaved();
    } catch {
      notify({ title: 'Unable to delete scenario.', variant: 'error' });
    }
  };

  const handleReset = (): void => {
    setInput({
      ...DEFAULT_SIMULATOR_INPUT,
      baselineAqi: airQuery.data?.current.aqi ?? DEFAULT_SIMULATOR_INPUT.baselineAqi,
      lang,
    });
  };

  const allMetrics = [
    ...(result?.calculatedResults ?? []),
    ...(result?.estimatedResults ?? []),
  ];

  return {
    input,
    setInput,
    scenarioName,
    setScenarioName,
    result,
    savedList,
    running,
    allMetrics,
    handleSave,
    handleDeleteScenario,
    handleReset,
  };
}
