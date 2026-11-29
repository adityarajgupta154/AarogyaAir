import * as React from 'react';
import { BookmarkPlus, SlidersHorizontal } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Slider,
  Toggle,
} from '@/components/ui';
import type {
  PreferredLanguage,
  ScenarioSimulationInput,
  ScenarioType,
  TransportMode,
} from '@/types';
import { TRANSPORT_OPTIONS } from './simulatorConstants';

const CONTROLS_COPY: Record<
  PreferredLanguage,
  {
    title: string;
    focusLabel: string;
    duration: string;
    baseAqi: string;
    altAqi: string;
    baseTransport: string;
    altTransport: string;
    distance: string;
    area: string;
    cadr: string;
    windows: string;
    smoke: string;
    scenarioName: string;
    saveBtn: string;
  }
> = {
  en: {
    title: 'Scenario Controls',
    focusLabel: 'Scenario focus',
    duration: 'Outdoor activity duration',
    baseAqi: 'Current timing AQI',
    altAqi: 'Alternative window AQI',
    baseTransport: 'Baseline transport',
    altTransport: 'Alternative transport',
    distance: 'Commute distance',
    area: 'Clean room area',
    cadr: 'Purifier CADR',
    windows: 'Keep windows closed during peak smog',
    smoke: 'Eliminate indoor smoke / incense',
    scenarioName: 'Scenario label',
    saveBtn: 'Save',
  },
  hi: {
    title: 'परिदृश्य नियंत्रण',
    focusLabel: 'परिदृश्य चुनें',
    duration: 'बाहरी गतिविधि अवधि',
    baseAqi: 'वर्तमान समय का AQI',
    altAqi: 'वैकल्पिक स्वच्छ समय का AQI',
    baseTransport: 'वर्तमान वाहन',
    altTransport: 'वैकल्पिक वाहन',
    distance: 'दैनिक यात्रा दूरी',
    area: 'कमरे का क्षेत्रफल',
    cadr: 'प्यूरीफ़ायर CADR',
    windows: 'शीर्ष धुंध में खिड़कियाँ बंद रखें',
    smoke: 'इनडोर धुआँ स्रोत बंद करें',
    scenarioName: 'सहेजने के लिए नाम',
    saveBtn: 'सहेजें',
  },
};

function OutdoorTimingFields({
  lang,
  input,
  setInput,
}: {
  lang: PreferredLanguage;
  input: ScenarioSimulationInput;
  setInput: React.Dispatch<React.SetStateAction<ScenarioSimulationInput>>;
}): React.ReactElement {
  const c = CONTROLS_COPY[lang];
  return (
    <div className="space-y-3 rounded-control border border-border-subtle bg-surface-elevated p-3.5">
      <Slider
        label={c.duration}
        value={[input.outdoorDurationMinutes]}
        onValueChange={([v]) =>
          setInput((p) => ({ ...p, outdoorDurationMinutes: v ?? 60 }))
        }
        min={15}
        max={240}
        step={15}
        unit="min"
      />
      <Slider
        label={c.baseAqi}
        value={[input.baselineAqi]}
        onValueChange={([v]) => setInput((p) => ({ ...p, baselineAqi: v ?? 250 }))}
        min={40}
        max={450}
        step={10}
        unit="AQI"
      />
      <Slider
        label={c.altAqi}
        value={[input.alternativeAqi]}
        onValueChange={([v]) => setInput((p) => ({ ...p, alternativeAqi: v ?? 100 }))}
        min={30}
        max={450}
        step={10}
        unit="AQI"
      />
    </div>
  );
}

function TransportFields({
  lang,
  input,
  setInput,
}: {
  lang: PreferredLanguage;
  input: ScenarioSimulationInput;
  setInput: React.Dispatch<React.SetStateAction<ScenarioSimulationInput>>;
}): React.ReactElement {
  const c = CONTROLS_COPY[lang];
  const opts = TRANSPORT_OPTIONS.map((o) => ({ value: o.value, label: o[lang] }));
  return (
    <div className="space-y-3 rounded-control border border-border-subtle bg-surface-elevated p-3.5">
      <Select
        label={c.baseTransport}
        value={input.baselineTransport}
        onValueChange={(v) =>
          setInput((p) => ({ ...p, baselineTransport: v as TransportMode }))
        }
        options={opts}
      />
      <Select
        label={c.altTransport}
        value={input.alternativeTransport}
        onValueChange={(v) =>
          setInput((p) => ({ ...p, alternativeTransport: v as TransportMode }))
        }
        options={opts}
      />
      <Slider
        label={c.distance}
        value={[input.commuteDistanceKm]}
        onValueChange={([v]) => setInput((p) => ({ ...p, commuteDistanceKm: v ?? 10 }))}
        min={1}
        max={50}
        step={1}
        unit="km"
      />
    </div>
  );
}

