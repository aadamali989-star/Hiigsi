import { useCallback, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';
import {
  DifficultyLevel,
  FitnessGoal,
  UserProfile,
  WorkoutMode,
} from '../types/workout';

const LOCAL_SESSION_KEY = 'hiigsi_local_session_v1';
const LOCAL_ACCOUNTS_KEY = 'hiigsi_local_accounts_v1';
const ADMIN_EMAIL = 'aadamali989@gmail.com';

interface LocalAccountRecord {
  username: string;
  passwordHash: string;
  profile: UserProfile;
}

function normalizeEmailFromName(nameOrEmail: string): {
  email: string;
  username: string;
} {
  const trimmed = nameOrEmail.trim();
  if (trimmed.includes('@')) {
    const [prefix] = trimmed.split('@');
    return {
      email: trimmed.toLowerCase(),
      username: (prefix || 'member').toLowerCase().replace(/[^a-z0-9._-]/g, ''),
    };
  }
  const slug = trimmed
    .toLowerCase()
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._-]/g, '');
  const safeSlug = slug.length >= 2 ? slug : `user${Date.now().toString().slice(-4)}`;
  return {
    email: `${safeSlug}@hiigsi.app`,
    username: safeSlug,
  };
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}::${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(`${salt}:${password}`);
}

