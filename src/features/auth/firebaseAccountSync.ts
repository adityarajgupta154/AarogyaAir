import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase';

const USER_SUBCOLLECTIONS = [
  'profiles',
  'activities',
  'preferences',
  'alerts',
  'scenarios',
] as const;

export async function syncUserDocumentToFirestore(
  user: User,
  isNewAccount: boolean,
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;

  try {
    await setDoc(
      doc(db, 'users', user.uid),
      {
        uid: user.uid,
        email: user.email ?? null,
        role: 'user',
        ...(isNewAccount
          ? { preferredLanguage: 'en', createdAt: serverTimestamp() }
          : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch {
    // Non-blocking sync: account authentication still succeeds even before Firestore rules publish.
  }
}

export async function purgeUserFirestoreData(uid: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;

  for (const sub of USER_SUBCOLLECTIONS) {
    try {
      const snap = await getDocs(collection(db, 'users', uid, sub));
      await Promise.all(snap.docs.map((entry) => deleteDoc(entry.ref)));
    } catch {
      // Ignore absent subcollections or offline cache errors during account purge.
    }
  }

  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch {
    // Proceed cleanly to Firebase Auth deletion.
  }
}
