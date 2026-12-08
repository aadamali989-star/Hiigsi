import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Dumbbell,
  Eye,
  EyeOff,
  Globe,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  Volume2,
} from 'lucide-react';
import {
  ALL_EXERCISES,
  DIFFICULTY_LEVELS,
  GYM_CATEGORIES,
  GYM_EQUIPMENT,
  HOME_CATEGORIES,
  HOME_EQUIPMENT,
  WORKOUT_PLANS,
} from '../data/workouts';
import {
  BodyCategory,
  CompletedWorkout,
  DifficultyLevel,
  EquipmentType,
  Exercise,
  MotionPattern,
  SoundTheme,
  UserProfile,
  UserSettings,
  WorkoutMode,
} from '../types/workout';
import { playTimerBeep, speakCoachCue } from '../utils/sound';
import { CroppedPortrait } from './ImageCropperModal';

type AdminTab = 'overview' | 'users' | 'exercises' | 'sounds' | 'profiles';

interface AdminPageViewProps {
  settings: UserSettings;
  history: CompletedWorkout[];
  customExercises: Exercise[];
  hiddenExerciseIds: string[];
  allUsers: UserProfile[];
  onLoadUsers: () => Promise<void>;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onAddExercise: (exercise: Omit<Exercise, 'id' | 'isCustom'>) => void;
  onDeleteCustomExercise: (id: string) => void;
  onToggleExerciseVisibility: (id: string) => void;
  onResetAdminOverrides: () => void;
  onBackToApp: () => void;
}

const SOUND_THEMES: Array<{ id: SoundTheme; label: string }> = [
  { id: 'beep', label: 'Classic Beep' },
  { id: 'whistle', label: 'Gym Whistle' },
  { id: 'bell', label: 'Boxing Bell' },
  { id: 'chime', label: 'Soft Chime' },
];