function IndoorFields({
  lang,
  input,
  setInput,
}: {
  lang: PreferredLanguage;
  input: ScenarioSimulationInput;
  setInput: React.Dispatch<React.SetStateAction<ScenarioSimulationInput>>;
}): React.ReactElement {
  const c = CONTROLS_COPY[lang];
  return (
    <div className="space-y-3 rounded-control border border-border-subtle bg-surface-elevated p-3.5">
      <Slider
        label={c.area}
        value={[input.roomAreaSqFt ?? 150]}
        onValueChange={([v]) => setInput((p) => ({ ...p, roomAreaSqFt: v ?? 150 }))}
        min={60}
        max={450}
        step={10}
        unit="sq ft"
      />
      <Slider
        label={c.cadr}
        value={[input.purifierCadrCfm ?? 120]}
        onValueChange={([v]) => setInput((p) => ({ ...p, purifierCadrCfm: v ?? 120 }))}
        min={40}
        max={400}
        step={10}
        unit="CFM"
      />
      <Toggle
        label={c.windows}
        checked={input.windowsClosedDuringPeak}
        onCheckedChange={(v) => setInput((p) => ({ ...p, windowsClosedDuringPeak: v }))}
      />
      <Toggle
        label={c.smoke}
        checked={input.reduceIndoorSmokeSources}
        onCheckedChange={(v) => setInput((p) => ({ ...p, reduceIndoorSmokeSources: v }))}
      />
    </div>
  );
}

interface Props {
  lang: PreferredLanguage;
  input: ScenarioSimulationInput;
  setInput: React.Dispatch<React.SetStateAction<ScenarioSimulationInput>>;
  scenarioName: string;
  setScenarioName: (val: string) => void;
  onSave: () => Promise<void>;
}

/** Interactive sliders, transport mode controls, and scenario save bar. */
export function SimulatorControlsCard({
  lang,
  input,
  setInput,
  scenarioName,
  setScenarioName,
  onSave,
}: Props): React.ReactElement {
  const c = CONTROLS_COPY[lang];
  const showOutdoor = input.type === 'outdoor_timing' || input.type === 'daily_routine';
  const showTransport =
    input.type === 'transport_change' || input.type === 'daily_routine';
  const showIndoor = input.type === 'indoor_air' || input.type === 'daily_routine';

  return (
    <Card surface="primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <SlidersHorizontal className="h-4 w-4 text-teal" aria-hidden="true" />
          <span>{c.title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Select
          label={c.focusLabel}
          value={input.type}
          onValueChange={(v) => setInput((p) => ({ ...p, type: v as ScenarioType }))}
          options={[
            {
              value: 'daily_routine',
              label:
                lang === 'hi'
                  ? 'पूर्ण दैनिक तुलना (Scenario D)'
                  : 'Full Daily Routine (Scenario D)',
            },
            {
              value: 'outdoor_timing',
              label:
                lang === 'hi'
                  ? 'बाहरी समय बदलाव (Scenario A)'
                  : 'Outdoor Activity Timing (Scenario A)',
            },
            {
              value: 'transport_change',
              label:
                lang === 'hi'
                  ? 'परिवहन बदलाव (Scenario B)'
                  : 'Transport Mode Shift (Scenario B)',
            },
            {
              value: 'indoor_air',
              label:
                lang === 'hi'
                  ? 'इनडोर हवा निर्णय (Scenario C)'
                  : 'Indoor Air Decisions (Scenario C)',
            },
          ]}
        />
        {showOutdoor && (
          <OutdoorTimingFields lang={lang} input={input} setInput={setInput} />
        )}
        {showTransport && (
          <TransportFields lang={lang} input={input} setInput={setInput} />
        )}
        {showIndoor && <IndoorFields lang={lang} input={input} setInput={setInput} />}
        <div className="flex flex-wrap items-end gap-2 border-t border-border-subtle pt-3">
          <div className="flex-1">
            <Input
              label={c.scenarioName}
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
            />
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              void onSave();
            }}
          >
            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            <span>{c.saveBtn}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
