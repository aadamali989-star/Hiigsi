import { useCallback, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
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
import { auth, db } from '../firebase';
import {
  DifficultyLevel,
  FitnessGoal,
  UserProfile,
  WorkoutMode,
} from '../types/workout';

const LOCAL_SESSION_KEY = 'hiigsi_local_session_v1';
const LOCAL_MEMBERS_KEY = 'hiigsi_members_v1';
const LOCAL_ADMIN_KEY = 'hiigsi_single_admin_v1';
const LEGACY_ACCOUNTS_KEY = 'hiigsi_local_accounts_v1';

interface MemberAccountRecord {
  phoneDigits: string;
  profile: UserProfile;
}

interface AdminAccountRecord {
  username: string;
  passwordHash: string;
  salt: string;
  profile: UserProfile;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  role?: 'user' | 'admin';
}

function normalizePhoneDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

function slugifyUsername(name: string, fallbackSuffix = ''): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._-]/g, '');
  if (slug.length >= 2) return slug.slice(0, 40);
  return `user${fallbackSuffix || Date.now().toString().slice(-4)}`.slice(0, 40);
}

async function hashSecret(secret: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}::hiigsi::${secret}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(`${salt}:${secret}`);
}

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const buf = new Uint8Array(12);
    crypto.getRandomValues(buf);
    return Array.from(buf)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function readMembers(): MemberAccountRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_MEMBERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeMembers(records: MemberAccountRecord[]) {
  try {
    localStorage.setItem(LOCAL_MEMBERS_KEY, JSON.stringify(records));
  } catch {
    // ignore storage quota errors
  }
}