export function AdminPageView({
  settings,
  history,
  customExercises,
  hiddenExerciseIds,
  allUsers,
  onLoadUsers,
  onUpdateSettings,
  onAddExercise,
  onDeleteCustomExercise,
  onToggleExerciseVisibility,
  onResetAdminOverrides,
  onBackToApp,
}: AdminPageViewProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [confirmReset, setConfirmReset] = useState(false);

  // Add Exercise Form State
  const [exName, setExName] = useState('');
  const [exMode, setExMode] = useState<WorkoutMode>('home');
  const [exCategory, setExCategory] = useState<BodyCategory>('Chest');
  const [exEquipment, setExEquipment] = useState<EquipmentType>('No Equipment');
  const [exLevel, setExLevel] = useState<DifficultyLevel>('Beginner');
  const [exSets, setExSets] = useState(3);
  const [exReps, setExReps] = useState('12 reps');
  const [exRest, setExRest] = useState(45);
  const [exMuscle, setExMuscle] = useState('Pectoralis Major');
  const [exMotion, setExMotion] = useState<MotionPattern>('push');
  const [exStep, setExStep] = useState(
    'Maintain strict posture, brace your core, and move through a full controlled range of motion.'
  );
  const [addedToast, setAddedToast] = useState('');

  useEffect(() => {
    void onLoadUsers();
  }, [onLoadUsers]);

  const isSo = settings.language === 'so';
  const hiddenSet = new Set(hiddenExerciseIds);
  const availableCategories =
    exMode === 'home' ? HOME_CATEGORIES : GYM_CATEGORIES;
  const availableEquipment =
    exMode === 'home' ? HOME_EQUIPMENT : GYM_EQUIPMENT;

  const activeCount =
    ALL_EXERCISES.length - hiddenExerciseIds.length + customExercises.length;

  const handleCreateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = exName.trim();
    if (!cleanName) return;
    onAddExercise({
      name: cleanName,
      mode: exMode,
      category: exCategory,
      equipment: exEquipment,
      level: exLevel,
      sets: Math.max(1, Math.min(10, exSets)),
      reps: exReps.trim() || '12 reps',
      restSec: Math.max(10, Math.min(300, exRest)),
      caloriesPerSet: 14,
      primaryMuscles: [exMuscle.trim() || exCategory],
      secondaryMuscles: ['Core Stabilizers'],
      motion: exMotion,
      tempo: '2-1-2',
      instructions: [
        exStep.trim() ||
          'Control every rep with steady breathing and full range of motion.',
      ],
      tips: 'Focus on clean form before adding speed or load.',
    });
    setExName('');
    setAddedToast(
      isSo
        ? `"${cleanName}" waa lagu daray!`
        : `"${cleanName}" added to workout library!`
    );
    window.setTimeout(() => setAddedToast(''), 2500);
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      customExercises,
      hiddenExerciseIds,
      history,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hiigsi-gym-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const TABS: Array<{ id: AdminTab; label: string; icon: typeof ShieldCheck }> = [
    { id: 'overview', label: isSo ? 'Guudmar' : 'Overview', icon: ShieldCheck },
    { id: 'users', label: isSo ? 'Isticmaalayaasha' : 'Users', icon: Users },
    { id: 'exercises', label: isSo ? 'Jimicsiyada' : 'Exercises', icon: Dumbbell },
    { id: 'sounds', label: isSo ? 'Codadka' : 'Sounds', icon: Volume2 },
    { id: 'profiles', label: isSo ? 'Coach & Dev' : 'Coach & Dev', icon: UserCheck },
  ];

  return (
    <div className="space-y-6">
      {/* Separate Dedicated Admin Header */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0B1E47] via-[#0F2A63] to-[#1A142D] border border-[#FF6B1A]/35 p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#FF6B1A]/20 border border-[#FF6B1A]/40 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-[#FF8A47]" />
          </div>
          <div>
            <div className="text-[11px] font-bold tracking-widest uppercase text-[#FF8A47]">
              {isSo ? 'QAYBTA GAARKA AH EE MAAMULKA' : 'SEPARATE ADMIN CONSOLE'}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-none mt-0.5">
              HIIGSI GYM ADMIN PANEL
            </h1>
          </div>
        </div>
        <button
          onClick={onBackToApp}
          className="h-10 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isSo ? 'Ku noqo Tababarka' : 'Back to Training'}</span>
        </button>
      </div>

      {/* Horizontal Admin Section Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`h-10 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#FF6B1A] text-white shadow-md shadow-[#FF6B1A]/20'
                  : 'bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#FF6B1A]/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">
                {isSo ? 'Jimicsiyada Firfircoon' : 'Active Exercises'}
              </div>
              <div className="font-mono text-3xl font-bold mt-1 text-[#1D6BFF]">
                {activeCount}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">
                {isSo ? 'Jimicsiyo Gaar ah' : 'Custom Added'}
              </div>
              <div className="font-mono text-3xl font-bold mt-1 text-[#FF6B1A]">
                {customExercises.length}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">
                {isSo ? 'Qorshayaasha' : 'Workout Plans'}
              </div>
              <div className="font-mono text-3xl font-bold mt-1">
                {WORKOUT_PLANS.length}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">
                {isSo ? 'Isticmaalayaasha' : 'Registered Users'}
              </div>
              <div className="font-mono text-3xl font-bold mt-1 text-emerald-500">
                {allUsers.length}
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-[#1D6BFF]" />
                <div>
                  <div className="text-sm font-bold">
                    {isSo ? 'Luqadda Guud' : 'Default App Language'}
                  </div>
                  <div className="text-xs text-slate-500">
                    English (ENG) / Af-Soomaali (SO)
                  </div>
                </div>
              </div>
              <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#142038]">
                <button
                  onClick={() => onUpdateSettings({ language: 'en' })}
                  className={`h-8 px-3 rounded-lg text-xs font-bold cursor-pointer ${
                    settings.language === 'en'
                      ? 'bg-[#1D6BFF] text-white'
                      : 'text-slate-500'
                  }`}
                >
                  ENG
                </button>
                <button
                  onClick={() => onUpdateSettings({ language: 'so' })}
                  className={`h-8 px-3 rounded-lg text-xs font-bold cursor-pointer ${
                    settings.language === 'so'
                      ? 'bg-[#1D6BFF] text-white'
                      : 'text-slate-500'
                  }`}
                >
                  SO
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
              <button
                onClick={handleExportBackup}
                className="h-10 px-4 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{isSo ? 'Soo Deji Backup (JSON)' : 'Export JSON Backup'}</span>
              </button>

              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="h-10 px-4 rounded-xl border border-rose-500/35 bg-rose-500/10 text-rose-500 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>
                    {isSo ? 'Dib u Deji Admin' : 'Reset Admin Overrides'}
                  </span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      onResetAdminOverrides();
                      setConfirmReset(false);
                    }}
                    className="h-10 px-4 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                  >
                    {isSo ? 'Xaqiiji' : 'Confirm Reset'}
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    {isSo ? 'Jooji' : 'Cancel'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {tab === 'users' && (
        <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">
                {isSo ? 'Liiska Isticmaalayaasha' : 'Registered Member Profiles'}
              </h2>
              <p className="text-xs text-slate-500">
                {allUsers.length} {isSo ? 'akoon' : 'accounts'}
              </p>
            </div>
          </div>
          {allUsers.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              {isSo
                ? 'Weli xubno lama helin.'
                : 'No additional accounts loaded yet.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {allUsers.map((u) => (
                <div
                  key={u.uid}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">
                      {u.displayName}{' '}
                      <span className="text-xs font-normal text-slate-400">
                        @{u.username}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {u.fitnessLevel} · {u.goal} · {u.preferredMode.toUpperCase()} ·{' '}
                      {u.weeklyGoal}d/wk
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-md shrink-0 ${
                      u.role === 'admin'
                        ? 'bg-[#FF6B1A]/15 text-[#FF6B1A]'
                        : 'bg-[#1D6BFF]/15 text-[#1D6BFF]'
                    }`}
                  >
                    {u.role.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EXERCISES TAB */}
      {tab === 'exercises' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateExercise}
            className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
          >
            <h2 className="text-base font-bold flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#1D6BFF]" />
              <span>{isSo ? 'Ku Dar Jimicsi Cusub' : 'Add Custom Exercise'}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={exName}
                onChange={(e) => setExName(e.target.value)}
                placeholder={isSo ? 'Magaca jimicsiga...' : 'Exercise name...'}
                className="sm:col-span-2 h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
              />
              <select
                value={exMode}
                onChange={(e) => {
                  const m = e.target.value as WorkoutMode;
                  setExMode(m);
                  setExCategory(m === 'home' ? HOME_CATEGORIES[0] : GYM_CATEGORIES[0]);
                  setExEquipment(m === 'home' ? HOME_EQUIPMENT[0] : GYM_EQUIPMENT[0]);
                }}
                className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
              >
                <option value="home">Home Workout</option>
                <option value="gym">Gym Workout</option>
              </select>

              <select
                value={exCategory}
                onChange={(e) => setExCategory(e.target.value as BodyCategory)}
                className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
              >
                {availableCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={exEquipment}
                onChange={(e) => setExEquipment(e.target.value as EquipmentType)}
                className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
              >
                {availableEquipment.map((eq) => (
                  <option key={eq} value={eq}>
                    {eq}
                  </option>
                ))}
              </select>

              <select
                value={exLevel}
                onChange={(e) => setExLevel(e.target.value as DifficultyLevel)}
                className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
              >
                {DIFFICULTY_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min={1}
                max={10}
                value={exSets}
                onChange={(e) => setExSets(Number(e.target.value))}
                placeholder="Sets"
                className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs font-mono"
              />
              <input
                type="text"
                value={exReps}
                onChange={(e) => setExReps(e.target.value)}
                placeholder="12 reps"
                className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs font-mono"
              />
              <input
                type="number"
                min={10}
                max={300}
                value={exRest}
                onChange={(e) => setExRest(Number(e.target.value))}
                placeholder="Rest sec"
                className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs font-mono"
              />
              <input
                type="text"
                value={exMuscle}
                onChange={(e) => setExMuscle(e.target.value)}
                placeholder="Target muscle"
                className="sm:col-span-2 h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
              />
              <select
                value={exMotion}
                onChange={(e) => setExMotion(e.target.value as MotionPattern)}
                className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
              >
                {(['push', 'crunch', 'squat', 'curl', 'press', 'pull', 'plank'] as MotionPattern[]).map(
                  (m) => (
                    <option key={m} value={m}>
                      Motion: {m}
                    </option>
                  )
                )}
              </select>
            </div>
            <textarea
              rows={2}
              value={exStep}
              onChange={(e) => setExStep(e.target.value)}
              placeholder="Key instruction..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-emerald-500 font-semibold">
                {addedToast}
              </span>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-xs font-bold cursor-pointer"
              >
                {isSo ? 'Ku Dar Jimicsiga' : 'Add Exercise'}
              </button>
            </div>
          </form>

          {customExercises.length > 0 && (
            <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
              {customExercises.map((ex) => (
                <div
                  key={ex.id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold">{ex.name}</div>
                    <div className="text-xs text-slate-500">
                      {ex.mode.toUpperCase()} · {ex.category} · {ex.sets} × {ex.reps}
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteCustomExercise(ex.id)}
                    className="h-8 px-3 rounded-lg bg-rose-500/10 text-rose-500 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isSo ? 'Tirtir' : 'Delete'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-500">
              {isSo ? 'Muuqaalka Jimicsiyada Diyaarka ah' : 'Built-in Library Visibility'} ({ALL_EXERCISES.length})
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {ALL_EXERCISES.map((ex) => {
                const isHidden = hiddenSet.has(ex.id);
                return (
                  <div
                    key={ex.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className={isHidden ? 'opacity-45 line-through' : ''}>
                      <div className="text-xs font-bold">{ex.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {ex.mode.toUpperCase()} · {ex.category} · {ex.equipment}
                      </div>
                    </div>
                    <button
                      onClick={() => onToggleExerciseVisibility(ex.id)}
                      className={`h-8 px-3 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                        isHidden
                          ? 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                          : 'bg-[#1D6BFF]/12 text-[#1D6BFF]'
                      }`}
                    >
                      {isHidden ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hidden</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Visible</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SOUNDS TAB */}
      {tab === 'sounds' && (
        <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {SOUND_THEMES.map((th) => (
              <button
                key={th.id}
                onClick={() => {
                  onUpdateSettings({ soundTheme: th.id, soundEnabled: true });
                  playTimerBeep('go', true, th.id, settings.soundVolume);
                }}
                className={`h-11 rounded-xl text-xs font-bold border cursor-pointer ${
                  settings.soundTheme === th.id
                    ? 'bg-[#1D6BFF] border-[#1D6BFF] text-white'
                    : 'bg-slate-50 dark:bg-[#142038] border-slate-200 dark:border-slate-700'
                }`}
              >
                {th.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>Master Volume</span>
              <span className="font-mono">
                {Math.round(settings.soundVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.soundVolume}
              onChange={(e) =>
                onUpdateSettings({ soundVolume: parseFloat(e.target.value) })
              }
              className="w-full accent-[#1D6BFF]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['tick', 'go', 'complete'] as const).map((cue) => (
              <button
                key={cue}
                onClick={() =>
                  playTimerBeep(cue, true, settings.soundTheme, settings.soundVolume)
                }
                className="h-9 px-4 rounded-xl bg-slate-100 dark:bg-[#142038] text-xs font-semibold capitalize cursor-pointer"
              >
                Test {cue}
              </button>
            ))}
            <button
              onClick={() =>
                speakCoachCue(
                  'Next exercise starts now. Keep great form!',
                  'Jimicsiga xiga hadda ayuu bilaabmayaa!',
                  true,
                  settings.language,
                  settings.soundVolume
                )
              }
              className="h-9 px-4 rounded-xl bg-[#FF6B1A]/15 text-[#FF6B1A] text-xs font-bold cursor-pointer"
            >
              Test Voice Coach
            </button>
          </div>
        </div>
      )}

      {/* PROFILES TAB — Developer picture stays fixed/locked in place */}
      {tab === 'profiles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Coach Info Editor */}
          <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="text-base font-bold text-[#FF6B1A]">Site Coach</h2>
            <input
              type="text"
              value={settings.coach.name}
              onChange={(e) =>
                onUpdateSettings({
                  coach: { ...settings.coach, name: e.target.value },
                })
              }
              placeholder="Coach Name"
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
            />
            <input
              type="text"
              value={settings.coach.title}
              onChange={(e) =>
                onUpdateSettings({
                  coach: { ...settings.coach, title: e.target.value },
                })
              }
              placeholder="Title"
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
            />
            <input
              type="text"
              value={settings.coach.whatsapp}
              onChange={(e) =>
                onUpdateSettings({
                  coach: { ...settings.coach, whatsapp: e.target.value },
                })
              }
              placeholder="WhatsApp"
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs font-mono"
            />
            <textarea
              rows={3}
              value={settings.coach.bio}
              onChange={(e) =>
                onUpdateSettings({
                  coach: { ...settings.coach, bio: e.target.value },
                })
              }
              placeholder="Bio"
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
            />
          </div>

          {/* Developer Info Editor (portrait locked in place, no crop/move) */}
          <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <div className="flex items-center gap-3">
              <CroppedPortrait
                src={settings.developer.imageSrc}
                alt={settings.developer.name}
                crop={settings.developer.crop}
                sizeOverride={64}
              />
              <div>
                <h2 className="text-base font-bold text-[#1D6BFF]">
                  Developer Site
                </h2>
                <p className="text-[11px] text-slate-400">
                  {isSo
                    ? 'Sawirka horumariyaha wuu xiran yahay (fixed).'
                    : 'Developer portrait is locked in place.'}
                </p>
              </div>
            </div>
            <input
              type="text"
              value={settings.developer.name}
              onChange={(e) =>
                onUpdateSettings({
                  developer: { ...settings.developer, name: e.target.value },
                })
              }
              placeholder="Developer Name"
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
            />
            <input
              type="text"
              value={settings.developer.role}
              onChange={(e) =>
                onUpdateSettings({
                  developer: { ...settings.developer, role: e.target.value },
                })
              }
              placeholder="Role"
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
            />
            <input
              type="text"
              value={settings.developer.whatsapp}
              onChange={(e) =>
                onUpdateSettings({
                  developer: { ...settings.developer, whatsapp: e.target.value },
                })
              }
              placeholder="WhatsApp"
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs font-mono"
            />
            <textarea
              rows={3}
              value={settings.developer.bio}
              onChange={(e) =>
                onUpdateSettings({
                  developer: { ...settings.developer, bio: e.target.value },
                })
              }
              placeholder="Bio"
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200 dark:border-slate-700 text-xs"
            />
          </div>
        </div>
      )}
    </div>
  );
}
