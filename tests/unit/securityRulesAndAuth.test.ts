import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Firebase Firestore and Storage Security Rules verification', () => {
  const rootDir = process.cwd();
  const firestoreRules = fs.readFileSync(path.join(rootDir, 'firestore.rules'), 'utf8');
  const storageRules = fs.readFileSync(path.join(rootDir, 'storage.rules'), 'utf8');

  it('enforces deny-by-default and strict uid isolation in firestore.rules', () => {
    expect(firestoreRules).toContain('match /{document=**}');
    expect(firestoreRules).toContain('allow read, write: if false;');
    expect(firestoreRules).toContain('request.auth.uid == uid');
    expect(firestoreRules).toContain("request.resource.data.role == 'user'");
    expect(firestoreRules).toContain(
      "hasInstitutionRole(institutionId, ['owner', 'admin'])",
    );
    expect(firestoreRules).toContain("resource.data.role != 'owner'");
  });

  it('enforces deny-by-default, ownership, file size limits, and safe types in storage.rules', () => {
    expect(storageRules).toContain('match /{allPaths=**}');
    expect(storageRules).toContain('allow read, write: if false;');
    expect(storageRules).toContain('request.auth.uid == uid');
    expect(storageRules).toContain('request.resource.size <=');
    expect(storageRules).toContain('text/plain');
    expect(storageRules).toContain('application/pdf');
  });
});
