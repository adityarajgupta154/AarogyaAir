import * as React from 'react';
import { Sparkles } from 'lucide-react';
import { buildDeterministicAdvisory } from '@/lib/communityTemplates';
import { cn } from '@/lib/utils';
import type {
  AdvisoryAudience,
  AqiCategory,
  CommunityAdvisory,
  GrapStage,
  PreferredLanguage,
  TimeWindow,
} from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Toggle } from '@/components/ui/Toggle';
import { AdvisoryPreview } from './AdvisoryPreview';

export interface CommunityAdvisoryBuilderProps {
  defaultLocationLabel?: string;
  currentAqi: number;
  aqiCategory: AqiCategory;
  grapStage?: GrapStage;
  nextSafeWindow?: TimeWindow;
  onGenerateAi?: (params: {
    communityName: string;
    locationLabel: string;
    audience: AdvisoryAudience;
    availableResources: string[];
    customNote?: string;
  }) => Promise<CommunityAdvisory>;
  lang?: PreferredLanguage;
  className?: string;
}

const AUDIENCE_OPTIONS: Array<{ value: AdvisoryAudience; en: string; hi: string }> = [
  { value: 'families', en: 'Families & households', hi: 'परिवार और घर' },
  { value: 'elderly', en: 'Elderly residents', hi: 'वरिष्ठ नागरिक' },
  { value: 'schools', en: 'Schools & students', hi: 'विद्यालय और छात्र' },
  {
    value: 'outdoor_workers',
    en: 'Outdoor & delivery workers',
    hi: 'बाहरी और डिलीवरी कर्मी',
  },
];

const CATEGORY_OPTIONS: Array<{ value: AqiCategory; en: string; hi: string }> = [
  { value: 'good', en: 'Good (0–50)', hi: 'अच्छा (0–50)' },
  { value: 'satisfactory', en: 'Satisfactory (51–100)', hi: 'संतोषजनक (51–100)' },
  { value: 'moderate', en: 'Moderate (101–200)', hi: 'मध्यम (101–200)' },
  { value: 'poor', en: 'Poor (201–300)', hi: 'खराब (201–300)' },
  { value: 'very_poor', en: 'Very Poor (301–400)', hi: 'बहुत खराब (301–400)' },
  { value: 'severe', en: 'Severe (401–450)', hi: 'गंभीर (401–450)' },
  { value: 'severe_plus', en: 'Severe+ (>450)', hi: 'अति गंभीर (>450)' },
];

function buildCommunityResources(
  hasCleanHall: boolean,
  hasMaskStock: boolean,
  isHindi: boolean,
): string[] {
  const list: string[] = [];
  if (hasCleanHall) {
    list.push(isHindi ? 'सामुदायिक क्लीन-एयर हॉल' : 'Shared clean-air community room');
  }
  if (hasMaskStock) {
    list.push(isHindi ? 'सुरक्षा डेस्क पर N95 मास्क' : 'N95 masks at gate/desk');
  }
  return list;
}

function AdvisoryResourceToggles({
  hasCleanHall,
  hasMaskStock,
  onCleanHallChange,
  onMaskStockChange,
  isHindi,
}: {
  hasCleanHall: boolean;
  hasMaskStock: boolean;
  onCleanHallChange: (v: boolean) => void;
  onMaskStockChange: (v: boolean) => void;
  isHindi: boolean;
}): React.ReactElement {
  return (
    <div className="space-y-2 border-t border-border-subtle pt-3">
      <Toggle
        label={
          isHindi
            ? 'साझा क्लीन-एयर कमरा / हॉल उपलब्ध है'
            : 'Shared clean-air room or indoor hall available'
        }
        checked={hasCleanHall}
        onCheckedChange={onCleanHallChange}
      />
      <Toggle
        label={
          isHindi
            ? 'प्रवेश द्वार पर N95 मास्क उपलब्ध हैं'
            : 'N95 masks available for staff or visitors'
        }
        checked={hasMaskStock}
        onCheckedChange={onMaskStockChange}
      />
    </div>
  );
}

const BUILDER_COPY = {
  en: {
    nameRequired: 'Enter a community, RWA, or school name.',
    formLabel: 'Community advisory builder',
    nameLabel: 'Community name',
    areaLabel: 'Area / neighborhood',
    areaHint: 'Privacy rule: area level only — no home addresses.',
    audienceLabel: 'Audience',
    aqiLabel: 'Current AQI category',
    noteLabel: 'Optional custom note',
    notePlaceholder: 'e.g., Morning sports moved indoors today',
    refineBtn: 'Refine wording with AI',
  },
  hi: {
    nameRequired: 'कृपया समुदाय या विद्यालय का नाम दर्ज करें।',
    formLabel: 'समुदाय सलाह निर्माता',
    nameLabel: 'समुदाय / सोसायटी का नाम',
    areaLabel: 'क्षेत्र / शहर (सटीक पता नहीं)',
    areaHint: 'गोपनीयता के लिए घर या फ़्लैट नंबर न लिखें।',
    audienceLabel: 'लक्षित दर्शक',
    aqiLabel: 'वर्तमान AQI श्रेणी',
    noteLabel: 'वैकल्पिक विशेष सूचना',
    notePlaceholder: 'जैसे: सुबह की असेंबली हॉल में होगी',
    refineBtn: 'AI से भाषा परिष्कृत करें',
  },
} as const;