function readSingleAdmin(): AdminAccountRecord | null {
  try {
    const raw = localStorage.getItem(LOCAL_ADMIN_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AdminAccountRecord;
      if (parsed?.username && parsed?.passwordHash && parsed?.profile) {
        return parsed;
      }
    }
    // Check legacy accounts once in case an admin was already created earlier
    const legacyRaw = localStorage.getItem(LEGACY_ACCOUNTS_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Array<{
        username: string;
        passwordHash: string;
        profile: UserProfile;
      }>;
      const existingAdmin = Array.isArray(legacy)
        ? legacy.find((a) => a.profile?.role === 'admin')
        : undefined;
      if (existingAdmin) {
        return {
          username: existingAdmin.username.toLowerCase(),
          passwordHash: existingAdmin.passwordHash,
          salt: '', // empty salt signals legacy hash verification
          profile: existingAdmin.profile,
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

function writeSingleAdmin(record: AdminAccountRecord) {
  try {
    localStorage.setItem(LOCAL_ADMIN_KEY, JSON.stringify(record));
  } catch {
    // ignore storage quota errors
  }
}

async function verifyLegacyHash(password: string, username: string): Promise<string> {
  const data = new TextEncoder().encode(`${username}::${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(`${username}:${password}`);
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

function buildProfile(params: {
  uid: string;
  username: string;
  displayName: string;
  phone?: string;
  email?: string;
  role: 'user' | 'admin';
  fitnessLevel?: DifficultyLevel;
  goal?: FitnessGoal;
  preferredMode?: WorkoutMode;
}): UserProfile {
  const now = new Date().toISOString();
  return {
    uid: params.uid,
    username: params.username.slice(0, 40),
    displayName: params.displayName.slice(0, 80) || params.username,
    ...(params.phone ? { phone: params.phone.slice(0, 24) } : {}),
    ...(params.email ? { email: params.email } : {}),
    role: params.role,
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
  const [profile, setProfile] = useState<UserProfile | null>(() =>
    readLocalSession()
  );
  const [authReady, setAuthReady] = useState<boolean>(() => {
    if (readLocalSession() !== null) return true;
    return typeof navigator !== 'undefined' ? !navigator.onLine : false;
  });
  const [authMode, setAuthMode] = useState<'firebase' | 'local'>('local');
  const [adminExists, setAdminExists] = useState<boolean>(
    () => readSingleAdmin() !== null
  );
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
    } catch {
      // fallback below
    }
    const local = readLocalSession();
    if (local) {
      setProfile(local);
      setAuthMode('local');
      return local;
    }
    const fallbackName =
      user.displayName || user.email?.split('@')[0] || 'Athlete';
    const created = buildProfile({
      uid: user.uid,
      username: slugifyUsername(fallbackName),
      displayName: fallbackName,
      email: user.email ?? undefined,
      role: 'user',
    });
    setProfile(created);
    setAuthMode('firebase');
    return created;
  }, []);

  useEffect(() => {
    setAdminExists(readSingleAdmin() !== null);
    const safetyTimer = window.setTimeout(() => setAuthReady(true), 1000);
    const unsub = onAuthStateChanged(auth, async (user) => {
      window.clearTimeout(safetyTimer);
      setFirebaseUser(user);
      const local = readLocalSession();
      if (user) {
        await hydrateFirebaseProfile(user);
      } else if (local) {
        setProfile(local);
        setAuthMode('local');
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return () => {
      window.clearTimeout(safetyTimer);
      unsub();
    };
  }, [hydrateFirebaseProfile]);

  /**
   * Member sign in using ONLY Name and Phone Number.
   * Always signs in with role = 'user'.
   */
  const signInMember = useCallback(
    async (name: string, phone: string): Promise<AuthResult> => {
      const cleanName = name.trim();
      const phoneDigits = normalizePhoneDigits(phone);

      if (cleanName.length < 2) {
        return { ok: false, error: 'Please enter your name (at least 2 characters).' };
      }
      if (phoneDigits.length < 7 || phoneDigits.length > 15) {
        return { ok: false, error: 'Please enter a valid phone number (7–15 digits).' };
      }

      const members = readMembers();
      const match = members.find((m) => m.phoneDigits === phoneDigits);
      if (!match) {
        return {
          ok: false,
          error: 'No member found with that phone number. Create an account below.',
        };
      }

      const enteredLower = cleanName.toLowerCase();
      const storedNameLower = match.profile.displayName.trim().toLowerCase();
      const storedUserLower = match.profile.username.trim().toLowerCase();
      if (enteredLower !== storedNameLower && enteredLower !== storedUserLower) {
        return {
          ok: false,
          error: 'Name does not match this phone number. Check your details and try again.',
        };
      }

      const memberProfile: UserProfile = {
        ...match.profile,
        role: 'user',
        phone: match.profile.phone ?? phoneDigits,
      };
      writeLocalSession(memberProfile);
      setProfile(memberProfile);
      setAuthMode('local');
      return { ok: true, role: 'user' };
    },
    []
  );

  /**
   * Member registration using ONLY Name and Phone Number.
   * Always creates role = 'user' (never admin).
   */
  const registerMember = useCallback(
    async (params: {
      name: string;
      phone: string;
      fitnessLevel: DifficultyLevel;
      goal: FitnessGoal;
      preferredMode: WorkoutMode;
    }): Promise<AuthResult> => {
      const cleanName = params.name.trim();
      const phoneDigits = normalizePhoneDigits(params.phone);

      if (cleanName.length < 2) {
        return { ok: false, error: 'Please enter your name (at least 2 characters).' };
      }
      if (phoneDigits.length < 7 || phoneDigits.length > 15) {
        return { ok: false, error: 'Please enter a valid phone number (7–15 digits).' };
      }

      const members = readMembers();
      if (members.some((m) => m.phoneDigits === phoneDigits)) {
        return {
          ok: false,
          error: 'That phone number is already registered. Please sign in instead.',
        };
      }

      const username = slugifyUsername(cleanName, phoneDigits.slice(-4));
      const created = buildProfile({
        uid: `member-${phoneDigits}`,
        username,
        displayName: cleanName,
        phone: phoneDigits,
        role: 'user',
        fitnessLevel: params.fitnessLevel,
        goal: params.goal,
        preferredMode: params.preferredMode,
      });

      writeMembers([...members, { phoneDigits, profile: created }]);
      writeLocalSession(created);
      setProfile(created);
      setAuthMode('local');
      return { ok: true, role: 'user' };
    },
    []
  );

  /**
   * One-time setup for the SINGLE Admin account (unique name + password).
   * Permanently locked once one admin exists.
   */
  const registerSingleAdmin = useCallback(
    async (adminName: string, password: string): Promise<AuthResult> => {
      const existing = readSingleAdmin();
      if (existing) {
        setAdminExists(true);
        return {
          ok: false,
          error: 'An admin account already exists. Only one admin is allowed.',
        };
      }

      const cleanName = adminName.trim();
      if (cleanName.length < 3) {
        return {
          ok: false,
          error: 'Admin name must be at least 3 characters.',
        };
      }
      if (password.length < 6) {
        return {
          ok: false,
          error: 'Admin password must be at least 6 characters.',
        };
      }

      const username = slugifyUsername(cleanName);
      const adminEmail = cleanName.includes('@')
        ? cleanName.toLowerCase()
        : `${username}@admin.hiigsi.app`;

      const salt = generateSalt();
      const passwordHash = await hashSecret(password, salt);

      let uid = `admin-${Date.now()}`;
      let syncedFirebase = false;

      // Best-effort Firebase Auth registration if Email/Password is enabled
      try {
        const cred = await createUserWithEmailAndPassword(auth, adminEmail, password);
        await updateProfile(cred.user, { displayName: cleanName });
        uid = cred.user.uid;
        syncedFirebase = true;
      } catch {
        // Keep secure local salted SHA-256 admin credential when Firebase Email/Password isn't enabled
      }

      const created = buildProfile({
        uid,
        username,
        displayName: cleanName.includes('@') ? cleanName.split('@')[0] : cleanName,
        email: adminEmail,
        role: 'admin',
      });

      if (syncedFirebase) {
        try {
          await setDoc(doc(db, 'users', uid), created);
        } catch {
          // Firestore rule may restrict bootstrapped admin creation; local admin session still succeeds
        }
      }

      writeSingleAdmin({
        username: cleanName.toLowerCase(),
        passwordHash,
        salt,
        profile: created,
      });
      setAdminExists(true);
      writeLocalSession(created);
      setProfile(created);
      setAuthMode(syncedFirebase ? 'firebase' : 'local');
      return { ok: true, role: 'admin' };
    },
    []
  );

  /**
   * Sign in for the SINGLE Admin account using unique Admin Name + Password.
   */
  const signInAdmin = useCallback(
    async (adminName: string, password: string): Promise<AuthResult> => {
      const cleanName = adminName.trim();
      if (cleanName.length < 2) {
        return { ok: false, error: 'Please enter the unique admin name.' };
      }
      if (password.length < 4) {
        return { ok: false, error: 'Please enter the admin password.' };
      }

      const storedAdmin = readSingleAdmin();
      const enteredLower = cleanName.toLowerCase();
      const enteredSlug = slugifyUsername(cleanName);

      if (storedAdmin) {
        const nameMatches =
          enteredLower === storedAdmin.username.toLowerCase() ||
          enteredLower === storedAdmin.profile.displayName.toLowerCase() ||
          enteredSlug === storedAdmin.profile.username.toLowerCase() ||
          (storedAdmin.profile.email &&
            enteredLower === storedAdmin.profile.email.toLowerCase());

        if (!nameMatches) {
          return { ok: false, error: 'Invalid admin name or password.' };
        }

        const computed = storedAdmin.salt
          ? await hashSecret(password, storedAdmin.salt)
          : await verifyLegacyHash(password, storedAdmin.username);

        if (computed !== storedAdmin.passwordHash) {
          return { ok: false, error: 'Invalid admin name or password.' };
        }

        // Upgrade legacy hash to randomly salted hash automatically
        if (!storedAdmin.salt) {
          const newSalt = generateSalt();
          const newHash = await hashSecret(password, newSalt);
          writeSingleAdmin({
            ...storedAdmin,
            salt: newSalt,
            passwordHash: newHash,
          });
        }

        writeLocalSession(storedAdmin.profile);
        setProfile(storedAdmin.profile);
        setAuthMode('local');
        return { ok: true, role: 'admin' };
      }

      // If no local admin record on this device yet, try Firebase Email/Password sign-in
      if (password.length >= 6) {
        const email = cleanName.includes('@')
          ? enteredLower
          : `${enteredSlug}@admin.hiigsi.app`;
        try {
          const cred = await signInWithEmailAndPassword(auth, email, password);
          const loaded = await hydrateFirebaseProfile(cred.user);
          if (loaded.role !== 'admin') {
            await signOut(auth);
            setProfile(null);
            return { ok: false, error: 'This account does not have admin access.' };
          }
          const salt = generateSalt();
          const passwordHash = await hashSecret(password, salt);
          writeSingleAdmin({
            username: enteredLower,
            passwordHash,
            salt,
            profile: loaded,
          });
          setAdminExists(true);
          writeLocalSession(loaded);
          return { ok: true, role: 'admin' };
        } catch {
          // fall through to clear message
        }
      }

      return {
        ok: false,
        error: 'No admin account exists yet. Set up the single admin account first.',
      };
    },
    [hydrateFirebaseProfile]
  );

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
          | 'phone'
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
      writeLocalSession(updated);

      if (profile.role === 'admin') {
        const storedAdmin = readSingleAdmin();
        if (storedAdmin) {
          writeSingleAdmin({ ...storedAdmin, profile: updated });
        }
      } else {
        const updatedMembers = readMembers().map((m) =>
          m.profile.uid === profile.uid
            ? {
                phoneDigits: patch.phone
                  ? normalizePhoneDigits(patch.phone) || m.phoneDigits
                  : m.phoneDigits,
                profile: updated,
              }
            : m
        );
        writeMembers(updatedMembers);
      }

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
      }
    },
    [profile, authMode]
  );

  const loadAllUsers = useCallback(async () => {
    if (!profile || profile.role !== 'admin') return;
    const localMembers = readMembers().map((m) => m.profile);
    const list: UserProfile[] = [profile, ...localMembers.filter((u) => u.uid !== profile.uid)];

    if (authMode === 'firebase' && auth.currentUser) {
      try {
        const snap = await getDocs(query(collection(db, 'users'), limit(100)));
        const cloudList = snap.docs.map((d) => d.data() as UserProfile);
        const merged = [...list];
        for (const u of cloudList) {
          if (!merged.some((x) => x.uid === u.uid)) {
            merged.push(u);
          }
        }
        setAllUsers(merged);
        return;
      } catch {
        // keep local list
      }
    }
    setAllUsers(list);
  }, [profile, authMode]);

  return {
    firebaseUser,
    profile,
    authReady,
    authMode,
    adminExists,
    isAdmin: profile?.role === 'admin',
    allUsers,
    loadAllUsers,
    signInMember,
    registerMember,
    signInAdmin,
    registerSingleAdmin,
    updateUserProfile,
    logout,
  };
}
