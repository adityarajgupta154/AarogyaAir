import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

export interface FirebaseEnvValues {
  VITE_FIREBASE_API_KEY?: string;
  VITE_FIREBASE_AUTH_DOMAIN?: string;
  VITE_FIREBASE_PROJECT_ID?: string;
  VITE_FIREBASE_STORAGE_BUCKET?: string;
  VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  VITE_FIREBASE_APP_ID?: string;
  VITE_FIREBASE_VAPID_KEY?: string;
  VITE_FIREBASE_ENABLE_GOOGLE?: string;
}

function readEnv(): FirebaseEnvValues {
  // Works both in Vite browser runtime and Vitest Node test runner.
  const metaEnv = (import.meta as unknown as { env?: FirebaseEnvValues }).env ?? {};
  const procEnv =
    typeof process !== 'undefined' ? (process.env as FirebaseEnvValues) : {};

  return {
    VITE_FIREBASE_API_KEY: metaEnv.VITE_FIREBASE_API_KEY ?? procEnv.VITE_FIREBASE_API_KEY,
    VITE_FIREBASE_AUTH_DOMAIN:
      metaEnv.VITE_FIREBASE_AUTH_DOMAIN ?? procEnv.VITE_FIREBASE_AUTH_DOMAIN,
    VITE_FIREBASE_PROJECT_ID:
      metaEnv.VITE_FIREBASE_PROJECT_ID ?? procEnv.VITE_FIREBASE_PROJECT_ID,
    VITE_FIREBASE_STORAGE_BUCKET:
      metaEnv.VITE_FIREBASE_STORAGE_BUCKET ?? procEnv.VITE_FIREBASE_STORAGE_BUCKET,
    VITE_FIREBASE_MESSAGING_SENDER_ID:
      metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID ??
      procEnv.VITE_FIREBASE_MESSAGING_SENDER_ID,
    VITE_FIREBASE_APP_ID: metaEnv.VITE_FIREBASE_APP_ID ?? procEnv.VITE_FIREBASE_APP_ID,
    VITE_FIREBASE_VAPID_KEY:
      metaEnv.VITE_FIREBASE_VAPID_KEY ?? procEnv.VITE_FIREBASE_VAPID_KEY,
    VITE_FIREBASE_ENABLE_GOOGLE:
      metaEnv.VITE_FIREBASE_ENABLE_GOOGLE ?? procEnv.VITE_FIREBASE_ENABLE_GOOGLE,
  };
}

export function isFirebaseConfigured(env: FirebaseEnvValues = readEnv()): boolean {
  return Boolean(
    env.VITE_FIREBASE_API_KEY?.trim() &&
    env.VITE_FIREBASE_PROJECT_ID?.trim() &&
    env.VITE_FIREBASE_APP_ID?.trim(),
  );
}

export function isGoogleSignInEnabled(env: FirebaseEnvValues = readEnv()): boolean {
  return (
    isFirebaseConfigured(env) &&
    env.VITE_FIREBASE_ENABLE_GOOGLE?.trim().toLowerCase() === 'true'
  );
}

export function getFirebaseVapidKey(
  env: FirebaseEnvValues = readEnv(),
): string | undefined {
  const key = env.VITE_FIREBASE_VAPID_KEY?.trim();
  return key ? key : undefined;
}

export function getFirebasePublicMeta(env: FirebaseEnvValues = readEnv()): {
  configured: boolean;
  projectId: string | undefined;
  authDomain: string | undefined;
} {
  return {
    configured: isFirebaseConfigured(env),
    projectId: env.VITE_FIREBASE_PROJECT_ID?.trim() || undefined,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || undefined,
  };
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseApp(env: FirebaseEnvValues = readEnv()): FirebaseApp | null {
  if (cachedApp) return cachedApp;

  const apiKey = env.VITE_FIREBASE_API_KEY?.trim();
  const projectId = env.VITE_FIREBASE_PROJECT_ID?.trim();
  const appId = env.VITE_FIREBASE_APP_ID?.trim();
  if (!apiKey || !projectId || !appId) {
    return null;
  }

  if (getApps().length > 0) {
    cachedApp = getApp();
    return cachedApp;
  }

  cachedApp = initializeApp({
    apiKey,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
    projectId,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET?.trim(),
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim(),
    appId,
  });
  return cachedApp;
}

export function getFirebaseAuth(): Auth | null {
  if (cachedAuth) return cachedAuth;
  const app = getFirebaseApp();
  if (!app) return null;
  cachedAuth = getAuth(app);
  return cachedAuth;
}

export function getFirebaseDb(): Firestore | null {
  if (cachedDb) return cachedDb;
  const app = getFirebaseApp();
  if (!app) return null;
  cachedDb = getFirestore(app);
  return cachedDb;
}

/** Test-only reset helper for deterministic singleton verification. */
export function resetFirebaseSingletonsForTest(): void {
  cachedApp = null;
  cachedAuth = null;
  cachedDb = null;
}
