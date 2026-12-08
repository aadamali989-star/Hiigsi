import { useState } from 'react';
import {
  Check,
  Clock,
  Dumbbell,
  Flame,
  Home,
  LogOut,
  Save,
  ShieldCheck,
  Target,
  Trophy,
} from 'lucide-react';
import {
  AppLanguage,
  CompletedWorkout,
  DifficultyLevel,
  FitnessGoal,
  UserProfile,
  WorkoutMode,
} from '../types/workout';

interface ProfileViewProps {
  lang: AppLanguage;
  profile: UserProfile;
  history: CompletedWorkout[];
  streak: number;
  weeklyCompletedDays: number;
  onUpdateProfile: (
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
  ) => Promise<void>;
  onSyncWeeklyGoal: (goal: number) => void;
  onSyncDefaultMode: (mode: WorkoutMode) => void;
  onOpenAdmin?: () => void;
  onLogout: () => Promise<void>;
}

const GOALS: FitnessGoal[] = [
  'Build Muscle',
  'Lose Weight',
  'Stay Fit',
  'Strength',
];

const LEVELS: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export function ProfileView({
  lang,
  profile,
  history,
  streak,
  weeklyCompletedDays,
  onUpdateProfile,
  onSyncWeeklyGoal,
  onSyncDefaultMode,
  onOpenAdmin,
  onLogout,
}: ProfileViewProps) {
  const isSo = lang === 'so';
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [fitnessLevel, setFitnessLevel] = useState<DifficultyLevel>(
    profile.fitnessLevel
  );
  const [goal, setGoal] = useState<FitnessGoal>(profile.goal);
  const [preferredMode, setPreferredMode] = useState<WorkoutMode>(
    profile.preferredMode
  );
  const [weeklyGoal, setWeeklyGoal] = useState(profile.weeklyGoal);
  const [heightCm, setHeightCm] = useState(
    profile.heightCm ? String(profile.heightCm) : ''
  );
  const [weightKg, setWeightKg] = useState(
    profile.weightKg ? String(profile.weightKg) : ''
  );
  const [age, setAge] = useState(profile.age ? String(profile.age) : '');
  const [bio, setBio] = useState(profile.bio ?? '');
  const [saved, setSaved] = useState(false);

  const totalMinutes = Math.round(
    history.reduce((sum, h) => sum + h.durationSec, 0) / 60
  );
  const totalCalories = history.reduce((sum, h) => sum + h.calories, 0);

  const initials = (profile.displayName || profile.username)
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const hVal = heightCm ? Math.max(0, Math.min(300, Number(heightCm))) : undefined;
    const wVal = weightKg ? Math.max(0, Math.min(400, Number(weightKg))) : undefined;
    const aVal = age ? Math.max(0, Math.min(120, Number(age))) : undefined;

    await onUpdateProfile({
      displayName: displayName.trim() || profile.username,
      fitnessLevel,
      goal,
      preferredMode,
      weeklyGoal,
      ...(hVal !== undefined && !Number.isNaN(hVal) ? { heightCm: hVal } : {}),
      ...(wVal !== undefined && !Number.isNaN(wVal) ? { weightKg: wVal } : {}),
      ...(aVal !== undefined && !Number.isNaN(aVal) ? { age: aVal } : {}),
      bio: bio.trim().slice(0, 300),
    });
    onSyncWeeklyGoal(weeklyGoal);
    onSyncDefaultMode(preferredMode);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header Hero Card */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0B1E47] via-[#0F2A63] to-[#0A1429] border border-slate-800 p-6 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#1D6BFF] border-2 border-white/25 flex items-center justify-center font-display text-2xl sm:text-3xl font-extrabold tracking-tight shadow-lg shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight truncate">
                  {profile.displayName}
                </h1>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${
                    profile.role === 'admin'
                      ? 'bg-[#FF6B1A] text-white'
                      : 'bg-white/15 text-[#93C5FD]'
                  }`}
                >
                  {profile.role === 'admin'
                    ? 'ADMIN'
                    : isSo
                    ? 'XUBIN'
                    : 'MEMBER'}
                </span>
              </div>
              <div className="text-xs text-slate-300 mt-0.5 truncate">
                {profile.phone ? `${profile.phone} · ` : `@${profile.username} · `}
                {profile.fitnessLevel} · {profile.goal}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {profile.role === 'admin' && onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="h-10 px-4 rounded-xl bg-[#FF6B1A] hover:bg-[#EA580C] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Panel</span>
              </button>
            )}
            <button
              onClick={() => void onLogout()}
              className="h-10 px-4 rounded-xl bg-white/10 hover:bg-rose-500/25 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isSo ? 'Ka Bax' : 'Sign Out'}</span>
            </button>
          </div>
        </div>

        {/* Profile Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
          <div className="rounded-2xl bg-white/5 p-3">
            <div className="flex items-center justify-between text-slate-300 text-[11px]">
              <span>{isSo ? 'Tababarro' : 'Workouts'}</span>
              <Trophy className="w-3.5 h-3.5 text-[#60A5FA]" />
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold mt-1">
              {history.length}
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 p-3">
            <div className="flex items-center justify-between text-slate-300 text-[11px]">
              <span>{isSo ? 'Daqiiqo' : 'Minutes'}</span>
              <Clock className="w-3.5 h-3.5 text-[#60A5FA]" />
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold mt-1">
              {totalMinutes}
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 p-3">
            <div className="flex items-center justify-between text-slate-300 text-[11px]">
              <span>{isSo ? 'Kaloori' : 'Calories'}</span>
              <Flame className="w-3.5 h-3.5 text-[#FF8A47]" />
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold mt-1">
              {totalCalories}
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 p-3">
            <div className="flex items-center justify-between text-slate-300 text-[11px]">
              <span>{isSo ? 'Toddobaadka' : 'Week Goal'}</span>
              <Target className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold mt-1">
              {weeklyCompletedDays}/{weeklyGoal}
              <span className="text-xs text-[#FF8A47] ml-1.5">
                {streak}d
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Edit User Profile Form */}
      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0A101F] dark:text-white">
              {isSo ? 'Xogta Profile-ka' : 'Personal Profile & Goals'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isSo
                ? 'Cusbooneysii magacaaga, hadafkaaga, iyo cabbirka jirka.'
                : 'Keep your training level, goal, and body metrics up to date.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isSo ? 'Magaca Buuxa' : 'Display Name'}
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-sm text-[#0A101F] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isSo ? 'Heerka Tababarka' : 'Fitness Level'}
            </label>
            <select
              value={fitnessLevel}
              onChange={(e) =>
                setFitnessLevel(e.target.value as DifficultyLevel)
              }
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-sm text-[#0A101F] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isSo ? 'Hadafka Koowaad' : 'Primary Goal'}
            </label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value as FitnessGoal)}
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-sm text-[#0A101F] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
            >
              {GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isSo ? 'Qaabka La Doorbido' : 'Preferred Mode'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPreferredMode('home')}
                className={`h-11 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 cursor-pointer ${
                  preferredMode === 'home'
                    ? 'bg-[#1D6BFF] border-[#1D6BFF] text-white'
                    : 'bg-slate-50 dark:bg-[#070C18] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>{isSo ? 'Guriga' : 'Home'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPreferredMode('gym')}
                className={`h-11 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 cursor-pointer ${
                  preferredMode === 'gym'
                    ? 'bg-[#FF6B1A] border-[#FF6B1A] text-white'
                    : 'bg-slate-50 dark:bg-[#070C18] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Dumbbell className="w-4 h-4" />
                <span>Gym</span>
              </button>
            </div>
          </div>
        </div>

        {/* Body Metrics (Optional) */}
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isSo ? 'Dherer (cm)' : 'Height (cm)'}
            </label>
            <input
              type="number"
              min={100}
              max={250}
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              placeholder="178"
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isSo ? 'Miisaan (kg)' : 'Weight (kg)'}
            </label>
            <input
              type="number"
              min={30}
              max={250}
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="74"
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isSo ? 'Da’da' : 'Age'}
            </label>
            <input
              type="number"
              min={12}
              max={100}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="25"
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
            />
          </div>
        </div>

        {/* Weekly Goal Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {isSo ? 'Hadafka Toddobaadka (maalmood)' : 'Weekly Goal (days / week)'}
          </label>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setWeeklyGoal(n)}
                className={`w-10 h-10 rounded-xl font-mono text-xs font-bold cursor-pointer transition-colors ${
                  weeklyGoal === n
                    ? 'bg-[#1D6BFF] text-white'
                    : 'bg-slate-100 dark:bg-[#142038] text-slate-600 dark:text-slate-300'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Bio */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {isSo ? 'Qoraal Gaaban (Bio)' : 'Training Note / Bio'}
          </label>
          <textarea
            rows={2}
            maxLength={300}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder={
              isSo
                ? 'Qor hadafkaaga tababarka...'
                : 'Focused on consistency, strength, and clean form...'
            }
            className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          {saved && (
            <span className="text-xs font-semibold text-emerald-500 inline-flex items-center gap-1">
              <Check className="w-4 h-4" />
              {isSo ? 'Waa la kaydiyay!' : 'Profile saved'}
            </span>
          )}
          <button
            type="submit"
            className="h-11 px-6 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{isSo ? 'Kaydi Profile-ka' : 'Save Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
