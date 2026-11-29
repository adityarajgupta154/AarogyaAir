import * as React from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { deleteServerAccountData } from '@/lib/apiCore';
import {
  getFirebaseAuth,
  isFirebaseConfigured,
  isGoogleSignInEnabled,
} from '@/lib/firebase';
import {
  purgeUserFirestoreData,
  syncUserDocumentToFirestore,
} from '@/features/auth/firebaseAccountSync';

const DEMO_SESSION_KEY = 'aarogyaair_demo_mode_v1';
const DEMO_CLIENT_ID_KEY = 'aarogyaair_demo_client_id_v1';

export interface AuthUserSummary {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface AuthContextValue {
  user: AuthUserSummary | null;
  loading: boolean;
  isConfigured: boolean;
  googleEnabled: boolean;
  isDemoSession: boolean;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  deleteAccount: (currentPassword: string) => Promise<void>;
  enterDemoMode: () => void;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

function ensureDemoClientId(): string {
  try {
    const existing = localStorage.getItem(DEMO_CLIENT_ID_KEY);
    if (existing) return existing;
    const created = `ses_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(DEMO_CLIENT_ID_KEY, created);
    return created;
  } catch {
    return 'ses_fallback';
  }
}

export function getDemoClientSessionId(): string {
  return ensureDemoClientId();
}

function readDemoFlag(): boolean {
  try {
    return localStorage.getItem(DEMO_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

function mapFirebaseUser(user: User | null): AuthUserSummary | null {
  if (!user) return null;
  return { uid: user.uid, email: user.email, displayName: user.displayName };
}

let activeTokenProvider: () => Promise<string | null> = async () => null;

export async function getActiveAuthToken(): Promise<string | null> {
  return activeTokenProvider();
}

function useAuthMutations(
  firebaseUser: User | null,
  googleEnabled: boolean,
  setIsDemoSession: React.Dispatch<React.SetStateAction<boolean>>,
) {
  const enterDemoMode = React.useCallback(() => {
    setIsDemoSession(true);
    try {
      localStorage.setItem(DEMO_SESSION_KEY, 'true');
      ensureDemoClientId();
    } catch {
      // Ignore restricted storage
    }
  }, [setIsDemoSession]);

  const signUp = React.useCallback(async (email: string, password: string) => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error('Firebase authentication is not configured yet.');
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await syncUserDocumentToFirestore(cred.user, true);
  }, []);

  const signIn = React.useCallback(async (email: string, password: string) => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error('Firebase authentication is not configured yet.');
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signInWithGoogle = React.useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth || !googleEnabled) throw new Error('Google sign-in is not enabled.');
    const cred = await signInWithPopup(auth, new GoogleAuthProvider());
    await syncUserDocumentToFirestore(cred.user, false);
  }, [googleEnabled]);

  const logout = React.useCallback(async () => {
    setIsDemoSession(false);
    try {
      localStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // Ignore restricted storage
    }
    const auth = getFirebaseAuth();
    if (auth?.currentUser) await signOut(auth);
  }, [setIsDemoSession]);

  const resetPassword = React.useCallback(async (email: string) => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error('Firebase authentication is not configured yet.');
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const deleteAccount = React.useCallback(async (currentPassword: string) => {
    const auth = getFirebaseAuth();
    const current = auth?.currentUser;
    if (!auth || !current || !current.email) {
      throw new Error(
        'An active email/password session is required to delete the account.',
      );
    }
    const credential = EmailAuthProvider.credential(current.email, currentPassword);
    await reauthenticateWithCredential(current, credential);
    try {
      await deleteServerAccountData();
    } catch {
      // Proceed cleanly if API unavailable
    }
    await purgeUserFirestoreData(current.uid);
    await deleteUser(current);
  }, []);

  const getIdToken = React.useCallback(
    async (): Promise<string | null> => (firebaseUser ? firebaseUser.getIdToken() : null),
    [firebaseUser],
  );

  return {
    enterDemoMode,
    signUp,
    signIn,
    signInWithGoogle,
    logout,
    resetPassword,
    deleteAccount,
    getIdToken,
  };
}

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const configured = isFirebaseConfigured();
  const googleEnabled = isGoogleSignInEnabled();
  const [firebaseUser, setFirebaseUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState<boolean>(configured);
  const [isDemoSession, setIsDemoSession] = React.useState<boolean>(readDemoFlag);

  React.useEffect(() => {
    const auth = configured ? getFirebaseAuth() : null;
    if (!auth) {
      setLoading(false);
      return;
    }
    return onAuthStateChanged(auth, (nextUser) => {
      setFirebaseUser(nextUser);
      setLoading(false);
    });
  }, [configured]);

  React.useEffect(() => {
    activeTokenProvider = async () => {
      if (!firebaseUser) return null;
      try {
        return await firebaseUser.getIdToken();
      } catch {
        return null;
      }
    };
  }, [firebaseUser]);

  const mutations = useAuthMutations(firebaseUser, googleEnabled, setIsDemoSession);
  const userSummary = React.useMemo(() => mapFirebaseUser(firebaseUser), [firebaseUser]);

  return (
    <AuthContext.Provider
      value={{
        user: userSummary,
        loading,
        isConfigured: configured,
        googleEnabled,
        isDemoSession,
        ...mutations,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

const FALLBACK_AUTH: AuthContextValue = {
  user: null,
  loading: false,
  isConfigured: isFirebaseConfigured(),
  googleEnabled: isGoogleSignInEnabled(),
  isDemoSession: false,
  signUp: async () => undefined,
  signIn: async () => undefined,
  signInWithGoogle: async () => undefined,
  logout: async () => undefined,
  resetPassword: async () => undefined,
  deleteAccount: async () => undefined,
  enterDemoMode: () => undefined,
  getIdToken: async () => null,
};

export function useAuth(): AuthContextValue {
  return React.useContext(AuthContext) ?? FALLBACK_AUTH;
}
