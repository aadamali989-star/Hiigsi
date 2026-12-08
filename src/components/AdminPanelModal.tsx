import { useState } from 'react';
import {
  Crop,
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
  Volume2,
  X,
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
  UserSettings,
  WorkoutMode,
} from '../types/workout';
import { playTimerBeep, speakCoachCue } from '../utils/sound';
import { CroppedPortrait } from './ImageCropperModal';

type AdminTab = 'overview' | 'exercises' | 'sounds' | 'profiles';

interface AdminPanelModalProps {
  settings: UserSettings;
  history: CompletedWorkout[];
  customExercises: Exercise[];
  hiddenExerciseIds: string[];
  onClose: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onAddExercise: (exercise: Omit<Exercise, 'id' | 'isCustom'>) => void;
  onDeleteCustomExercise: (id: string) => void;
  onToggleExerciseVisibility: (id: string) => void;
  onResetAdminOverrides: () => void;
  onOpenCropper: () => void;
}

const SOUND_THEMES: Array<{ id: SoundTheme; label: string }> = [
  { id: 'beep', label: 'Classic Beep' },
  { id: 'whistle', label: 'Gym Whistle' },
  { id: 'bell', label: 'Boxing Bell' },
  { id: 'chime', label: 'Soft Chime' },
];

export function AdminPanelModal({
  settings,
  history,
  customExercises,
  hiddenExerciseIds,
  onClose,
  onUpdateSettings,
  onAddExercise,
  onDeleteCustomExercise,
  onToggleExerciseVisibility,
  onResetAdminOverrides,
  onOpenCropper,
}: AdminPanelModalProps) {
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

  const isSo = settings.language === 'so';
  const hiddenSet = new Set(hiddenExerciseIds);
  const availableCategories = exMode === 'home' ? HOME_CATEGORIES : GYM_CATEGORIES;
  const availableEquipment = exMode === 'home' ? HOME_EQUIPMENT : GYM_EQUIPMENT;

  const handleCreateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = exName.trim();
    if (!trimmed) return;
    onAddExercise({
      name: trimmed,
      mode: exMode,
      category: (availableCategories as string[]).includes(exCategory)
        ? exCategory
        : availableCategories[0],
      equipment: (availableEquipment as string[]).includes(exEquipment)
        ? exEquipment
        : availableEquipment[0],
      level: exLevel,
      sets: Math.max(1, Math.min(10, exSets)),
      reps: exReps.trim() || '12 reps',
      restSec: Math.max(10, Math.min(300, exRest)),
      caloriesPerSet: 15,
      primaryMuscles: [exMuscle.trim() || 'Full Body'],
      secondaryMuscles: ['Core'],
      motion: exMotion,
      tempo: '2-1-1',
      instructions: [exStep.trim() || 'Perform with steady control.'],
      tips: 'Breathe steadily and keep tension on the target muscle.',
    });
    setAddedToast(trimmed);
    setExName('');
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
    a.download = 'hiigsi-gym-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="HIIGSI GYM Admin Control Panel"
    >
      <div className="w-full max-w-4xl max-h-[93vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-slate-50/80 dark:bg-[#0A1121]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#1D6BFF]/15 text-[#1D6BFF] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-wide text-[#0A101F] dark:text-white leading-none">
                {isSo ? 'MAAMULKA ADMIN' : 'ADMIN CONTROL PANEL'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                HIIGSI GYM · {isSo ? 'Kontoroolka Guud' : 'Full Site Control'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close admin panel"
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {(
            [
              { id: 'overview', label: isSo ? 'Guudmar' : 'Overview', icon: ShieldCheck },
              { id: 'exercises', label: isSo ? 'Jimicsiyada' : 'Exercises', icon: Dumbbell },
              { id: 'sounds', label: isSo ? 'Codadka' : 'Sounds & Voice', icon: Volume2 },
              { id: 'profiles', label: isSo ? 'Tababare & Dev' : 'Coach & Developer', icon: UserCheck },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#1D6BFF] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">
                    {isSo ? 'Jimicsiyada Firfircoon' : 'Active Exercises'}
                  </div>
                  <div className="font-mono tabular-nums text-2xl font-bold mt-1">
                    {ALL_EXERCISES.length - hiddenExerciseIds.length + customExercises.length}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">
                    {isSo ? 'Kuwii La Daray' : 'Custom Added'}
                  </div>
                  <div className="font-mono tabular-nums text-2xl font-bold text-[#1D6BFF] mt-1">
                    {customExercises.length}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">
                    {isSo ? 'Qorshayaasha' : 'Workout Plans'}
                  </div>
                  <div className="font-mono tabular-nums text-2xl font-bold mt-1">
                    {WORKOUT_PLANS.length}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">
                    {isSo ? 'Tababaro Kaydsan' : 'Logged Sessions'}
                  </div>
                  <div className="font-mono tabular-nums text-2xl font-bold text-[#FF6B1A] mt-1">
                    {history.length}
                  </div>
                </div>
              </div>

              {/* Quick Global Controls */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-[#1D6BFF]" />
                    <div>
                      <div className="text-sm font-semibold">
                        {isSo ? 'Luqadda Guud (ENG / SO)' : 'App Language (ENG / SO)'}
                      </div>
                      <div className="text-xs text-slate-500">
                        {settings.language === 'en' ? 'English active' : 'Af-Soomaali ayaa shidan'}
                      </div>
                    </div>
                  </div>
                  <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#142038]">
                    <button
                      onClick={() => onUpdateSettings({ language: 'en' })}
                      className={`h-8 px-3 rounded-lg text-xs font-bold cursor-pointer ${
                        settings.language === 'en'
                          ? 'bg-[#1D6BFF] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      ENG
                    </button>
                    <button
                      onClick={() => onUpdateSettings({ language: 'so' })}
                      className={`h-8 px-3 rounded-lg text-xs font-bold cursor-pointer ${
                        settings.language === 'so'
                          ? 'bg-[#FF6B1A] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      SO
                    </button>
                  </div>
                </div>

                <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">
                      {isSo ? 'Kaydinta Xogta (Backup)' : 'Export / Reset Admin Data'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {isSo
                        ? 'Soo degso JSON ama dib u celi dejinta asalka ah'
                        : 'Download JSON backup or restore default coach, developer & exercises'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleExportBackup}
                      className="h-9 px-3.5 rounded-xl bg-[#1D6BFF]/10 text-[#1D6BFF] hover:bg-[#1D6BFF]/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export JSON</span>
                    </button>
                    {!confirmReset ? (
                      <button
                        onClick={() => setConfirmReset(true)}
                        className="h-9 px-3.5 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Admin</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          onResetAdminOverrides();
                          setConfirmReset(false);
                        }}
                        className="h-9 px-3.5 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* EXERCISES MANAGER TAB */}
          {tab === 'exercises' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateExercise}
                className="rounded-2xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-800 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-[#1D6BFF]" />
                    <span>{isSo ? 'Ku Dar Jimicsi Cusub' : 'Add Custom Exercise'}</span>
                  </h3>
                  {addedToast && (
                    <span className="text-xs font-semibold text-emerald-500">
                      Added “{addedToast}”
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    required
                    value={exName}
                    onChange={(e) => setExName(e.target.value)}
                    placeholder={isSo ? 'Magaca jimicsiga...' : 'Exercise name...'}
                    className="sm:col-span-2 h-10 px-3 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-xs"
                  />
                  <select
                    value={exMode}
                    onChange={(e) => {
                      const nextMode = e.target.value as WorkoutMode;
                      setExMode(nextMode);
                      setExCategory(nextMode === 'home' ? 'Chest' : 'Chest');
                      setExEquipment(
                        nextMode === 'home' ? 'No Equipment' : 'Dumbbell'
                      );
                    }}
                    className="h-10 px-3 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <option value="home">Home Workout</option>
                    <option value="gym">Gym Workout</option>
                  </select>

                  <select
                    value={exCategory}
                    onChange={(e) =>
                      setExCategory(e.target.value as BodyCategory)
                    }
                    className="h-10 px-3 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <select
                    value={exEquipment}
                    onChange={(e) =>
                      setExEquipment(e.target.value as EquipmentType)
                    }
                    className="h-10 px-3 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    {availableEquipment.map((eq) => (
                      <option key={eq} value={eq}>
                        {eq}
                      </option>
                    ))}
                  </select>

                  <select
                    value={exLevel}
                    onChange={(e) =>
                      setExLevel(e.target.value as DifficultyLevel)
                    }
                    className="h-10 px-3 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-xs"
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
                    onChange={(e) => setExSets(parseInt(e.target.value, 10) || 3)}
                    placeholder="Sets"
                    className="h-10 px-3 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-xs font-mono"
                  />
                  <input
                    value={exReps}
                    onChange={(e) => setExReps(e.target.value)}
                    placeholder="Reps (e.g. 12 reps)"
                    className="h-10 px-3 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-xs"
                  />
                  <input
                    type="number"
                    min={10}
                    max={300}
                    value={exRest}
                    onChange={(e) => setExRest(parseInt(e.target.value, 10) || 45)}
                    placeholder="Rest sec"
                    className="h-10 px-3 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-xs font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    value={exMuscle}
                    onChange={(e) => setExMuscle(e.target.value)}
                    placeholder="Primary muscle..."
                    className="h-10 px-3 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-xs"
                  />
                  <select
                    value={exMotion}
                    onChange={(e) => setExMotion(e.target.value as MotionPattern)}
                    className="h-10 px-3 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <option value="push">Motion: Push</option>
                    <option value="pull">Motion: Pull</option>
                    <option value="press">Motion: Press</option>
                    <option value="squat">Motion: Squat</option>
                    <option value="curl">Motion: Curl</option>
                    <option value="crunch">Motion: Crunch</option>
                    <option value="plank">Motion: Plank</option>
                  </select>
                </div>

                <input
                  value={exStep}
                  onChange={(e) => setExStep(e.target.value)}
                  placeholder="Instruction step..."
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-xs"
                />

                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isSo ? 'Kaydi Jimicsiga' : 'Save Exercise'}</span>
                </button>
              </form>

              {/* Custom Exercises List */}
              {customExercises.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-500">
                    Custom Exercises ({customExercises.length})
                  </h4>
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                    {customExercises.map((ex) => (
                      <div
                        key={ex.id}
                        className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#0A101F] dark:text-white">
                            {ex.name}
                          </div>
                          <div className="text-slate-500">
                            {ex.mode.toUpperCase()} · {ex.category} · {ex.sets} × {ex.reps}
                          </div>
                        </div>
                        <button
                          onClick={() => onDeleteCustomExercise(ex.id)}
                          className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                          aria-label={`Delete ${ex.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Built-in Visibility Controls */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-500">
                  Built-in Exercises Visibility ({ALL_EXERCISES.length - hiddenExerciseIds.length}/{ALL_EXERCISES.length} shown)
                </h4>
                <div className="max-h-64 overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                  {ALL_EXERCISES.map((ex) => {
                    const isHidden = hiddenSet.has(ex.id);
                    return (
                      <div
                        key={ex.id}
                        className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className={isHidden ? 'opacity-45 line-through' : ''}>
                          <span className="font-semibold text-[#0A101F] dark:text-white">
                            {ex.name}
                          </span>
                          <span className="text-slate-400 ml-2">
                            {ex.mode} · {ex.category}
                          </span>
                        </div>
                        <button
                          onClick={() => onToggleExerciseVisibility(ex.id)}
                          className={`h-8 px-2.5 rounded-lg inline-flex items-center gap-1 font-semibold cursor-pointer ${
                            isHidden
                              ? 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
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

          {/* SOUNDS & VOICE TAB */}
          {tab === 'sounds' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold">
                      {isSo ? 'Dhawaqa Saacadda' : 'Timer Sound Effects'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {isSo ? 'Shid ama dami codadka tirinta' : 'Enable countdown, start, and finish tones'}
                    </div>
                  </div>
                  <button
                    role="switch"
                    aria-checked={settings.soundEnabled}
                    onClick={() =>
                      onUpdateSettings({ soundEnabled: !settings.soundEnabled })
                    }
                    className={`w-12 h-7 rounded-full p-0.5 cursor-pointer transition-colors ${
                      settings.soundEnabled
                        ? 'bg-[#1D6BFF]'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${
                        settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500">
                    Sound Pack
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SOUND_THEMES.map((st) => (
                      <button
                        key={st.id}
                        onClick={() => {
                          onUpdateSettings({ soundTheme: st.id });
                          playTimerBeep('go', true, st.id, settings.soundVolume);
                        }}
                        className={`h-10 rounded-xl text-xs font-semibold cursor-pointer border transition-colors ${
                          settings.soundTheme === st.id
                            ? 'bg-[#1D6BFF] text-white border-[#1D6BFF]'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-500">
                      Master Volume
                    </span>
                    <span className="font-mono tabular-nums font-bold">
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
                      onUpdateSettings({
                        soundVolume: parseFloat(e.target.value),
                      })
                    }
                    className="w-full accent-[#1D6BFF]"
                  />
                </label>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={() =>
                      playTimerBeep(
                        'tick',
                        true,
                        settings.soundTheme,
                        settings.soundVolume
                      )
                    }
                    className="h-9 px-3.5 rounded-xl bg-slate-100 dark:bg-[#142038] text-xs font-semibold cursor-pointer"
                  >
                    Test Tick
                  </button>
                  <button
                    onClick={() =>
                      playTimerBeep(
                        'go',
                        true,
                        settings.soundTheme,
                        settings.soundVolume
                      )
                    }
                    className="h-9 px-3.5 rounded-xl bg-[#1D6BFF]/15 text-[#1D6BFF] text-xs font-semibold cursor-pointer"
                  >
                    Test Go
                  </button>
                  <button
                    onClick={() =>
                      playTimerBeep(
                        'complete',
                        true,
                        settings.soundTheme,
                        settings.soundVolume
                      )
                    }
                    className="h-9 px-3.5 rounded-xl bg-[#FF6B1A]/15 text-[#FF6B1A] text-xs font-semibold cursor-pointer"
                  >
                    Test Finish
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold">
                    {isSo ? 'Tababaraha Codka (ENG/SO)' : 'Voice Coach (ENG / SO)'}
                  </div>
                  <div className="text-xs text-slate-500">
                    {isSo
                      ? 'Ku dhawaaq bilowga, nasashada, iyo dhammaynta tababarka'
                      : 'Spoken cues for start, rest, and completion'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      speakCoachCue(
                        'Get ready! Start your next set.',
                        'Diyaar garow! Bilow wareegga xiga.',
                        true,
                        settings.language,
                        settings.soundVolume
                      )
                    }
                    className="h-8 px-3 rounded-lg bg-slate-100 dark:bg-[#142038] text-xs font-semibold cursor-pointer"
                  >
                    Test Voice
                  </button>
                  <button
                    role="switch"
                    aria-checked={settings.voiceCoachEnabled}
                    onClick={() =>
                      onUpdateSettings({
                        voiceCoachEnabled: !settings.voiceCoachEnabled,
                      })
                    }
                    className={`w-12 h-7 rounded-full p-0.5 cursor-pointer transition-colors ${
                      settings.voiceCoachEnabled
                        ? 'bg-[#FF6B1A]'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${
                        settings.voiceCoachEnabled
                          ? 'translate-x-5'
                          : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* COACH & DEVELOPER TAB */}
          {tab === 'profiles' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Site Coach Editor */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <h3 className="text-sm font-bold text-[#1D6BFF]">
                  Site Coach Info
                </h3>
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-500">Coach Name</span>
                  <input
                    value={settings.coach.name}
                    onChange={(e) =>
                      onUpdateSettings({
                        coach: { ...settings.coach, name: e.target.value },
                      })
                    }
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-700"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-500">Title</span>
                  <input
                    value={settings.coach.title}
                    onChange={(e) =>
                      onUpdateSettings({
                        coach: { ...settings.coach, title: e.target.value },
                      })
                    }
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-700"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-500">Specialty</span>
                  <input
                    value={settings.coach.specialty}
                    onChange={(e) =>
                      onUpdateSettings({
                        coach: { ...settings.coach, specialty: e.target.value },
                      })
                    }
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-700"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-500">WhatsApp Number</span>
                  <input
                    value={settings.coach.whatsapp}
                    onChange={(e) =>
                      onUpdateSettings({
                        coach: { ...settings.coach, whatsapp: e.target.value },
                      })
                    }
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-700 font-mono"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-500">Bio</span>
                  <textarea
                    rows={2}
                    value={settings.coach.bio}
                    onChange={(e) =>
                      onUpdateSettings({
                        coach: { ...settings.coach, bio: e.target.value },
                      })
                    }
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-700"
                  />
                </label>
              </div>

              {/* Developer Editor */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <h3 className="text-sm font-bold text-[#FF6B1A]">
                  Developer Site Info
                </h3>

                <div className="flex items-center gap-3">
                  <CroppedPortrait
                    src={settings.developer.imageSrc}
                    alt={settings.developer.name}
                    crop={settings.developer.crop}
                    sizeOverride={64}
                  />
                  <button
                    onClick={onOpenCropper}
                    className="h-9 px-3.5 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Crop className="w-3.5 h-3.5" />
                    <span>Crop &amp; Resize Image</span>
                  </button>
                </div>

                <label className="block space-y-1 text-xs">
                  <span className="text-slate-500">Developer Name</span>
                  <input
                    value={settings.developer.name}
                    onChange={(e) =>
                      onUpdateSettings({
                        developer: {
                          ...settings.developer,
                          name: e.target.value,
                        },
                      })
                    }
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-700"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-500">Role</span>
                  <input
                    value={settings.developer.role}
                    onChange={(e) =>
                      onUpdateSettings({
                        developer: {
                          ...settings.developer,
                          role: e.target.value,
                        },
                      })
                    }
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-700"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-500">WhatsApp Number</span>
                  <input
                    value={settings.developer.whatsapp}
                    onChange={(e) =>
                      onUpdateSettings({
                        developer: {
                          ...settings.developer,
                          whatsapp: e.target.value,
                        },
                      })
                    }
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-700 font-mono"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-500">Bio</span>
                  <textarea
                    rows={2}
                    value={settings.developer.bio}
                    onChange={(e) =>
                      onUpdateSettings({
                        developer: {
                          ...settings.developer,
                          bio: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-[#111B30] border border-slate-200 dark:border-slate-700"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
