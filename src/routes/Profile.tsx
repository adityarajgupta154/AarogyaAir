import * as React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { HouseholdMemberCard } from '@/components/household/HouseholdMemberCard';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Modal,
  Select,
  Toggle,
  useToast,
} from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import type {
  AgeGroup,
  HealthSensitivity,
  HouseholdMember,
  OutdoorExposure,
} from '@/types';

const SENSITIVITY_OPTIONS: Array<{ value: HealthSensitivity; en: string; hi: string }> = [
  { value: 'asthma', en: 'Asthma', hi: 'अस्थमा' },
  { value: 'copd', en: 'COPD', hi: 'COPD' },
  { value: 'heart_condition', en: 'Heart condition', hi: 'हृदय रोग' },
  { value: 'pregnancy', en: 'Pregnancy', hi: 'गर्भावस्था' },
  { value: 'allergies', en: 'Allergies', hi: 'एलर्जी' },
  { value: 'none', en: 'None', hi: 'कोई नहीं' },
];

export default function ProfilePage(): React.ReactElement {
  const { profile, lang, saveProfile, deleteProfile } = useProfile();
  const { notify } = useToast();

  const [members, setMembers] = React.useState<HouseholdMember[]>(
    profile?.members ?? [
      {
        id: 'm_1',
        ageGroup: 'adult',
        sensitivity: ['none'],
        outdoorExposure: 'medium',
      },
    ],
  );
  const [schoolOrWorkTime, setSchoolOrWorkTime] = React.useState(
    profile?.schoolOrWorkTime ?? '08:00',
  );
  const [hepaPurifier, setHepaPurifier] = React.useState(
    profile?.availableResources.hepaPurifier ?? false,
  );
  const [n95Masks, setN95Masks] = React.useState(
    profile?.availableResources.n95Masks ?? true,
  );
  const [car, setCar] = React.useState(profile?.availableResources.car ?? false);
  const [publicTransportAccess, setPublicTransportAccess] = React.useState(
    profile?.availableResources.publicTransportAccess ?? true,
  );
  const [consentGiven, setConsentGiven] = React.useState(
    profile?.consentGiven ?? false,
  );
  const [saving, setSaving] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  // Add/Edit member modal state
  const [memberModalOpen, setMemberModalOpen] = React.useState(false);
  const [editingMemberId, setEditingMemberId] = React.useState<string | null>(null);
  const [draftAge, setDraftAge] = React.useState<AgeGroup>('child');
  const [draftExposure, setDraftExposure] =
    React.useState<OutdoorExposure>('medium');
  const [draftSensitivities, setDraftSensitivities] = React.useState<
    HealthSensitivity[]
  >(['none']);

  const [deleteModalOpen, setDeleteModalOpen] = React.useState(false);

  const openAddMember = (): void => {
    setEditingMemberId(null);
    setDraftAge('child');
    setDraftExposure('medium');
    setDraftSensitivities(['none']);
    setMemberModalOpen(true);
  };

  const openEditMember = (member: HouseholdMember): void => {
    setEditingMemberId(member.id);
    setDraftAge(member.ageGroup);
    setDraftExposure(member.outdoorExposure);
    setDraftSensitivities(member.sensitivity);
    setMemberModalOpen(true);
  };

  const toggleSensitivity = (value: HealthSensitivity): void => {
    if (value === 'none') {
      setDraftSensitivities(['none']);
      return;
    }
    setDraftSensitivities((prev) => {
      const withoutNone = prev.filter((item) => item !== 'none');
      const exists = withoutNone.includes(value);
      const next = exists
        ? withoutNone.filter((item) => item !== value)
        : [...withoutNone, value];
      return next.length > 0 ? next : ['none'];
    });
  };

  const saveMemberDraft = (): void => {
    if (editingMemberId) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === editingMemberId
            ? {
                ...m,
                ageGroup: draftAge,
                sensitivity: draftSensitivities,
                outdoorExposure: draftExposure,
              }
            : m,
        ),
      );
    } else {
      setMembers((prev) => [
        ...prev,
        {
          id: `m_${Date.now().toString(36)}`,
          ageGroup: draftAge,
          sensitivity: draftSensitivities,
          outdoorExposure: draftExposure,
        },
      ]);
    }
    setMemberModalOpen(false);
  };

  const handleSaveProfile = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!consentGiven) {
      setErrorMsg(
        lang === 'hi'
          ? 'स्वास्थ्य-संबंधी संवेदनशीलता डेटा सहेजने से पहले सहमति आवश्यक है।'
          : 'Please confirm explicit consent before storing health-related sensitivity categories.',
      );
      return;
    }
    if (members.length === 0) {
      setErrorMsg(
        lang === 'hi'
          ? 'कम से कम एक परिवार सदस्य जोड़ें।'
          : 'Add at least one household member.',
      );
      return;
    }
    setErrorMsg(null);
    setSaving(true);
    await saveProfile({
      location: profile?.location ?? {
        label: 'Dwarka, New Delhi',
        latitude: 28.59,
        longitude: 77.05,
      },
      members,
      schoolOrWorkTime: schoolOrWorkTime || undefined,
      availableResources: {
        hepaPurifier,
        n95Masks,
        car,
        publicTransportAccess,
      },
      preferredLanguage: lang,
      consentGiven: true,
    });
    setSaving(false);
    notify({
      title: lang === 'hi' ? 'प्रोफ़ाइल सहेजी गई' : 'Household profile saved',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            {lang === 'hi' ? 'परिवार जोखिम प्रोफ़ाइल' : 'Household Risk Profile'}
          </h1>
          <p className="text-sm text-text-secondary">
            {lang === 'hi'
              ? 'कोई नाम या सटीक पता आवश्यक नहीं — केवल आयु वर्ग और संवेदनशीलता श्रेणियाँ।'
              : 'No names or medical records needed — only non-identifying sensitivity categories.'}
          </p>
        </div>

        <Button variant="primary" size="md" onClick={openAddMember}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{lang === 'hi' ? 'सदस्य जोड़ें' : 'Add member'}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((member, index) => (
          <HouseholdMemberCard
            key={member.id}
            member={member}
            label={`${lang === 'hi' ? 'सदस्य' : 'Member'} ${index + 1}`}
            onEdit={openEditMember}
            onRemove={(id) =>
              setMembers((prev) =>
                prev.length > 1 ? prev.filter((m) => m.id !== id) : prev,
              )
            }
            lang={lang}
          />
        ))}
      </div>

      <form
        onSubmit={(e) => {
          void handleSaveProfile(e);
        }}
        className="space-y-5"
      >
        <Card surface="secondary">
          <CardHeader>
            <CardTitle>
              {lang === 'hi' ? 'दैनिक समय और उपलब्ध संसाधन' : 'Schedule & Available Resources'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-w-xs">
              <Input
                label={
                  lang === 'hi'
                    ? 'स्कूल या कार्यालय जाने का समय'
                    : 'School or work departure time'
                }
                type="time"
                value={schoolOrWorkTime}
                onChange={(e) => setSchoolOrWorkTime(e.target.value)}
              />
            </div>

            <div className="divide-y divide-border-subtle">
              <Toggle
                label={lang === 'hi' ? 'HEPA एयर प्यूरीफ़ायर उपलब्ध है' : 'HEPA air purifier available'}
                checked={hepaPurifier}
                onCheckedChange={setHepaPurifier}
                className="py-2.5"
              />
              <Toggle
                label={lang === 'hi' ? 'N95 मास्क उपलब्ध हैं' : 'Well-fitting N95 masks available'}
                checked={n95Masks}
                onCheckedChange={setN95Masks}
                className="py-2.5"
              />
              <Toggle
                label={lang === 'hi' ? 'कार उपलब्ध है' : 'Enclosed car access'}
                checked={car}
                onCheckedChange={setCar}
                className="py-2.5"
              />
              <Toggle
                label={lang === 'hi' ? 'मेट्रो / बस की सुविधा उपलब्ध है' : 'Metro or public transit access'}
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
              label={
                lang === 'hi'
                  ? 'मैं स्वास्थ्य-संबंधी संवेदनशीलता श्रेणियाँ सहेजने की सहमति देता/देती हूँ'
                  : 'I consent to storing household sensitivity categories for plan personalization'
              }
              description={
                lang === 'hi'
                  ? 'व्यक्तिगत नाम, फ़ोन नंबर या मेडिकल इतिहास कभी भी AI को नहीं भेजे जाते।'
                  : 'Personal names, addresses, and phone numbers are never collected or sent to the AI model.'
              }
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
                {lang === 'hi' ? 'प्रोफ़ाइल सहेजें' : 'Save household profile'}
              </Button>

              {profile && (
                <Button
                  type="button"
                  variant="danger"
                  size="md"
                  onClick={() => setDeleteModalOpen(true)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'प्रोफ़ाइल हटाएँ' : 'Delete profile'}</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Add/Edit member dialog */}
      <Modal
        open={memberModalOpen}
        onOpenChange={setMemberModalOpen}
        title={
          editingMemberId
            ? lang === 'hi'
              ? 'सदस्य संपादित करें'
              : 'Edit household member'
            : lang === 'hi'
              ? 'नया सदस्य जोड़ें'
              : 'Add household member'
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setMemberModalOpen(false)}>
              {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button variant="primary" onClick={saveMemberDraft}>
              {lang === 'hi' ? 'जोड़ें / सहेजें' : 'Save member'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label={lang === 'hi' ? 'आयु वर्ग' : 'Age group'}
            value={draftAge}
            onValueChange={(v) => setDraftAge(v as AgeGroup)}
            options={[
              { value: 'child', label: lang === 'hi' ? 'बच्चा' : 'Child' },
              { value: 'adult', label: lang === 'hi' ? 'वयस्क' : 'Adult' },
              { value: 'older_adult', label: lang === 'hi' ? 'वरिष्ठ नागरिक' : 'Older adult' },
            ]}
          />

          <Select
            label={lang === 'hi' ? 'बाहरी संपर्क स्तर' : 'Daily outdoor exposure'}
            value={draftExposure}
            onValueChange={(v) => setDraftExposure(v as OutdoorExposure)}
            options={[
              { value: 'low', label: lang === 'hi' ? 'कम (अधिकतर अंदर)' : 'Low (mostly indoors)' },
              { value: 'medium', label: lang === 'hi' ? 'मध्यम (आना-जाना)' : 'Medium (commute / errands)' },
              { value: 'high', label: lang === 'hi' ? 'अधिक (बाहरी काम/खेल)' : 'High (outdoor work / play)' },
            ]}
          />

          <div>
            <p className="mb-2 text-sm font-medium text-text-primary">
              {lang === 'hi' ? 'संवेदनशीलता श्रेणियाँ' : 'Sensitivity categories'}
            </p>
            <div className="flex flex-wrap gap-2">
              {SENSITIVITY_OPTIONS.map((opt) => {
                const active = draftSensitivities.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleSensitivity(opt.value)}
                    className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-teal bg-teal-surface text-teal'
                        : 'border-border-default bg-surface-secondary text-text-secondary hover:border-border-strong'
                    }`}
                  >
                    {opt[lang]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete confirmation dialog */}
      <Modal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title={lang === 'hi' ? 'प्रोफ़ाइल हटाएँ?' : 'Delete household profile?'}
        description={
          lang === 'hi'
            ? 'यह आपकी सभी सहेजी गई पारिवारिक प्राथमिकताएँ और संवेदनशीलता डेटा हटा देगा।'
            : 'This permanently removes your saved household members and sensitivity preferences.'
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>
              {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                void deleteProfile().then(() => {
                  setDeleteModalOpen(false);
                  notify({
                    title: lang === 'hi' ? 'प्रोफ़ाइल हटाई गई' : 'Profile deleted',
                    variant: 'info',
                  });
                });
              }}
            >
              {lang === 'hi' ? 'हटाएँ' : 'Confirm delete'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-text-secondary">
          {lang === 'hi'
            ? 'आप किसी भी समय नई प्रोफ़ाइल बना सकते हैं।'
            : 'You can create a new profile or reload the demo anytime.'}
        </p>
      </Modal>
    </div>
  );
}
