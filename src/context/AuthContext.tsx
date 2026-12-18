import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  OWNER_EMAILS,
  testConnection,
} from '../lib/firebase';

export class AdminAuthError extends Error {
  code: 'unauthorized' | 'email-unverified';
  constructor(code: 'unauthorized' | 'email-unverified', message: string) {
    super(message);
    this.name = 'AdminAuthError';
    this.code = code;
  }
}

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  checkingAdmin: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  sendVerificationForOwner: (email: string, password: string) => Promise<void>;
  resetAdminPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function checkIsAuthorizedAdmin(targetUser: User): Promise<{
  allowed: boolean;
  unverifiedOwner: boolean;
}> {
  const email = targetUser.email?.toLowerCase().trim() ?? '';
  const inOwnerList = OWNER_EMAILS.has(email);

  if (targetUser.emailVerified && inOwnerList) {
    return { allowed: true, unverifiedOwner: false };
  }

  try {
    const adminSnap = await getDoc(doc(db, 'admins', targetUser.uid));
    if (adminSnap.exists()) {
      return { allowed: true, unverifiedOwner: false };
    }
  } catch {
    // Fall through to strict deny.
  }

  return { allowed: false, unverifiedOwner: inOwnerList && !targetUser.emailVerified };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const checkSeqRef = useRef(0);

  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      const seq = ++checkSeqRef.current;

      if (!nextUser) {
        setUser(null);
        setIsAdmin(false);
        setCheckingAdmin(false);
        setAuthReady(true);
        return;
      }

      setUser(nextUser);
      setCheckingAdmin(true);

      const result = await checkIsAuthorizedAdmin(nextUser);
      if (seq !== checkSeqRef.current) return;

      setIsAdmin(result.allowed);
      setCheckingAdmin(false);
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const finalizeSignIn = useCallback(async (signedUser: User, providerLabel: string) => {
    const seq = ++checkSeqRef.current;
    const { allowed, unverifiedOwner } = await checkIsAuthorizedAdmin(signedUser);

    if (seq !== checkSeqRef.current) return;

    if (!allowed) {
      await signOut(auth);
      setUser(null);
      setIsAdmin(false);
      setCheckingAdmin(false);
      setAuthReady(true);

      if (unverifiedOwner) {
        throw new AdminAuthError(
          'email-unverified',
          'Your owner email address is not verified yet. Click "Send verification email" below, open the link in your inbox, and sign in again (or add your account UID under the admins collection in Firestore).'
        );
      }

      throw new AdminAuthError(
        'unauthorized',
        `Access denied. This ${providerLabel} account is not authorized to access the ANU Technologies Admin Dashboard.`
      );
    }

    setUser(signedUser);
    setIsAdmin(true);
    setCheckingAdmin(false);
    setAuthReady(true);
  }, []);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      await finalizeSignIn(credential.user, 'email');
    },
    [finalizeSignIn]
  );

  const loginWithGoogle = useCallback(async () => {
    const credential = await signInWithPopup(auth, googleProvider);
    await finalizeSignIn(credential.user, 'Google');
  }, [finalizeSignIn]);

  const sendVerificationForOwner = useCallback(
    async (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (!OWNER_EMAILS.has(normalized)) {
        throw new AdminAuthError(
          'unauthorized',
          'Only authorized institute owner accounts can request verification here.'
        );
      }
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      try {
        if (!credential.user.emailVerified) {
          await sendEmailVerification(credential.user);
        }
      } finally {
        await signOut(auth);
        setUser(null);
        setIsAdmin(false);
        setCheckingAdmin(false);
        setAuthReady(true);
      }
    },
    []
  );

  const resetAdminPassword = useCallback(async (email: string) => {
    const clean = email.trim();
    if (!clean) {
      throw new Error('Please enter your admin email address first.');
    }
    await sendPasswordResetEmail(auth, clean);
  }, []);

  const logout = useCallback(async () => {
    checkSeqRef.current += 1;
    await signOut(auth);
    setUser(null);
    setIsAdmin(false);
    setCheckingAdmin(false);
    setAuthReady(true);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        checkingAdmin,
        loginWithEmail,
        loginWithGoogle,
        sendVerificationForOwner,
        resetAdminPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