function AdvisoryBuilderFields({
  lang,
  communityName,
  setCommunityName,
  locationLabel,
  setLocationLabel,
  nameError,
  audience,
  setAudience,
  selectedCategory,
  setSelectedCategory,
  hasCleanHall,
  setHasCleanHall,
  hasMaskStock,
  setHasMaskStock,
  customNote,
  onCustomNoteChange,
  generating,
  onGenerateAi,
}: {
  lang: PreferredLanguage;
  communityName: string;
  setCommunityName: (v: string) => void;
  locationLabel: string;
  setLocationLabel: (v: string) => void;
  nameError?: string;
  audience: AdvisoryAudience;
  setAudience: (v: AdvisoryAudience) => void;
  selectedCategory: AqiCategory;
  setSelectedCategory: (v: AqiCategory) => void;
  hasCleanHall: boolean;
  setHasCleanHall: (v: boolean) => void;
  hasMaskStock: boolean;
  setHasMaskStock: (v: boolean) => void;
  customNote: string;
  onCustomNoteChange: (v: string) => void;
  generating: boolean;
  onGenerateAi?: () => void;
}): React.ReactElement {
  const c = BUILDER_COPY[lang];
  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      aria-label={c.formLabel}
      className="space-y-4 rounded-panel border border-border-subtle bg-surface-secondary p-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label={c.nameLabel}
          value={communityName}
          onChange={(e) => setCommunityName(e.target.value)}
          error={nameError}
          required
        />
        <Input
          label={c.areaLabel}
          value={locationLabel}
          onChange={(e) => setLocationLabel(e.target.value)}
          helperText={c.areaHint}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label={c.audienceLabel}
          value={audience}
          onValueChange={(v) => setAudience(v as AdvisoryAudience)}
          options={AUDIENCE_OPTIONS.map((o) => ({ value: o.value, label: o[lang] }))}
        />
        <Select
          label={c.aqiLabel}
          value={selectedCategory}
          onValueChange={(v) => setSelectedCategory(v as AqiCategory)}
          options={CATEGORY_OPTIONS.map((o) => ({ value: o.value, label: o[lang] }))}
        />
      </div>
      <AdvisoryResourceToggles
        hasCleanHall={hasCleanHall}
        hasMaskStock={hasMaskStock}
        onCleanHallChange={setHasCleanHall}
        onMaskStockChange={setHasMaskStock}
        isHindi={lang === 'hi'}
      />
      <Input
        label={c.noteLabel}
        value={customNote}
        onChange={(e) => onCustomNoteChange(e.target.value)}
        placeholder={c.notePlaceholder}
      />
      {onGenerateAi && (
        <div>
          <Button
            variant="secondary"
            size="md"
            isLoading={generating}
            disabled={Boolean(nameError)}
            onClick={onGenerateAi}
          >
            <Sparkles className="h-4 w-4 text-teal" aria-hidden="true" />
            <span>{c.refineBtn}</span>
          </Button>
        </div>
      )}
    </form>
  );
}

export function CommunityAdvisoryBuilder({
  defaultLocationLabel = 'Sector 50, Noida',
  currentAqi,
  aqiCategory,
  grapStage,
  nextSafeWindow,
  onGenerateAi,
  lang = 'en',
  className,
}: CommunityAdvisoryBuilderProps): React.ReactElement {
  const c = BUILDER_COPY[lang];
  const [communityName, setCommunityName] = React.useState('Green Valley RWA');
  const [locationLabel, setLocationLabel] = React.useState(defaultLocationLabel);
  const [audience, setAudience] = React.useState<AdvisoryAudience>('families');
  const [selectedCategory, setSelectedCategory] =
    React.useState<AqiCategory>(aqiCategory);
  const [hasCleanHall, setHasCleanHall] = React.useState(true);
  const [hasMaskStock, setHasMaskStock] = React.useState(false);
  const [customNote, setCustomNote] = React.useState('');
  const [aiAdvisory, setAiAdvisory] = React.useState<CommunityAdvisory | null>(null);
  const [generating, setGenerating] = React.useState(false);

  const nameError = !communityName.trim() ? c.nameRequired : undefined;
  const availableResources = buildCommunityResources(
    hasCleanHall,
    hasMaskStock,
    lang === 'hi',
  );
  const advisory =
    aiAdvisory ??
    buildDeterministicAdvisory({
      communityName: communityName.trim() || 'Community Notice',
      locationLabel: locationLabel.trim() || defaultLocationLabel,
      audience,
      currentAqi,
      aqiCategory: selectedCategory,
      grapStage,
      nextSafeWindow,
      availableResources,
      customNote: customNote.trim() || undefined,
      lang,
    });

  const handleGenerateAi = async (): Promise<void> => {
    if (!onGenerateAi || nameError) return;
    setGenerating(true);
    try {
      setAiAdvisory(
        await onGenerateAi({
          communityName: communityName.trim(),
          locationLabel: locationLabel.trim() || defaultLocationLabel,
          audience,
          availableResources,
          customNote: customNote.trim() || undefined,
        }),
      );
    } catch {
      setAiAdvisory(null);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      <AdvisoryBuilderFields
        lang={lang}
        communityName={communityName}
        setCommunityName={setCommunityName}
        locationLabel={locationLabel}
        setLocationLabel={setLocationLabel}
        nameError={nameError}
        audience={audience}
        setAudience={setAudience}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        hasCleanHall={hasCleanHall}
        setHasCleanHall={setHasCleanHall}
        hasMaskStock={hasMaskStock}
        setHasMaskStock={setHasMaskStock}
        customNote={customNote}
        onCustomNoteChange={(v) => {
          setCustomNote(v);
          setAiAdvisory(null);
        }}
        generating={generating}
        onGenerateAi={
          onGenerateAi
            ? () => {
                void handleGenerateAi();
              }
            : undefined
        }
      />
      <AdvisoryPreview advisory={advisory} lang={lang} />
    </div>
  );
}
