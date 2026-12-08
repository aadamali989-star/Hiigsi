import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CompletedWorkout,
  Exercise,
  UserSettings,
  WorkoutMode,
} from '../types/workout';
import { ALL_EXERCISES } from '../data/workouts';

const SETTINGS_KEY = 'hiigsi_gym_settings_v2';
const HISTORY_KEY = 'hiigsi_gym_history_v1';
const CHALLENGES_KEY = 'hiigsi_gym_challenges_v1';
const CUSTOM_EX_KEY = 'hiigsi_gym_custom_exercises_v1';
const HIDDEN_EX_KEY = 'hiigsi_gym_hidden_exercises_v1';

export const DEFAULT_DEVELOPER_IMAGE =
  '/assets/aistudio/file_00000000c8748210ba40efc171f7d7fc_aef6c6a8.png';

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  language: 'en',
  defaultMode: 'home',
  weeklyGoal: 4,
  restOverrideSec: null,
  soundEnabled: true,
  soundTheme: 'beep',
  soundVolume: 0.75,
  voiceCoachEnabled: true,
  coach: {
    name: 'Coach HIIGSI',
    title: 'Certified Strength & Conditioning Coach',
    specialty: 'Home Calisthenics · Gym Hypertrophy',
    bio: 'Structured, form-first training guidance for both Home and Gym athletes — built for real, consistent progress.',
    style: 'motivating',
    whatsapp: '613378863',
  },
  developer: {
    name: 'HIIGSI GYM Developer',
    role: 'Full-Stack App Creator',
    bio: 'Designed and engineered HIIGSI GYM for fast, focused Home & Gym workouts.',
    whatsapp: '613378863',
    imageSrc: DEFAULT_DEVELOPER_IMAGE,
    crop: {
      zoom: 1.85,
      offsetX: 52,
      offsetY: 42,
      shape: 'rounded',
      sizePx: 96,
    },
  },
};

function safeReadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function useWorkoutStore() {
  const [settings, setSettings] = useState<UserSettings>(() => {
    const stored = safeReadJSON<Partial<UserSettings>>(SETTINGS_KEY, {});
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      coach: {
        ...DEFAULT_SETTINGS.coach,
        ...(stored.coach ?? {}),
      },
      developer: {
        ...DEFAULT_SETTINGS.developer,
        ...(stored.developer ?? {}),
        crop: {
          ...DEFAULT_SETTINGS.developer.crop,
          ...(stored.developer?.crop ?? {}),
        },
      },
    };
  });

  const [mode, setMode] = useState<WorkoutMode>(() => settings.defaultMode);

  const [history, setHistory] = useState<CompletedWorkout[]>(() =>
    safeReadJSON<CompletedWorkout[]>(HISTORY_KEY, [])
  );

  const [challengeProgress, setChallengeProgress] = useState<
    Record<string, number[]>
  >(() => safeReadJSON<Record<string, number[]>>(CHALLENGES_KEY, {}));

  const [customExercises, setCustomExercises] = useState<Exercise[]>(() =>
    safeReadJSON<Exercise[]>(CUSTOM_EX_KEY, [])
  );

  const [hiddenExerciseIds, setHiddenExerciseIds] = useState<string[]>(() =>
    safeReadJSON<string[]>(HIDDEN_EX_KEY, [])
  );

  // Sync Tailwind v4 `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CHALLENGES_KEY,
        JSON.stringify(challengeProgress)
      );
    } catch {
      // ignore quota errors
    }
  }, [challengeProgress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CUSTOM_EX_KEY,
        JSON.stringify(customExercises)
      );
    } catch {
      // ignore quota errors
    }
  }, [customExercises]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        HIDDEN_EX_KEY,
        JSON.stringify(hiddenExerciseIds)
      );
    } catch {
      // ignore quota errors
    }
  }, [hiddenExerciseIds]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...patch,
      coach: patch.coach ? { ...prev.coach, ...patch.coach } : prev.coach,
      developer: patch.developer
        ? {
            ...prev.developer,
            ...patch.developer,
            crop: patch.developer.crop
              ? { ...prev.developer.crop, ...patch.developer.crop }
              : prev.developer.crop,
          }
        : prev.developer,
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const toggleLanguage = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      language: prev.language === 'en' ? 'so' : 'en',
    }));
  }, []);

  const addCustomExercise = useCallback(
    (exercise: Omit<Exercise, 'id' | 'isCustom'>) => {
      const created: Exercise = {
        ...exercise,
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        isCustom: true,
      };
      setCustomExercises((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const deleteCustomExercise = useCallback((id: string) => {
    setCustomExercises((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const toggleExerciseVisibility = useCallback((id: string) => {
    setHiddenExerciseIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const resetAdminOverrides = useCallback(() => {
    setCustomExercises([]);
    setHiddenExerciseIds([]);
    setSettings((prev) => ({
      ...prev,
      coach: DEFAULT_SETTINGS.coach,
      developer: DEFAULT_SETTINGS.developer,
    }));
  }, []);

  const activeExercises = useMemo(() => {
    const hiddenSet = new Set(hiddenExerciseIds);
    return [
      ...customExercises,
      ...ALL_EXERCISES.filter((ex) => !hiddenSet.has(ex.id)),
    ];
  }, [customExercises, hiddenExerciseIds]);

  const exerciseMap = useMemo(() => {
    const all = [...ALL_EXERCISES, ...customExercises];
    return Object.fromEntries(all.map((ex) => [ex.id, ex]));
  }, [customExercises]);

  const logCompletedWorkout = useCallback(
    (entry: Omit<CompletedWorkout, 'id' | 'dateISO'>) => {
      const record: CompletedWorkout = {
        ...entry,
        id: `wk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dateISO: new Date().toISOString(),
      };
      setHistory((prev) => [record, ...prev]);

      if (entry.challengeId && entry.challengeDay) {
        const cid = entry.challengeId;
        const cday = entry.challengeDay;
        setChallengeProgress((prev) => {
          const existing = prev[cid] ?? [];
          if (existing.includes(cday)) return prev;
          return {
            ...prev,
            [cid]: [...existing, cday].sort((a, b) => a - b),
          };
        });
      }

      return record;
    },
    []
  );

  const deleteHistoryEntry = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearAllHistory = useCallback(() => {
    setHistory([]);
    setChallengeProgress({});
  }, []);

  // Compute current week (Sunday to Saturday)
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const startOfWeek = new Date(today);
  startOfWeek.setHours(0, 0, 0, 0);
  startOfWeek.setDate(today.getDate() - today.getDay());

  const completedDateKeys = new Set(
    history.map((item) => getLocalDateKey(new Date(item.dateISO)))
  );

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    const key = getLocalDateKey(d);
    const dayLabels =
      settings.language === 'so'
        ? ['Ax', 'Is', 'Ta', 'Ar', 'Kh', 'Ji', 'Sa']
        : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const workoutsOnDay = history.filter(
      (item) => getLocalDateKey(new Date(item.dateISO)) === key
    );
    return {
      date: d,
      key,
      dayNumber: d.getDate(),
      label: dayLabels[i],
      isToday: key === todayKey,
      isCompleted: workoutsOnDay.length > 0,
      minutes: Math.round(
        workoutsOnDay.reduce((sum, w) => sum + w.durationSec, 0) / 60
      ),
      count: workoutsOnDay.length,
    };
  });

  const weeklyCompletedDays = weekDays.filter((d) => d.isCompleted).length;
  const todayWorkouts = history.filter(
    (item) => getLocalDateKey(new Date(item.dateISO)) === todayKey
  );
  const todayMinutes = Math.round(
    todayWorkouts.reduce((sum, w) => sum + w.durationSec, 0) / 60
  );
  const todayCalories = todayWorkouts.reduce((sum, w) => sum + w.calories, 0);

  let streak = 0;
  const cursor = new Date(today);
  cursor.setHours(0, 0, 0, 0);
  if (!completedDateKeys.has(getLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (completedDateKeys.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    settings,
    updateSettings,
    toggleTheme,
    toggleLanguage,
    mode,
    setMode,
    history,
    challengeProgress,
    customExercises,
    hiddenExerciseIds,
    activeExercises,
    exerciseMap,
    addCustomExercise,
    deleteCustomExercise,
    toggleExerciseVisibility,
    resetAdminOverrides,
    logCompletedWorkout,
    deleteHistoryEntry,
    clearAllHistory,
    weekDays,
    weeklyCompletedDays,
    todayWorkouts,
    todayMinutes,
    todayCalories,
    streak,
  };
}
