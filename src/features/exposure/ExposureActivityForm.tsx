import * as React from 'react';
import { Plus } from 'lucide-react';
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
  ActivityCategory,
  ActivityEnvironment,
  PreferredLanguage,
  ProtectionActionTag,
} from '@/types';
import { CATEGORY_OPTIONS, PROTECTION_OPTIONS } from './exposureConstants';
import type { ExposureTrackerState } from './useExposureTracker';

const FORM_COPY: Record<
  PreferredLanguage,
  {
    editTitle: string;
    createTitle: string;
    categoryLabel: string;
    envLabel: string;
    outdoor: string;
    indoor: string;
    startTime: string;
    duration: string;
    area: string;
    actions: string;
    noteLabel: string;
    notePlaceholder: string;
    saveUpdate: string;
    saveCreate: string;
    cancel: string;
  }
> = {
  en: {
    editTitle: 'Edit Logged Activity',
    createTitle: 'Log Daily Activity',
    categoryLabel: 'Activity category',
    envLabel: 'Environment',
    outdoor: 'Outdoor',
    indoor: 'Indoor',
    startTime: 'Start time',
    duration: 'Duration (min)',
    area: 'Area or location',
    actions: 'Protection actions used',
    noteLabel: 'Optional note',
    notePlaceholder: 'e.g., Walked to metro gate',
    saveUpdate: 'Update Activity',
    saveCreate: 'Log Activity',
    cancel: 'Cancel',
  },
  hi: {
    editTitle: 'गतिविधि संपादित करें',
    createTitle: 'नई गतिविधि जोड़ें',
    categoryLabel: 'गतिविधि श्रेणी',
    envLabel: 'वातावरण',
    outdoor: 'बाहर (Outdoor)',
    indoor: 'अंदर (Indoor)',
    startTime: 'प्रारंभ समय',
    duration: 'अवधि (मिनट)',
    area: 'स्थान / क्षेत्र',
    actions: 'सुरक्षा कदम',
    noteLabel: 'वैकल्पिक टिप्पणी',
    notePlaceholder: 'जैसे: मेट्रो स्टेशन तक पैदल',
    saveUpdate: 'अपडेट सहेजें',
    saveCreate: 'गतिविधि सहेजें',
    cancel: 'रद्द करें',
  },
};

function ProtectionChips({
  lang,
  selected,
  onToggle,
}: {
  lang: PreferredLanguage;
  selected: ProtectionActionTag[];
  onToggle: (tag: ProtectionActionTag) => void;
}): React.ReactElement {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-text-primary">
        {FORM_COPY[lang].actions}
      </p>
      <div className="flex flex-wrap gap-2">
        {PROTECTION_OPTIONS.map((opt) => {
          const active = selected.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(opt.value)}
              className={`min-h-[38px] rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                active
                  ? 'border-teal bg-surface-mint text-text-heading'
                  : 'border-border-default bg-surface-primary text-text-secondary hover:border-border-strong'
              }`}
            >
              {opt[lang]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface Props {
  lang: PreferredLanguage;
  tracker: ExposureTrackerState;
}

/** Form card for logging or updating daily indoor/outdoor exposure activities. */
export function ExposureActivityForm({ lang, tracker }: Props): React.ReactElement {
  const copy = FORM_COPY[lang];
  return (
    <Card surface="primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Plus className="h-4 w-4 text-teal" aria-hidden="true" />
          <span>{tracker.editingId ? copy.editTitle : copy.createTitle}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            void tracker.handleSubmit(e);
          }}
          className="space-y-4"
        >
          <Select
            label={copy.categoryLabel}
            value={tracker.category}
            onValueChange={(val) => {
              const nextCat = val as ActivityCategory;
              tracker.setCategory(nextCat);
              const found = CATEGORY_OPTIONS.find((o) => o.value === nextCat);
              if (found) tracker.setEnvironment(found.defaultEnv);
            }}
            options={CATEGORY_OPTIONS.map((opt) => ({
              value: opt.value,
              label: opt[lang],
            }))}
          />
          <Select
            label={copy.envLabel}
            value={tracker.environment}
            onValueChange={(val) => tracker.setEnvironment(val as ActivityEnvironment)}
            options={[
              { value: 'outdoor', label: copy.outdoor },
              { value: 'indoor', label: copy.indoor },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label={copy.startTime}
              type="time"
              value={tracker.startTime}
              onChange={(e) => tracker.setStartTime(e.target.value)}
              required
            />
            <Input
              label={copy.duration}
              type="number"
              min={5}
              max={1440}
              value={tracker.durationMinutes}
              onChange={(e) => tracker.setDurationMinutes(e.target.value)}
              required
            />
          </div>
          <Input
            label={copy.area}
            value={tracker.locationArea}
            onChange={(e) => tracker.setLocationArea(e.target.value)}
            required
          />
          <ProtectionChips
            lang={lang}
            selected={tracker.protectionActions}
            onToggle={tracker.toggleProtection}
          />
          <Input
            label={copy.noteLabel}
            placeholder={copy.notePlaceholder}
            value={tracker.notes}
            onChange={(e) => tracker.setNotes(e.target.value)}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={tracker.saving}
              >
                {tracker.editingId ? copy.saveUpdate : copy.saveCreate}
              </Button>
              {tracker.editingId && (
                <Button type="button" variant="ghost" onClick={tracker.resetForm}>
                  {copy.cancel}
                </Button>
              )}
            </div>
            {!tracker.editingId && (
              <Badge variant={tracker.liveAqi !== null ? 'safe' : 'neutral'}>
                {tracker.liveAqi !== null
                  ? `Auto-tag: CPCB AQI ${tracker.liveAqi}`
                  : 'AQ reading pending'}
              </Badge>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
