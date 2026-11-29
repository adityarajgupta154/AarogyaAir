import { randomUUID } from 'node:crypto';
import type { SavedScenario } from '../../src/types/scenarios.js';

export interface ScenarioRepository {
  save(input: Omit<SavedScenario, 'id' | 'createdAt'>): SavedScenario;
  listByOwner(ownerUid: string): SavedScenario[];
  findById(id: string): SavedScenario | undefined;
  delete(id: string): boolean;
  deleteByOwner(ownerUid: string): number;
}

export class InMemoryScenarioStore implements ScenarioRepository {
  private readonly store = new Map<string, SavedScenario>();

  save(input: Omit<SavedScenario, 'id' | 'createdAt'>): SavedScenario {
    const item: SavedScenario = {
      ...input,
      id: `scn_${randomUUID().slice(0, 10)}`,
      createdAt: new Date().toISOString(),
    };
    this.store.set(item.id, item);
    return item;
  }

  listByOwner(ownerUid: string): SavedScenario[] {
    const list: SavedScenario[] = [];
    for (const item of this.store.values()) {
      if (item.ownerUid === ownerUid) list.push(item);
    }
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  findById(id: string): SavedScenario | undefined {
    return this.store.get(id);
  }

  delete(id: string): boolean {
    return this.store.delete(id);
  }

  deleteByOwner(ownerUid: string): number {
    let removed = 0;
    for (const [id, item] of this.store.entries()) {
      if (item.ownerUid === ownerUid) {
        this.store.delete(id);
        removed += 1;
      }
    }
    return removed;
  }
}

export const defaultScenarioStore = new InMemoryScenarioStore();
