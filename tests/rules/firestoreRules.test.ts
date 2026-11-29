import fs from 'node:fs';
import path from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { afterAll, beforeAll, describe, it } from 'vitest';

const EMULATOR_AVAILABLE = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

describe.runIf(EMULATOR_AVAILABLE)(
  'Firestore security rules (@firebase/rules-unit-testing)',
  () => {
    let testEnv: RulesTestEnvironment;

    beforeAll(async () => {
      const rules = fs.readFileSync(
        path.resolve(process.cwd(), 'firestore.rules'),
        'utf8',
      );
      const [host, portRaw] = (
        process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080'
      ).split(':');
      testEnv = await initializeTestEnvironment({
        projectId: 'aarogyaair-test',
        firestore: {
          rules,
          host: host || '127.0.0.1',
          port: Number(portRaw || 8080),
        },
      });
    });

    afterAll(async () => {
      await testEnv.cleanup();
    });

    it('denies unauthenticated access and cross-user reads/writes', async () => {
      await testEnv.withSecurityRulesDisabled(async (ctx) => {
        await setDoc(doc(ctx.firestore(), 'users/alice'), { uid: 'alice', role: 'user' });
      });

      const anonDb = testEnv.unauthenticatedContext().firestore();
      await assertFails(getDoc(doc(anonDb, 'users/alice')));

      const bobDb = testEnv.authenticatedContext('bob').firestore();
      await assertFails(getDoc(doc(bobDb, 'users/alice')));
      await assertFails(
        setDoc(doc(bobDb, 'users/alice'), { uid: 'alice', role: 'user' }),
      );

      const aliceDb = testEnv.authenticatedContext('alice').firestore();
      await assertSucceeds(getDoc(doc(aliceDb, 'users/alice')));
      await assertFails(
        setDoc(doc(aliceDb, 'users/alice'), { uid: 'alice', role: 'admin' }),
      );
    });

    it('isolates institution documents to authorized members and blocks privilege escalation', async () => {
      await testEnv.withSecurityRulesDisabled(async (ctx) => {
        const db = ctx.firestore();
        await setDoc(doc(db, 'institutions/inst_1'), {
          ownerUid: 'principal_1',
          name: 'Demo School',
        });
        await setDoc(doc(db, 'institutions/inst_1/members/principal_1'), {
          role: 'owner',
        });
        await setDoc(doc(db, 'institutions/inst_1/members/viewer_1'), { role: 'member' });
      });

      const outsiderDb = testEnv.authenticatedContext('stranger').firestore();
      await assertFails(getDoc(doc(outsiderDb, 'institutions/inst_1')));

      const viewerDb = testEnv.authenticatedContext('viewer_1').firestore();
      await assertSucceeds(getDoc(doc(viewerDb, 'institutions/inst_1')));
      await assertFails(
        setDoc(doc(viewerDb, 'institutions/inst_1/advisories/adv_1'), {
          text: 'Unauthorized notice',
        }),
      );
      await assertFails(
        setDoc(doc(viewerDb, 'institutions/inst_1/members/viewer_1'), { role: 'admin' }),
      );
    });
  },
);
