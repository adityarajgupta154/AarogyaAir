import * as React from 'react';
import { calculateIndoorAirAdvice, type RoomUnit } from '@/lib/purifierMath';
import { cn } from '@/lib/utils';
import type { HourlyAirQuality, PreferredLanguage } from '@/types';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Toggle } from '@/components/ui/Toggle';
import { CleanRoomGuide } from './CleanRoomGuide';

export interface PurifierSizerProps {
  forecast?: HourlyAirQuality[];
  lang?: PreferredLanguage;
  className?: string;
}

function validatePositive(raw: string, hiMsg: string, enMsg: string, isHindi: boolean) {
  const num = Number(raw);
  if (!raw.trim() || !Number.isFinite(num) || num <= 0) {
    return { num, error: isHindi ? hiMsg : enMsg };
  }
  return { num, error: undefined };
}

function PurifierSpecInputs({
  specMode,
  purifierSpecInput,
  purifierError,
  onSpecModeChange,
  onSpecInputChange,
  isHindi,
}: {
  specMode: 'cadr' | 'room_rating';
  purifierSpecInput: string;
  purifierError?: string;
  onSpecModeChange: (v: 'cadr' | 'room_rating') => void;
  onSpecInputChange: (v: string) => void;
  isHindi: boolean;
}): React.ReactElement {
  const specLabel =
    specMode === 'cadr'
      ? isHindi
        ? 'प्यूरीफ़ायर CADR (CFM)'
        : 'Purifier CADR (CFM)'
      : isHindi
        ? 'रेटेड कमरा आकार (sq ft)'
        : 'Rated room size (sq ft)';

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Select
        label={isHindi ? 'प्यूरीफ़ायर माप का प्रकार' : 'Purifier specification'}
        value={specMode}
        onValueChange={(v) => onSpecModeChange(v as 'cadr' | 'room_rating')}
        options={[
          {
            value: 'cadr',
            label: isHindi ? 'स्मोक CADR (CFM में)' : 'Tobacco-smoke CADR (CFM)',
          },
          {
            value: 'room_rating',
            label: isHindi ? 'अनुशंसित कमरा क्षेत्र (sq ft)' : 'Recommended room size (sq ft)',
          },
        ]}
      />
      <Input
        label={specLabel}
        type="number"
        inputMode="numeric"
        min="1"
        step="1"
        value={purifierSpecInput}
        onChange={(e) => onSpecInputChange(e.target.value)}
        error={purifierError}
        required
      />
    </div>
  );
}

const SIZER_COPY = {
  en: {
    formLabel: 'Room and purifier CADR calculator',
    lenErr: 'Enter a room length greater than 0.',
    widErr: 'Enter a room width greater than 0.',
    purErr: 'Enter a positive CADR or room-size rating.',
    unitLabel: 'Unit',
    feet: 'Feet (ft)',
    metres: 'Metres (m)',
    hasPurifier: 'I have a HEPA air purifier',
    noPurifierDesc:
      'If unavailable, practical low-cost exposure reduction steps will be shown.',
  },
  hi: {
    formLabel: 'कमरे और प्यूरीफ़ायर का आकार कैलकुलेटर',
    lenErr: 'कृपया 0 से बड़ा मान दर्ज करें।',
    widErr: 'कृपया 0 से बड़ा मान दर्ज करें।',
    purErr: 'कृपया प्यूरीफ़ायर का मान्य मान दर्ज करें।',
    unitLabel: 'इकाई',
    feet: 'फीट (ft)',
    metres: 'मीटर (m)',
    hasPurifier: 'मेरे पास HEPA एयर प्यूरीफ़ायर है',
    noPurifierDesc: 'यदि नहीं है, तो हम कम लागत वाले व्यावहारिक विकल्प दिखाएंगे।',
  },
} as const;

export function PurifierSizer({
  forecast,
  lang = 'en',
  className,
}: PurifierSizerProps): React.ReactElement {
  const c = SIZER_COPY[lang];
  const [unit, setUnit] = React.useState<RoomUnit>('feet');
  const [lengthInput, setLengthInput] = React.useState('12');
  const [widthInput, setWidthInput] = React.useState('10');
  const [hasPurifier, setHasPurifier] = React.useState(true);
  const [specMode, setSpecMode] = React.useState<'cadr' | 'room_rating'>('cadr');
  const [purifierSpecInput, setPurifierSpecInput] = React.useState('100');

  const lenCheck = validatePositive(lengthInput, c.lenErr, c.lenErr, false);
  const widCheck = validatePositive(widthInput, c.widErr, c.widErr, false);
  const purCheck = hasPurifier
    ? validatePositive(purifierSpecInput, c.purErr, c.purErr, false)
    : { num: 0, error: undefined };
  const purifierActive = hasPurifier && !purCheck.error;
  const advice =
    !lenCheck.error && !widCheck.error
      ? calculateIndoorAirAdvice({
          roomLength: lenCheck.num,
          roomWidth: widCheck.num,
          unit,
          hasPurifier: purifierActive,
          purifierCADR: purifierActive && specMode === 'cadr' ? purCheck.num : undefined,
          purifierRoomRatingSqFt:
            purifierActive && specMode === 'room_rating' ? purCheck.num : undefined,
          forecast,
          lang,
        })
      : null;
  const unitSuffix = unit === 'feet' ? 'ft' : 'm';

  return (
    <div className={cn('space-y-5', className)}>
      <form
        onSubmit={(e) => e.preventDefault()}
        aria-label={c.formLabel}
        className="space-y-4 rounded-panel border border-border-subtle bg-surface-primary p-5 shadow-card"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label={lang === 'hi' ? `लंबाई (${unitSuffix})` : `Room length (${unitSuffix})`}
            type="number"
            inputMode="decimal"
            min="0.1"
            step="any"
            value={lengthInput}
            onChange={(e) => setLengthInput(e.target.value)}
            error={lenCheck.error}
            required
          />
          <Input
            label={lang === 'hi' ? `चौड़ाई (${unitSuffix})` : `Room width (${unitSuffix})`}
            type="number"
            inputMode="decimal"
            min="0.1"
            step="any"
            value={widthInput}
            onChange={(e) => setWidthInput(e.target.value)}
            error={widCheck.error}
            required
          />
          <Select
            label={c.unitLabel}
            value={unit}
            onValueChange={(v) => setUnit(v as RoomUnit)}
            options={[
              { value: 'feet', label: c.feet },
              { value: 'metres', label: c.metres },
            ]}
          />
        </div>
        <Toggle
          label={c.hasPurifier}
          description={c.noPurifierDesc}
          checked={hasPurifier}
          onCheckedChange={setHasPurifier}
        />
        {hasPurifier && (
          <PurifierSpecInputs
            specMode={specMode}
            purifierSpecInput={purifierSpecInput}
            purifierError={purCheck.error}
            onSpecModeChange={setSpecMode}
            onSpecInputChange={setPurifierSpecInput}
            isHindi={lang === 'hi'}
          />
        )}
      </form>
      {advice && (
        <CleanRoomGuide
          advice={advice}
          roomDimensionsLabel={`${lenCheck.num} × ${widCheck.num} ${unitSuffix}`}
          lang={lang}
        />
      )}
    </div>
  );
}
