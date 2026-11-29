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

export function PurifierSizer({
  forecast,
  lang = 'en',
  className,
}: PurifierSizerProps): React.ReactElement {
  const [unit, setUnit] = React.useState<RoomUnit>('feet');
  const [lengthInput, setLengthInput] = React.useState('12');
  const [widthInput, setWidthInput] = React.useState('10');
  const [hasPurifier, setHasPurifier] = React.useState(true);
  const [specMode, setSpecMode] = React.useState<'cadr' | 'room_rating'>('cadr');
  const [purifierSpecInput, setPurifierSpecInput] = React.useState('100');

  const lengthVal = Number(lengthInput);
  const widthVal = Number(widthInput);
  const purifierVal = Number(purifierSpecInput);

  const lengthError =
    !lengthInput.trim() || !Number.isFinite(lengthVal) || lengthVal <= 0
      ? lang === 'hi'
        ? 'कृपया 0 से बड़ा मान दर्ज करें।'
        : 'Enter a room length greater than 0.'
      : undefined;

  const widthError =
    !widthInput.trim() || !Number.isFinite(widthVal) || widthVal <= 0
      ? lang === 'hi'
        ? 'कृपया 0 से बड़ा मान दर्ज करें।'
        : 'Enter a room width greater than 0.'
      : undefined;

  const purifierError =
    hasPurifier &&
    (!purifierSpecInput.trim() ||
      !Number.isFinite(purifierVal) ||
      purifierVal <= 0)
      ? lang === 'hi'
        ? 'कृपया प्यूरीफ़ायर का मान्य मान दर्ज करें।'
        : 'Enter a positive CADR or room-size rating.'
      : undefined;

  const hasDimensionError = Boolean(lengthError || widthError);

  const advice = !hasDimensionError
    ? calculateIndoorAirAdvice({
        roomLength: lengthVal,
        roomWidth: widthVal,
        unit,
        hasPurifier: hasPurifier && !purifierError,
        purifierCADR:
          hasPurifier && !purifierError && specMode === 'cadr'
            ? purifierVal
            : undefined,
        purifierRoomRatingSqFt:
          hasPurifier && !purifierError && specMode === 'room_rating'
            ? purifierVal
            : undefined,
        forecast,
        lang,
      })
    : null;

  const unitLabel = unit === 'feet' ? 'ft' : 'm';

  return (
    <div className={cn('space-y-5', className)}>
      <form
        onSubmit={(e) => e.preventDefault()}
        aria-label={
          lang === 'hi'
            ? 'कमरे और प्यूरीफ़ायर का आकार कैलकुलेटर'
            : 'Room and purifier CADR calculator'
        }
        className="space-y-4 rounded-panel border border-border-subtle bg-surface-secondary p-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label={lang === 'hi' ? `लंबाई (${unitLabel})` : `Room length (${unitLabel})`}
            type="number"
            inputMode="decimal"
            min="0.1"
            step="any"
            value={lengthInput}
            onChange={(e) => setLengthInput(e.target.value)}
            error={lengthError}
            required
          />

          <Input
            label={lang === 'hi' ? `चौड़ाई (${unitLabel})` : `Room width (${unitLabel})`}
            type="number"
            inputMode="decimal"
            min="0.1"
            step="any"
            value={widthInput}
            onChange={(e) => setWidthInput(e.target.value)}
            error={widthError}
            required
          />

          <Select
            label={lang === 'hi' ? 'इकाई' : 'Unit'}
            value={unit}
            onValueChange={(v) => setUnit(v as RoomUnit)}
            options={[
              { value: 'feet', label: lang === 'hi' ? 'फीट (ft)' : 'Feet (ft)' },
              { value: 'metres', label: lang === 'hi' ? 'मीटर (m)' : 'Metres (m)' },
            ]}
          />
        </div>

        <Toggle
          label={
            lang === 'hi'
              ? 'मेरे पास HEPA एयर प्यूरीफ़ायर है'
              : 'I have a HEPA air purifier'
          }
          description={
            lang === 'hi'
              ? 'यदि नहीं है, तो हम कम लागत वाले व्यावहारिक विकल्प दिखाएंगे।'
              : 'If unavailable, practical low-cost exposure reduction steps will be shown.'
          }
          checked={hasPurifier}
          onCheckedChange={setHasPurifier}
        />

        {hasPurifier && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label={
                lang === 'hi' ? 'प्यूरीफ़ायर माप का प्रकार' : 'Purifier specification'
              }
              value={specMode}
              onValueChange={(v) => setSpecMode(v as 'cadr' | 'room_rating')}
              options={[
                {
                  value: 'cadr',
                  label:
                    lang === 'hi'
                      ? 'स्मोक CADR (CFM में)'
                      : 'Tobacco-smoke CADR (CFM)',
                },
                {
                  value: 'room_rating',
                  label:
                    lang === 'hi'
                      ? 'अनुशंसित कमरा क्षेत्र (sq ft)'
                      : 'Recommended room size (sq ft)',
                },
              ]}
            />

            <Input
              label={
                specMode === 'cadr'
                  ? lang === 'hi'
                    ? 'प्यूरीफ़ायर CADR (CFM)'
                    : 'Purifier CADR (CFM)'
                  : lang === 'hi'
                    ? 'रेटेड कमरा आकार (sq ft)'
                    : 'Rated room size (sq ft)'
              }
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={purifierSpecInput}
              onChange={(e) => setPurifierSpecInput(e.target.value)}
              error={purifierError}
              required
            />
          </div>
        )}
      </form>

      {advice && (
        <CleanRoomGuide
          advice={advice}
          roomDimensionsLabel={`${lengthVal} × ${widthVal} ${unitLabel}`}
          lang={lang}
        />
      )}
    </div>
  );
}
