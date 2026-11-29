import * as React from 'react';
import { Plus } from 'lucide-react';
import { HouseholdMemberCard } from '@/components/household/HouseholdMemberCard';
import { Button, Modal, useToast } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { MemberModal } from '@/features/profile/MemberModal';
import {
  PROFILE_COPY,
  ResourcesAndConsentForm,
} from '@/features/profile/ResourcesConsentForm';
import type {
  AgeGroup,
  HealthSensitivity,
  HouseholdMember,
  OutdoorExposure,
} from '@/types';

const DEFAULT_MEMBER: HouseholdMember = {
  id: 'm_1',
  ageGroup: 'adult',
  sensitivity: ['none'],
  outdoorExposure: 'medium',
};

function useMemberDraftState(initialMembers: HouseholdMember[]) {
  const [members, setMembers] = React.useState<HouseholdMember[]>(initialMembers);
  const [memberModalOpen, setMemberModalOpen] = React.useState(false);
  const [editingMemberId, setEditingMemberId] = React.useState<string | null>(null);
  const [draftAge, setDraftAge] = React.useState<AgeGroup>('child');
  const [draftExposure, setDraftExposure] = React.useState<OutdoorExposure>('medium');
  const [draftSensitivities, setDraftSensitivities] = React.useState<HealthSensitivity[]>(
    ['none'],
  );

  const openAddMember = (): void => {
    setEditingMemberId(null);
    setDraftAge('child');
    setDraftExposure('medium');
    setDraftSensitivities(['none']);
    setMemberModalOpen(true);
  };
  const openEditMember = (m: HouseholdMember): void => {
    setEditingMemberId(m.id);
    setDraftAge(m.ageGroup);
    setDraftExposure(m.outdoorExposure);
    setDraftSensitivities(m.sensitivity);
    setMemberModalOpen(true);
  };
  const toggleSensitivity = (val: HealthSensitivity): void => {
    if (val === 'none') {
      setDraftSensitivities(['none']);
      return;
    }
    setDraftSensitivities((prev) => {
      const next = prev.filter((i) => i !== 'none');
      const res = next.includes(val) ? next.filter((i) => i !== val) : [...next, val];
      return res.length > 0 ? res : ['none'];
    });
  };
  const saveMemberDraft = (): void => {
    setMembers((prev) =>
      editingMemberId
        ? prev.map((m) =>
            m.id === editingMemberId
              ? {
                  ...m,
                  ageGroup: draftAge,
                  sensitivity: draftSensitivities,
                  outdoorExposure: draftExposure,
                }
              : m,
          )
        : [
            ...prev,
            {
              id: `m_${Date.now().toString(36)}`,
              ageGroup: draftAge,
              sensitivity: draftSensitivities,
              outdoorExposure: draftExposure,
            },
          ],
    );
    setMemberModalOpen(false);
  };
  return {
    members,
    setMembers,
    memberModalOpen,
    setMemberModalOpen,
    editingMemberId,
    draftAge,
    setDraftAge,
    draftExposure,
    setDraftExposure,
    draftSensitivities,
    openAddMember,
    openEditMember,
    toggleSensitivity,
    saveMemberDraft,
  };
}

function useProfileResourcesState(profile: ReturnType<typeof useProfile>['profile']) {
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
  const [consentGiven, setConsentGiven] = React.useState(profile?.consentGiven ?? false);
  return {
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
  };
}

function DeleteProfileModal({
  open,
  onOpenChange,
  copy,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  copy: (typeof PROFILE_COPY)['en' | 'hi'];
  onConfirm: () => void;
}): React.ReactElement {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={copy.delModalTitle}
      description={copy.delModalDesc}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {copy.cancel}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {copy.confirmDel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-text-secondary">{copy.delModalBody}</p>
    </Modal>
  );
}

export default function ProfilePage(): React.ReactElement {
  const { profile, lang, saveProfile, deleteProfile } = useProfile();
  const { notify } = useToast();
  const c = PROFILE_COPY[lang];
  const m = useMemberDraftState(profile?.members ?? [DEFAULT_MEMBER]);
  const r = useProfileResourcesState(profile);
  const [saving, setSaving] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = React.useState(false);

  const handleSaveProfile = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!r.consentGiven) {
      setErrorMsg(c.consentErr);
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
      members: m.members,
      schoolOrWorkTime: r.schoolOrWorkTime || undefined,
      availableResources: {
        hepaPurifier: r.hepaPurifier,
        n95Masks: r.n95Masks,
        car: r.car,
        publicTransportAccess: r.publicTransportAccess,
      },
      preferredLanguage: lang,
      consentGiven: true,
    });
    setSaving(false);
    notify({ title: c.savedToast, variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{c.title}</h1>
          <p className="text-sm text-text-secondary">{c.subtitle}</p>
        </div>
        <Button variant="primary" size="md" onClick={m.openAddMember}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{c.addMember}</span>
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {m.members.map((member, idx) => (
          <HouseholdMemberCard
            key={member.id}
            member={member}
            label={`${c.memberPrefix} ${idx + 1}`}
            onEdit={m.openEditMember}
            onRemove={(id) =>
              m.setMembers((prev) =>
                prev.length > 1 ? prev.filter((item) => item.id !== id) : prev,
              )
            }
            lang={lang}
          />
        ))}
      </div>
      <ResourcesAndConsentForm
        lang={lang}
        schoolOrWorkTime={r.schoolOrWorkTime}
        setSchoolOrWorkTime={r.setSchoolOrWorkTime}
        hepaPurifier={r.hepaPurifier}
        setHepaPurifier={r.setHepaPurifier}
        n95Masks={r.n95Masks}
        setN95Masks={r.setN95Masks}
        car={r.car}
        setCar={r.setCar}
        publicTransportAccess={r.publicTransportAccess}
        setPublicTransportAccess={r.setPublicTransportAccess}
        consentGiven={r.consentGiven}
        setConsentGiven={r.setConsentGiven}
        errorMsg={errorMsg}
        saving={saving}
        hasProfile={Boolean(profile)}
        onSubmit={handleSaveProfile}
        onOpenDelete={() => setDeleteModalOpen(true)}
      />
      <MemberModal
        open={m.memberModalOpen}
        onOpenChange={m.setMemberModalOpen}
        editingMemberId={m.editingMemberId}
        draftAge={m.draftAge}
        draftExposure={m.draftExposure}
        draftSensitivities={m.draftSensitivities}
        onAgeChange={m.setDraftAge}
        onExposureChange={m.setDraftExposure}
        onToggleSensitivity={m.toggleSensitivity}
        onSave={m.saveMemberDraft}
        lang={lang}
      />
      <DeleteProfileModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        copy={c}
        onConfirm={() => {
          void deleteProfile().then(() => {
            setDeleteModalOpen(false);
            notify({ title: c.delToast, variant: 'info' });
          });
        }}
      />
    </div>
  );
}
