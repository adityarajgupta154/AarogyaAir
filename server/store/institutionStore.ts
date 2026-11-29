import { randomUUID } from 'node:crypto';
import type {
  InstitutionMember,
  InstitutionProfile,
  InstitutionRole,
} from '../../src/types/institution.js';
import type { CommunityAdvisory } from '../../src/types/recommendation.js';

export interface InstitutionRecord {
  profile: InstitutionProfile;
  members: Map<string, InstitutionMember>;
  advisories: CommunityAdvisory[];
}

export interface InstitutionRepository {
  create(input: {
    name: string;
    locationLabel: string;
    latitude: number;
    longitude: number;
    type: InstitutionProfile['type'];
    operatingHours: string;
    contactInfo?: string;
    ownerUid: string;
    ownerDisplayLabel?: string;
  }): InstitutionRecord;
  findById(id: string): InstitutionRecord | undefined;
  listForMember(uid: string): InstitutionRecord[];
  upsertMember(
    institutionId: string,
    member: { uid: string; displayLabel: string; role: InstitutionRole },
  ): InstitutionMember | undefined;
  addAdvisory(institutionId: string, advisory: CommunityAdvisory): void;
  removeUserReferences(uid: string): number;
}

export class InMemoryInstitutionStore implements InstitutionRepository {
  private readonly store = new Map<string, InstitutionRecord>();

  create(input: {
    name: string;
    locationLabel: string;
    latitude: number;
    longitude: number;
    type: InstitutionProfile['type'];
    operatingHours: string;
    contactInfo?: string;
    ownerUid: string;
    ownerDisplayLabel?: string;
  }): InstitutionRecord {
    const id = `inst_${randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const profile: InstitutionProfile = {
      id,
      name: input.name,
      locationLabel: input.locationLabel,
      latitude: input.latitude,
      longitude: input.longitude,
      type: input.type,
      operatingHours: input.operatingHours,
      contactInfo: input.contactInfo,
      ownerUid: input.ownerUid,
      createdAt: now,
    };

    const members = new Map<string, InstitutionMember>();
    members.set(input.ownerUid, {
      uid: input.ownerUid,
      displayLabel: input.ownerDisplayLabel ?? 'Institution Owner',
      role: 'owner',
      addedAt: now,
    });

    const record: InstitutionRecord = {
      profile,
      members,
      advisories: [],
    };
    this.store.set(id, record);
    return record;
  }

  findById(id: string): InstitutionRecord | undefined {
    return this.store.get(id);
  }

  listForMember(uid: string): InstitutionRecord[] {
    const out: InstitutionRecord[] = [];
    for (const rec of this.store.values()) {
      if (rec.members.has(uid)) {
        out.push(rec);
      }
    }
    return out.sort((a, b) => b.profile.createdAt.localeCompare(a.profile.createdAt));
  }

  upsertMember(
    institutionId: string,
    member: { uid: string; displayLabel: string; role: InstitutionRole },
  ): InstitutionMember | undefined {
    const rec = this.store.get(institutionId);
    if (!rec) return undefined;
    const saved: InstitutionMember = {
      uid: member.uid,
      displayLabel: member.displayLabel,
      role: member.role,
      addedAt: new Date().toISOString(),
    };
    rec.members.set(member.uid, saved);
    return saved;
  }

  addAdvisory(institutionId: string, advisory: CommunityAdvisory): void {
    const rec = this.store.get(institutionId);
    if (!rec) return;
    rec.advisories.unshift(advisory);
  }

  removeUserReferences(uid: string): number {
    let touched = 0;
    for (const rec of this.store.values()) {
      if (rec.members.delete(uid)) {
        touched += 1;
      }
    }
    return touched;
  }
}

export const defaultInstitutionStore = new InMemoryInstitutionStore();
