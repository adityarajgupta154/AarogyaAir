import { randomUUID } from 'node:crypto';
import type { HouseholdProfile } from '../../src/types/household.js';

export interface ProfileRepository {
  create(input: Omit<HouseholdProfile, 'id' | 'createdAt'>): HouseholdProfile;
  findById(id: string): HouseholdProfile | undefined;
  delete(id: string): boolean;
}

export class InMemoryProfileStore implements ProfileRepository {
  private readonly store = new Map<string, HouseholdProfile>();

  create(input: Omit<HouseholdProfile, 'id' | 'createdAt'>): HouseholdProfile {
    const profile: HouseholdProfile = {
      ...input,
      id: `prof_${randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    this.store.set(profile.id, profile);
    return profile;
  }

  findById(id: string): HouseholdProfile | undefined {
    return this.store.get(id);
  }

  delete(id: string): boolean {
    return this.store.delete(id);
  }
}

export const defaultProfileStore = new InMemoryProfileStore();
