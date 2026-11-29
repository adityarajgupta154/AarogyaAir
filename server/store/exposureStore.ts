import { randomUUID } from 'node:crypto';
import type { ActivityRecord } from '../../src/types/exposure.js';

export type CreateActivityInput = Omit<ActivityRecord, 'id' | 'createdAt' | 'updatedAt'>;

export interface ExposureRepository {
  create(input: CreateActivityInput): ActivityRecord;
  findById(id: string): ActivityRecord | undefined;
  listByOwner(ownerUid: string, date?: string): ActivityRecord[];
  update(
    id: string,
    patch: Partial<
      Pick<
        ActivityRecord,
        | 'category'
        | 'environment'
        | 'date'
        | 'startTime'
        | 'durationMinutes'
        | 'locationArea'
        | 'aqiAtTime'
        | 'pm25AtTime'
        | 'protectionActions'
        | 'notes'
      >
    >,
  ): ActivityRecord | undefined;
  delete(id: string): boolean;
  deleteByOwner(ownerUid: string): number;
}

export class InMemoryExposureStore implements ExposureRepository {
  private readonly records = new Map<string, ActivityRecord>();

  create(input: CreateActivityInput): ActivityRecord {
    const now = new Date().toISOString();
    const record: ActivityRecord = {
      ...input,
      id: `act_${randomUUID().slice(0, 10)}`,
      createdAt: now,
      updatedAt: now,
    };
    this.records.set(record.id, record);
    return record;
  }

  findById(id: string): ActivityRecord | undefined {
    return this.records.get(id);
  }

  listByOwner(ownerUid: string, date?: string): ActivityRecord[] {
    const items: ActivityRecord[] = [];
    for (const record of this.records.values()) {
      if (record.ownerUid !== ownerUid) continue;
      if (date && record.date !== date) continue;
      items.push(record);
    }
    return items.sort((a, b) =>
      `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`),
    );
  }

  update(
    id: string,
    patch: Partial<
      Pick<
        ActivityRecord,
        | 'category'
        | 'environment'
        | 'date'
        | 'startTime'
        | 'durationMinutes'
        | 'locationArea'
        | 'aqiAtTime'
        | 'pm25AtTime'
        | 'protectionActions'
        | 'notes'
      >
    >,
  ): ActivityRecord | undefined {
    const existing = this.records.get(id);
    if (!existing) return undefined;
    const updated: ActivityRecord = {
      ...existing,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.records.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.records.delete(id);
  }

  deleteByOwner(ownerUid: string): number {
    let removed = 0;
    for (const [id, record] of this.records.entries()) {
      if (record.ownerUid === ownerUid) {
        this.records.delete(id);
        removed += 1;
      }
    }
    return removed;
  }
}

export const defaultExposureStore = new InMemoryExposureStore();
