import { describe, expect, it } from 'vitest';
import {
  getFirebaseApp,
  getFirebasePublicMeta,
  isFirebaseConfigured,
  isGoogleSignInEnabled,
  resetFirebaseSingletonsForTest,
} from '../../src/lib/firebase.js';

describe('Firebase modular singleton & environment configuration', () => {
  it('treats missing VITE_FIREBASE_API_KEY as unconfigured and never uses hardcoded secrets', () => {
    resetFirebaseSingletonsForTest();
    expect(
      isFirebaseConfigured({
        VITE_FIREBASE_API_KEY: '',
        VITE_FIREBASE_PROJECT_ID: 'aarogyaair-8e41a',
        VITE_FIREBASE_APP_ID: '1:855851436874:web:8287948806cdd0cd0f4fb3',
      }),
    ).toBe(false);

    expect(
      getFirebasePublicMeta({
        VITE_FIREBASE_API_KEY: '',
        VITE_FIREBASE_PROJECT_ID: 'aarogyaair-8e41a',
        VITE_FIREBASE_AUTH_DOMAIN: 'aarogyaair-8e41a.firebaseapp.com',
      }),
    ).toEqual({
      configured: false,
      projectId: 'aarogyaair-8e41a',
      authDomain: 'aarogyaair-8e41a.firebaseapp.com',
    });

    expect(
      getFirebaseApp({
        VITE_FIREBASE_API_KEY: '',
        VITE_FIREBASE_PROJECT_ID: 'aarogyaair-8e41a',
      }),
    ).toBeNull();
  });

  it('requires explicit opt-in flag before exposing Google sign-in', () => {
    const base = {
      VITE_FIREBASE_API_KEY: 'test-key-placeholder',
      VITE_FIREBASE_PROJECT_ID: 'aarogyaair-8e41a',
      VITE_FIREBASE_APP_ID: '1:855851436874:web:8287948806cdd0cd0f4fb3',
    };
    expect(isGoogleSignInEnabled(base)).toBe(false);
    expect(isGoogleSignInEnabled({ ...base, VITE_FIREBASE_ENABLE_GOOGLE: 'true' })).toBe(
      true,
    );
  });
});
