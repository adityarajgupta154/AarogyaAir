import * as React from 'react';
import { useToast } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import {
  addInstitutionMember,
  createInstitution,
  createInstitutionAdvisory,
  fetchInstitutionDashboard,
  listMyInstitutions,
} from '@/lib/api';
import type {
  InstitutionDashboardData,
  InstitutionProfile,
  InstitutionRole,
  InstitutionType,
} from '@/types';

export interface InstitutionListItem {
  institution: InstitutionProfile;
  callerRole: InstitutionRole;
  memberCount: number;
  advisoryCount: number;
}

export interface SchoolModeState {
  institutions: InstitutionListItem[];
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  dashboard: InstitutionDashboardData | null;
  showCreateForm: boolean;
  setShowCreateForm: React.Dispatch<React.SetStateAction<boolean>>;
  name: string;
  setName: (val: string) => void;
  locationLabel: string;
  setLocationLabel: (val: string) => void;
  instType: InstitutionType;
  setInstType: (val: InstitutionType) => void;
  operatingHours: string;
  setOperatingHours: (val: string) => void;
  contactInfo: string;
  setContactInfo: (val: string) => void;
  creating: boolean;
  advisoryNote: string;
  setAdvisoryNote: (val: string) => void;
  issuingAdvisory: boolean;
  memberUid: string;
  setMemberUid: (val: string) => void;
  memberLabel: string;
  setMemberLabel: (val: string) => void;
  memberRole: InstitutionRole;
  setMemberRole: (val: InstitutionRole) => void;
  canManage: boolean;
  canPublish: boolean;
  handleCreate: (e: React.FormEvent) => Promise<void>;
  handleIssueAdvisory: (e: React.FormEvent) => Promise<void>;
  handleAddMember: (e: React.FormEvent) => Promise<void>;
}

function useSchoolFormFields(defaultLocation: string) {
  const [name, setName] = React.useState('');
  const [locationLabel, setLocationLabel] = React.useState(defaultLocation);
  const [instType, setInstType] = React.useState<InstitutionType>('secondary_school');
  const [operatingHours, setOperatingHours] = React.useState('07:30 – 14:00');
  const [contactInfo, setContactInfo] = React.useState('');
  const [creating, setCreating] = React.useState(false);
  const [advisoryNote, setAdvisoryNote] = React.useState('');
  const [issuingAdvisory, setIssuingAdvisory] = React.useState(false);
  const [memberUid, setMemberUid] = React.useState('');
  const [memberLabel, setMemberLabel] = React.useState('');
  const [memberRole, setMemberRole] = React.useState<InstitutionRole>('coordinator');

  return {
    name,
    setName,
    locationLabel,
    setLocationLabel,
    instType,
    setInstType,
    operatingHours,
    setOperatingHours,
    contactInfo,
    setContactInfo,
    creating,
    setCreating,
    advisoryNote,
    setAdvisoryNote,
    issuingAdvisory,
    setIssuingAdvisory,
    memberUid,
    setMemberUid,
    memberLabel,
    setMemberLabel,
    memberRole,
    setMemberRole,
  };
}

async function submitCreateInstitution(
  f: ReturnType<typeof useSchoolFormFields>,
  location?: { latitude: number; longitude: number },
): Promise<string> {
  const created = await createInstitution({
    name: f.name.trim(),
    locationLabel: f.locationLabel.trim() || 'New Delhi',
    latitude: location?.latitude ?? 28.59,
    longitude: location?.longitude ?? 77.05,
    type: f.instType,
    operatingHours: f.operatingHours.trim() || '08:00 – 14:00',
    contactInfo: f.contactInfo.trim() || undefined,
  });
  f.setName('');
  f.setContactInfo('');
  return created.id;
}

/** Manages school/institution profiles, RBAC member assignments, and parent advisories. */
export function useSchoolMode(): SchoolModeState {
  const { profile, lang } = useProfile();
  const { notify } = useToast();

  const [institutions, setInstitutions] = React.useState<InstitutionListItem[]>([]);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [dashboard, setDashboard] = React.useState<InstitutionDashboardData | null>(null);
  const [showCreateForm, setShowCreateForm] = React.useState(false);
  const f = useSchoolFormFields(profile?.location.label ?? 'Dwarka, New Delhi');

  const refreshInstitutions = React.useCallback(async () => {
    try {
      const list = await listMyInstitutions();
      setInstitutions(list);
      const firstId = list[0]?.institution.id;
      if (firstId && !selectedId) setSelectedId(firstId);
    } catch {
      /* ignore */
    }
  }, [selectedId]);

  const loadDashboard = React.useCallback(
    async (id: string) => {
      try {
        setDashboard(await fetchInstitutionDashboard(id, lang));
      } catch {
        setDashboard(null);
      }
    },
    [lang],
  );

  React.useEffect(() => {
    void refreshInstitutions();
  }, [refreshInstitutions]);
  React.useEffect(() => {
    if (selectedId) void loadDashboard(selectedId);
  }, [selectedId, loadDashboard]);

  const handleCreate = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (f.name.trim().length < 2) return;
    f.setCreating(true);
    try {
      const createdId = await submitCreateInstitution(f, profile?.location);
      setShowCreateForm(false);
      setSelectedId(createdId);
      await refreshInstitutions();
      notify({
        title: lang === 'hi' ? 'संस्थान बनाया गया' : 'Institution created',
        variant: 'success',
      });
    } catch {
      notify({ title: 'Unable to create institution.', variant: 'error' });
    } finally {
      f.setCreating(false);
    }
  };

  const handleIssueAdvisory = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!selectedId) return;
    f.setIssuingAdvisory(true);
    try {
      await createInstitutionAdvisory(selectedId, {
        customNote: f.advisoryNote.trim() || undefined,
        availableResources: ['HEPA clean-air sickbay', 'Indoor assembly hall'],
        lang,
      });
      f.setAdvisoryNote('');
      await loadDashboard(selectedId);
      notify({
        title:
          lang === 'hi'
            ? 'अभिभावक सलाह तैयार हो गई'
            : 'Parent advisory published to history',
        variant: 'success',
      });
    } catch {
      notify({
        title: 'Unable to issue advisory (check role or AQ connection).',
        variant: 'error',
      });
    } finally {
      f.setIssuingAdvisory(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!selectedId || !f.memberUid.trim() || !f.memberLabel.trim()) return;
    try {
      await addInstitutionMember(selectedId, {
        memberUid: f.memberUid.trim(),
        displayLabel: f.memberLabel.trim(),
        role: f.memberRole,
      });
      f.setMemberUid('');
      f.setMemberLabel('');
      await loadDashboard(selectedId);
      notify({ title: 'Authorized member updated', variant: 'success' });
    } catch {
      notify({ title: 'Role update blocked or invalid.', variant: 'error' });
    }
  };

  const canManage =
    dashboard?.callerRole === 'owner' || dashboard?.callerRole === 'admin';
  const canPublish = canManage || dashboard?.callerRole === 'coordinator';
  return {
    institutions,
    selectedId,
    setSelectedId,
    dashboard,
    showCreateForm,
    setShowCreateForm,
    ...f,
    canManage,
    canPublish,
    handleCreate,
    handleIssueAdvisory,
    handleAddMember,
  };
}