function readLocalAccounts(): LocalAccountRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalAccounts(accounts: LocalAccountRecord[]) {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

function readLocalSession(): UserProfile | null {
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

function writeLocalSession(profile: UserProfile | null) {
  try {
    if (!profile) localStorage.removeItem(LOCAL_SESSION_KEY);
    else localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

function buildDefaultProfile(params: {
  uid: string;
  username: string;
  displayName: string;
  email?: string;
  role?: 'user' | 'admin';
  fitnessLevel?: DifficultyLevel;
  goal?: FitnessGoal;
  preferredMode?: WorkoutMode;
}): UserProfile {
  const now = new Date().toISOString();
  const isOwnerAdmin =
    params.email?.toLowerCase() === ADMIN_EMAIL || params.role === 'admin';
  return {
    uid: params.uid,
    username: params.username.slice(0, 40),
    displayName: params.displayName.slice(0, 80) || params.username,
    email: params.email,
    role: isOwnerAdmin ? 'admin' : 'user',
    fitnessLevel: params.fitnessLevel ?? 'Beginner',
    goal: params.goal ?? 'Build Muscle',
    preferredMode: params.preferredMode ?? 'home',
    weeklyGoal: 4,
    bio: '',
    createdAt: now,
    updatedAt: now,
  };
}

export function useAuth() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState<'firebase' | 'local'>('firebase');
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);

  const hydrateFirebaseProfile = useCallback(async (user: User) => {
    const ref = doc(db, 'users', user.uid);
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const loaded = snap.data() as UserProfile;
        setProfile(loaded);
        setAuthMode('firebase');
        return loaded;
      }
      const fallbackName =
        user.displayName || user.email?.split('@')[0] || 'Athlete';
      const username = (user.email?.split('@')[0] || fallbackName)
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, '');
      const created = buildDefaultProfile({
        uid: user.uid,
        username: username.length >= 2 ? username : 'athlete',
        displayName: fallbackName,
        email: user.email ?? undefined,
        role: user.email?.toLowerCase() === ADMIN_EMAIL ? 'admin' : 'user',
      });
      await setDoc(ref, created);
      setProfile(created);
      setAuthMode('firebase');
      return created;
    } catch {
      const fallbackName =
        user.displayName || user.email?.split('@')[0] || 'Athlete';
      const fallback = buildDefaultProfile({
        uid: user.uid,
        username: fallbackName.toLowerCase().replace(/[^a-z0-9._-]/g, '') || 'athlete',
        displayName: fallbackName,
        email: user.email ?? undefined,
        role: user.email?.toLowerCase() === ADMIN_EMAIL ? 'admin' : 'user',
      });
      setProfile(fallback);
      setAuthMode('firebase');
      return fallback;
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await hydrateFirebaseProfile(user);
      } else {
        const local = readLocalSession();
        if (local) {
          setProfile(local);
          setAuthMode('local');
        } else {
          setProfile(null);
        }
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [hydrateFirebaseProfile]);

  const signInWithNamePassword = useCallback(
    async (
      nameOrEmail: string,
      password: string,
      options?: { asAdminPortal?: boolean }
    ): Promise<{ ok: boolean; error?: string; role?: 'user' | 'admin' }> => {
      const cleanName = nameOrEmail.trim();
      if (cleanName.length < 2) {
        return { ok: false, error: 'Please enter your name or email.' };
      }
      if (password.length < 4) {
        return { ok: false, error: 'Password must be at least 4 characters.' };
      }

      const { email, username } = normalizeEmailFromName(cleanName);

      // 1. Try Firebase Auth first (requires >= 6 char passwords)
      if (password.length >= 6) {
        try {
          const cred = await signInWithEmailAndPassword(auth, email, password);
          const loaded = await hydrateFirebaseProfile(cred.user);
          writeLocalSession(null);
          return { ok: true, role: loaded.role };
        } catch (err: unknown) {
          const code =
            (err as { code?: string })?.code ?? '';
          if (
            code === 'auth/wrong-password' ||
            code === 'auth/invalid-credential' ||
            code === 'auth/user-not-found'
          ) {
            // Also check local fallback accounts if user signed up locally earlier
            const accounts = readLocalAccounts();
            const match = accounts.find(
              (a) =>
                a.username === username ||
                a.profile.email?.toLowerCase() === email
            );
            if (match) {
              const hashed = await hashPassword(password, match.username);
              if (hashed === match.passwordHash) {
                writeLocalSession(match.profile);
                setProfile(match.profile);
                setAuthMode('local');
                return { ok: true, role: match.profile.role };
              }
            }
            return {
              ok: false,
              error: 'Invalid name/email or password. Check credentials or create an account.',
            };
          }
          // If email/password provider is disabled in Firebase Console, fall through to local account store
          if (code !== 'auth/operation-not-allowed') {
            return {
              ok: false,
              error: 'Could not sign in right now. Please try again.',
            };
          }
        }
      }

      // 2. Local account fallback (for environments where Email/Password provider is disabled)
      const accounts = readLocalAccounts();
      const match = accounts.find(
        (a) =>
          a.username === username ||
          a.profile.displayName.toLowerCase() === cleanName.toLowerCase() ||
          a.profile.email?.toLowerCase() === email
      );
      if (match) {
        const hashed = await hashPassword(password, match.username);
        if (hashed !== match.passwordHash) {
          return { ok: false, error: 'Incorrect password. Please try again.' };
        }
        const resolved =
          options?.asAdminPortal && match.profile.role !== 'admin'
            ? match.profile
            : match.profile;
        writeLocalSession(resolved);
        setProfile(resolved);
        setAuthMode('local');
        return { ok: true, role: resolved.role };
      }

      return {
        ok: false,
        error: 'Account not found. Switch to Create Account to register.',
      };
    },
    [hydrateFirebaseProfile]
  );

  const registerWithNamePassword = useCallback(
    async (params: {
      name: string;
      password: string;
      fitnessLevel: DifficultyLevel;
      goal: FitnessGoal;
      preferredMode: WorkoutMode;
      asAdmin?: boolean;
    }): Promise<{ ok: boolean; error?: string; role?: 'user' | 'admin' }> => {
      const cleanName = params.name.trim();
      if (cleanName.length < 2) {
        return { ok: false, error: 'Please enter a name (at least 2 characters).' };
      }
      if (params.password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }

      const { email, username } = normalizeEmailFromName(cleanName);
      const displayName = cleanName.includes('@')
        ? cleanName.split('@')[0]
        : cleanName;

      // Try Firebase Auth first
      try {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email,
          params.password
        );
        await updateProfile(cred.user, { displayName });
        const created = buildDefaultProfile({
          uid: cred.user.uid,
          username,
          displayName,
          email,
          role: email === ADMIN_EMAIL ? 'admin' : 'user',
          fitnessLevel: params.fitnessLevel,
          goal: params.goal,
          preferredMode: params.preferredMode,
        });
        await setDoc(doc(db, 'users', cred.user.uid), created);
        writeLocalSession(null);
        setProfile(created);
        setAuthMode('firebase');
        return { ok: true, role: created.role };
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code ?? '';
        if (code === 'auth/email-already-in-use') {
          return {
            ok: false,
            error: 'That name is already registered. Please sign in instead.',
          };
        }
        if (code === 'auth/weak-password') {
          return {
            ok: false,
            error: 'Password is too weak. Use at least 6 characters.',
          };
        }
        // Fallback to local salted SHA-256 account if Email/Password provider isn't enabled
        if (code === 'auth/operation-not-allowed' || !code) {
          const accounts = readLocalAccounts();
          if (accounts.some((a) => a.username === username)) {
            return {
              ok: false,
              error: 'That name is already registered. Please sign in instead.',
            };
          }
          const isFirstAdmin =
            params.asAdmin && !accounts.some((a) => a.profile.role === 'admin');
          const created = buildDefaultProfile({
            uid: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            username,
            displayName,
            email,
            role:
              email === ADMIN_EMAIL || isFirstAdmin || username === 'admin'
                ? 'admin'
                : 'user',
            fitnessLevel: params.fitnessLevel,
            goal: params.goal,
            preferredMode: params.preferredMode,
          });
          const passwordHash = await hashPassword(params.password, username);
          writeLocalAccounts([...accounts, { username, passwordHash, profile: created }]);
          writeLocalSession(created);
          setProfile(created);
          setAuthMode('local');
          return { ok: true, role: created.role };
        }
        return {
          ok: false,
          error: 'Unable to create account right now. Try Google Sign-In or try again.',
        };
      }
    },
    []
  );

  const signInWithGoogle = useCallback(async (): Promise<{
    ok: boolean;
    error?: string;
    role?: 'user' | 'admin';
  }> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const loaded = await hydrateFirebaseProfile(cred.user);
      writeLocalSession(null);
      return { ok: true, role: loaded.role };
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user') {
        return { ok: false, error: 'Sign-in cancelled.' };
      }
      return {
        ok: false,
        error: 'Google sign-in unavailable here. Use Name & Password above.',
      };
    }
  }, [hydrateFirebaseProfile]);

  const logout = useCallback(async () => {
    writeLocalSession(null);
    setProfile(null);
    setAllUsers([]);
    if (auth.currentUser) {
      try {
        await signOut(auth);
      } catch {
        // ignore
      }
    }
  }, []);

  const updateUserProfile = useCallback(
    async (
      patch: Partial<
        Pick<
          UserProfile,
          | 'displayName'
          | 'fitnessLevel'
          | 'goal'
          | 'preferredMode'
          | 'weeklyGoal'
          | 'heightCm'
          | 'weightKg'
          | 'age'
          | 'bio'
        >
      >
    ) => {
      if (!profile) return;
      const updated: UserProfile = {
        ...profile,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      setProfile(updated);

      if (authMode === 'firebase' && auth.currentUser) {
        try {
          if (patch.displayName) {
            await updateProfile(auth.currentUser, {
              displayName: patch.displayName,
            });
          }
          await updateDoc(doc(db, 'users', profile.uid), {
            ...patch,
            updatedAt: updated.updatedAt,
          });
        } catch {
          // keep optimistic local state
        }
      } else {
        writeLocalSession(updated);
        const accounts = readLocalAccounts().map((acc) =>
          acc.profile.uid === profile.uid ? { ...acc, profile: updated } : acc
        );
        writeLocalAccounts(accounts);
      }
    },
    [profile, authMode]
  );

  const loadAllUsers = useCallback(async () => {
    if (!profile || profile.role !== 'admin') return;
    if (authMode === 'firebase' && auth.currentUser) {
      try {
        const snap = await getDocs(queryUsersLimit());
        const list = snap.docs.map((d) => d.data() as UserProfile);
        setAllUsers(list);
        return;
      } catch {
        // fallback below
      }
    }
    const localList = readLocalAccounts().map((a) => a.profile);
    if (!localList.some((u) => u.uid === profile.uid)) {
      localList.unshift(profile);
    }
    setAllUsers(localList);
  }, [profile, authMode]);

  return {
    firebaseUser,
    profile,
    authReady,
    authMode,
    isAdmin: profile?.role === 'admin',
    allUsers,
    loadAllUsers,
    signInWithNamePassword,
    registerWithNamePassword,
    signInWithGoogle,
    updateUserProfile,
    logout,
  };
}

function queryUsersLimit() {
  return query(collection(db, 'users'), limit(100));
}
