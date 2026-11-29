import * as React from 'react';
import { Trash2 } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Toggle,
} from '@/components/ui';
import type { PreferredLanguage } from '@/types';

export const PROFILE_COPY = {
  en: {
    title: 'Household Risk Profile',
    subtitle:
      'No names or medical records needed — only non-identifying sensitivity categories.',
    addMember: 'Add member',
    memberPrefix: 'Member',
    resourcesTitle: 'Schedule & Available Resources',
    depTime: 'School or work departure time',
    hepa: 'HEPA air purifier available',
    n95: 'Well-fitting N95 masks available',
    car: 'Enclosed car access',
    transit: 'Metro or public transit access',
    consentLabel:
      'I consent to storing household sensitivity categories for plan personalization',
    consentDesc:
      'Personal names, addresses, and phone numbers are never collected or sent to the AI model.',
    consentErr:
      'Please confirm explicit consent before storing health-related sensitivity categories.',
    saveBtn: 'Save household profile',
    delBtn: 'Delete profile',
    savedToast: 'Household profile saved',
    delModalTitle: 'Delete household profile?',
    delModalDesc:
      'This permanently removes your saved household members and sensitivity preferences.',
    delModalBody: 'You can create a new profile or reload the demo anytime.',
    cancel: 'Cancel',
    confirmDel: 'Confirm delete',
    delToast: 'Profile deleted',
  },
  hi: {
    title: 'परिवार जोखिम प्रोफ़ाइल',
    subtitle: 'कोई नाम या सटीक पता आवश्यक नहीं — केवल आयु वर्ग और संवेदनशीलता श्रेणियाँ।',
    addMember: 'सदस्य जोड़ें',
    memberPrefix: 'सदस्य',
    resourcesTitle: 'दैनिक समय और उपलब्ध संसाधन',
    depTime: 'स्कूल या कार्यालय जाने का समय',
    hepa: 'HEPA एयर प्यूरीफ़ायर उपलब्ध है',
    n95: 'N95 मास्क उपलब्ध हैं',
    car: 'कार उपलब्ध है',
    transit: 'मेट्रो / बस की सुविधा उपलब्ध है',
    consentLabel: 'मैं स्वास्थ्य-संबंधी संवेदनशीलता श्रेणियाँ सहेजने की सहमति देता/देती हूँ',
    consentDesc: 'व्यक्तिगत नाम, फ़ोन नंबर या मेडिकल इतिहास कभी भी AI को नहीं भेजे जाते।',
    consentErr: 'स्वास्थ्य-संबंधी संवेदनशीलता डेटा सहेजने से पहले सहमति आवश्यक है।',
    saveBtn: 'प्रोफ़ाइल सहेजें',
    delBtn: 'प्रोफ़ाइल हटाएँ',
    savedToast: 'प्रोफ़ाइल सहेजी गई',
    delModalTitle: 'प्रोफ़ाइल हटाएँ?',
    delModalDesc: 'यह आपकी सभी सहेजी गई पारिवारिक प्राथमिकताएँ और संवेदनशीलता डेटा हटा देगा।',
    delModalBody: 'आप किसी भी समय नई प्रोफ़ाइल बना सकते हैं।',
    cancel: 'रद्द करें',
    confirmDel: 'हटाएँ',
    delToast: 'प्रोफ़ाइल हटाई गई',
  },
} as const;

export function ResourcesAndConsentForm({
  lang,
  schoolOrWorkTime,
  setSchoolOrWorkTime,
  hepaPurifier,
  setHepaPurifier,
  n95Masks,
  setN95Masks,
  car,
  setCar,
  publicTransportAccess,
  setPublicTransportAccess,
  consentGiven,
  setConsentGiven,
  errorMsg,
  saving,
  hasProfile,
  onSubmit,
  onOpenDelete,
}: {
  lang: PreferredLanguage;
  schoolOrWorkTime: string;
  setSchoolOrWorkTime: (v: string) => void;
  hepaPurifier: boolean;
  setHepaPurifier: (v: boolean) => void;
  n95Masks: boolean;
  setN95Masks: (v: boolean) => void;
  car: boolean;
  setCar: (v: boolean) => void;
  publicTransportAccess: boolean;
  setPublicTransportAccess: (v: boolean) => void;
  consentGiven: boolean;
  setConsentGiven: (v: boolean) => void;
  errorMsg: string | null;
  saving: boolean;
  hasProfile: boolean;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onOpenDelete: () => void;
}): React.ReactElement {
  const c = PROFILE_COPY[lang];
  return (
    <form
      onSubmit={(e) => {
        void onSubmit(e);
      }}
      className="space-y-5"
    >
      <Card surface="secondary">
        <CardHeader>
          <CardTitle>{c.resourcesTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-xs">
            <Input
              label={c.depTime}
              type="time"
              value={schoolOrWorkTime}
              onChange={(e) => setSchoolOrWorkTime(e.target.value)}
            />
          </div>
          <div className="divide-y divide-border-subtle">
            <Toggle
              label={c.hepa}
              checked={hepaPurifier}
              onCheckedChange={setHepaPurifier}
              className="py-2.5"
            />
            <Toggle
              label={c.n95}
              checked={n95Masks}
              onCheckedChange={setN95Masks}
              className="py-2.5"
            />
            <Toggle
              label={c.car}
              checked={car}
              onCheckedChange={setCar}
              className="py-2.5"
            />
            <Toggle
              label={c.transit}
              checked={publicTransportAccess}
              onCheckedChange={setPublicTransportAccess}
              className="py-2.5"
            />
          </div>
        </CardContent>
      </Card>
      <Card surface="secondary">
        <CardContent className="space-y-3 pt-5">
          <Toggle
            label={c.consentLabel}
            description={c.consentDesc}
            checked={consentGiven}
            onCheckedChange={setConsentGiven}
          />
          {errorMsg && (
            <p role="alert" className="text-xs font-medium text-severe">
              {errorMsg}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button type="submit" variant="primary" size="lg" isLoading={saving}>
              {c.saveBtn}
            </Button>
            {hasProfile && (
              <Button type="button" variant="danger" size="md" onClick={onOpenDelete}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>{c.delBtn}</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
