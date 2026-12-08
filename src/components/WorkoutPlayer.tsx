import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  Flag,
  Flame,
  Image as ImageIcon,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  t,
  translateCategory,
  translateEquipment,
  translateLevel,
} from '../data/i18n';
import {
  AppLanguage,
  BodyCategory,
  Exercise,
  SoundTheme,
  WorkoutMode,
} from '../types/workout';
import { SafeImage } from './ExerciseVisual';
import { ExerciseArtwork } from './ExerciseArtwork';
import { ThreeExerciseStage } from './ThreeExerciseStage';
import { EXERCISES_3D_MAP, mapExerciseTo3DId } from '../data/animations3d';
import { playTimerBeep, speakCoachCue } from '../utils/sound';

export interface ActiveSession {
  title: string;
  mode: WorkoutMode;
  category: BodyCategory;
  exercises: Exercise[];
  startIndex?: number;
  challengeId?: string;
  challengeDay?: number;
}

interface WorkoutPlayerProps {
  lang: AppLanguage;
  session: ActiveSession;
  restOverrideSec: number | null;
  soundEnabled: boolean;
  soundTheme: SoundTheme;
  soundVolume: number;
  voiceCoachEnabled: boolean;
  onToggleSound: () => void;
  onClose: () => void;
  onSaveWorkout: (payload: {
    mode: WorkoutMode;
    title: string;
    category: BodyCategory;
    durationSec: number;
    calories: number;
    setsCompleted: number;
    exercisesCount: number;
    exerciseNames: string[];
    challengeId?: string;
    challengeDay?: number;
  }) => void;
}

function formatMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function WorkoutPlayer({
  lang,
  session,
  restOverrideSec,
  soundEnabled,
  soundTheme,
  soundVolume,
  voiceCoachEnabled,
  onToggleSound,
  onClose,
  onSaveWorkout,
}: WorkoutPlayerProps) {
  const [exIndex, setExIndex] = useState(session.startIndex ?? 0);
  const [currentSet, setCurrentSet] = useState(1);
  const [completedSetsMap, setCompletedSetsMap] = useState<
    Record<string, number[]>
  >({});
  const [visualMode, setVisualMode] = useState<'3d' | 'demo' | 'photo'>('3d');
  const [speed3D, setSpeed3D] = useState<number>(1);
  const [isRunning, setIsRunning] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Rest countdown state
  const [isResting, setIsResting] = useState(false);
  const [restRemaining, setRestRemaining] = useState(0);
  const [restTotal, setRestTotal] = useState(45);

  // Timed exercise hold countdown state (when currentExercise.durationSec is defined)
  const currentExercise = session.exercises[exIndex];
  const nextExercise = session.exercises[exIndex + 1] ?? null;

  const [holdRemaining, setHoldRemaining] = useState<number>(
    currentExercise?.durationSec ?? 0
  );
  const [confirmExit, setConfirmExit] = useState(false);
  const [finishedSummary, setFinishedSummary] = useState<{
    durationSec: number;
    calories: number;
    setsCompleted: number;
    exercisesCount: number;
  } | null>(null);

  const savedRef = useRef(false);
  const accentIsOrange = session.mode === 'gym';

  // Reset timed hold counter when switching exercises or sets
  useEffect(() => {
    setHoldRemaining(currentExercise?.durationSec ?? 0);
  }, [exIndex, currentSet, currentExercise?.durationSec]);

  // Overall workout timer
  useEffect(() => {
    if (!isRunning || finishedSummary) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, finishedSummary]);

  // Rest timer countdown
  useEffect(() => {
    if (!isResting || !isRunning || finishedSummary) return;
    if (restRemaining <= 0) {
      setIsResting(false);
      playTimerBeep('go', soundEnabled, soundTheme, soundVolume);
      speakCoachCue(
        `Start ${currentExercise?.name ?? 'next set'}`,
        `Bilow ${currentExercise?.name ?? 'wareegga xiga'}`,
        voiceCoachEnabled && soundEnabled,
        lang,
        soundVolume
      );
      return;
    }
    const id = window.setInterval(() => {
      setRestRemaining((prev) => {
        const next = prev - 1;
        if (next > 0 && next <= 3) {
          playTimerBeep('tick', soundEnabled, soundTheme, soundVolume);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    isResting,
    isRunning,
    restRemaining,
    finishedSummary,
    soundEnabled,
    soundTheme,
    soundVolume,
    voiceCoachEnabled,
    lang,
    currentExercise?.name,
  ]);

  // Timed exercise hold countdown (for Planks, Jumping Jacks, Mountain Climbers, Farmer's Hold)
  useEffect(() => {
    if (
      isResting ||
      !isRunning ||
      finishedSummary ||
      !currentExercise?.durationSec
    ) {
      return;
    }
    if (holdRemaining <= 0) return;

    const id = window.setInterval(() => {
      setHoldRemaining((prev) => {
        const next = prev - 1;
        if (next > 0 && next <= 3) {
          playTimerBeep('tick', soundEnabled, soundTheme, soundVolume);
        }
        if (next === 0) {
          playTimerBeep('go', soundEnabled, soundTheme, soundVolume);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    isResting,
    isRunning,
    finishedSummary,
    currentExercise?.durationSec,
    holdRemaining,
    soundEnabled,
    soundTheme,
    soundVolume,
  ]);

  const totalSetsCompleted = useMemo(() => {
    return Object.values(completedSetsMap).reduce(
      (sum, arr) => sum + arr.length,
      0
    );
  }, [completedSetsMap]);

  const totalSetsPlanned = useMemo(() => {
    return session.exercises.reduce((sum, ex) => sum + ex.sets, 0);
  }, [session.exercises]);

  const estimatedCalories = useMemo(() => {
    let kcal = 0;
    for (const ex of session.exercises) {
      const doneCount = (completedSetsMap[ex.id] ?? []).length;
      kcal += doneCount * ex.caloriesPerSet;
    }
    if (kcal === 0 && elapsedSec > 10) {
      kcal = Math.max(12, Math.round(elapsedSec * 0.14));
    }
    return kcal;
  }, [completedSetsMap, session.exercises, elapsedSec]);

  const handleFinishWorkout = (explicitSetsOverride?: number) => {
    if (savedRef.current) return;
    savedRef.current = true;
    setIsRunning(false);
    setIsResting(false);
    playTimerBeep('complete', soundEnabled, soundTheme, soundVolume);
    speakCoachCue(
      'Workout complete. Great job!',
      'Tababarkii wuu dhammaaday. Shaqo fiican!',
      voiceCoachEnabled && soundEnabled,
      lang,
      soundVolume
    );

    const setsDone = Math.max(
      explicitSetsOverride ?? totalSetsCompleted,
      1
    );
    const touchedNames = session.exercises
      .filter((ex) => (completedSetsMap[ex.id] ?? []).length > 0)
      .map((ex) => ex.name);
    const names =
      touchedNames.length > 0
        ? touchedNames
        : session.exercises.map((ex) => ex.name);
    const duration = Math.max(elapsedSec, 60);
    const calories = Math.max(estimatedCalories, setsDone * 14);

    onSaveWorkout({
      mode: session.mode,
      title: session.title,
      category: session.category,
      durationSec: duration,
      calories,
      setsCompleted: setsDone,
      exercisesCount: names.length,
      exerciseNames: names,
      challengeId: session.challengeId,
      challengeDay: session.challengeDay,
    });

    setFinishedSummary({
      durationSec: duration,
      calories,
      setsCompleted: setsDone,
      exercisesCount: names.length,
    });
  };

  const handleCompleteCurrentSet = () => {
    if (!currentExercise) return;
    const exId = currentExercise.id;
    const existing = completedSetsMap[exId] ?? [];
    const updatedForEx = existing.includes(currentSet)
      ? existing
      : [...existing, currentSet];

    setCompletedSetsMap((prev) => ({
      ...prev,
      [exId]: updatedForEx,
    }));

    const restDuration = restOverrideSec ?? currentExercise.restSec;

    if (currentSet < currentExercise.sets) {
      setCurrentSet((s) => s + 1);
      setRestTotal(restDuration);
      setRestRemaining(restDuration);
      setIsResting(true);
      setIsRunning(true);
      playTimerBeep('go', soundEnabled, soundTheme, soundVolume);
      speakCoachCue(
        `Rest for ${restDuration} seconds`,
        `Naso ${restDuration} ilbiriqsi`,
        voiceCoachEnabled && soundEnabled,
        lang,
        soundVolume
      );
    } else if (exIndex < session.exercises.length - 1) {
      const upcoming = session.exercises[exIndex + 1];
      setExIndex((idx) => idx + 1);
      setCurrentSet(1);
      setRestTotal(restDuration);
      setRestRemaining(restDuration);
      setIsResting(true);
      setIsRunning(true);
      playTimerBeep('go', soundEnabled, soundTheme, soundVolume);
      speakCoachCue(
        `Rest. Next exercise is ${upcoming.name}`,
        `Naso. Jimicsiga xiga waa ${upcoming.name}`,
        voiceCoachEnabled && soundEnabled,
        lang,
        soundVolume
      );
    } else {
      handleFinishWorkout(totalSetsCompleted + (existing.includes(currentSet) ? 0 : 1));
    }
  };

  const handleJumpExercise = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= session.exercises.length) return;
    setIsResting(false);
    setExIndex(targetIdx);
    const targetEx = session.exercises[targetIdx];
    const done = completedSetsMap[targetEx.id] ?? [];
    const nextIncomplete =
      Array.from({ length: targetEx.sets }, (_, i) => i + 1).find(
        (s) => !done.includes(s)
      ) ?? 1;
    setCurrentSet(nextIncomplete);
  };

  // =========================================================================
  // WORKOUT COMPLETE SCREEN
  // =========================================================================
  if (finishedSummary) {
    return (
      <div
        className="fixed inset-0 z-50 bg-[#070C18] text-white flex flex-col items-center justify-center p-6 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label="Workout complete"
      >
        <div className="w-full max-w-md rounded-3xl bg-[#0E172A] border border-slate-800 p-7 text-center space-y-6 shadow-2xl">
          <div
            className={`w-18 h-18 mx-auto rounded-2xl flex items-center justify-center ${
              accentIsOrange
                ? 'bg-[#FF6B1A]/15 text-[#FF6B1A]'
                : 'bg-[#1D6BFF]/15 text-[#1D6BFF]'
            }`}
          >
            <Trophy className="w-10 h-10" />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-emerald-400">
              {t(lang, 'savedToHistory')}
              {session.challengeDay
                ? ` · ${t(lang, 'day')} ${session.challengeDay}`
                : ''}
            </div>
            <h2 className="font-display text-4xl font-extrabold tracking-tight">
              {t(lang, 'workoutComplete')}
            </h2>
            <p className="text-sm text-slate-400">{session.title}</p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-2xl bg-[#131F38] p-3.5">
              <div className="font-mono tabular-nums text-xl font-bold text-white">
                {formatMMSS(finishedSummary.durationSec)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {t(lang, 'duration')}
              </div>
            </div>
            <div className="rounded-2xl bg-[#131F38] p-3.5">
              <div className="font-mono tabular-nums text-xl font-bold text-[#FF6B1A]">
                {finishedSummary.calories}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {t(lang, 'estKcal')}
              </div>
            </div>
            <div className="rounded-2xl bg-[#131F38] p-3.5">
              <div className="font-mono tabular-nums text-xl font-bold text-[#4B8BFF]">
                {finishedSummary.setsCompleted}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {t(lang, 'setsDone')}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`w-full h-12 rounded-2xl font-display text-lg font-extrabold tracking-wide text-white transition-transform active:scale-[0.98] cursor-pointer ${
              accentIsOrange
                ? 'bg-[#FF6B1A] hover:bg-[#EA580C]'
                : 'bg-[#1D6BFF] hover:bg-[#1456D9]'
            }`}
          >
            {t(lang, 'backToDashboard')}
          </button>
        </div>
      </div>
    );
  }

  if (!currentExercise) return null;

  const doneSetsForCurrent = completedSetsMap[currentExercise.id] ?? [];
  const restPct =
    restTotal > 0 ? Math.min(100, Math.round((restRemaining / restTotal) * 100)) : 0;
  const ringRadius = 62;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - restPct / 100);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#F4F6FA] dark:bg-[#070C18] text-[#0A101F] dark:text-white flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={`Workout player: ${session.title}`}
    >
      {/* Top Bar */}
      <header className="shrink-0 px-4 sm:px-6 pt-3 pb-2 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0A1121]/90 backdrop-blur-md space-y-2.5">
        {/* Segmented Exercise Progress Bar */}
        <div className="flex items-center gap-1.5">
          {session.exercises.map((ex, idx) => {
            const done = (completedSetsMap[ex.id] ?? []).length >= ex.sets;
            const active = idx === exIndex;
            return (
              <button
                key={ex.id}
                onClick={() => handleJumpExercise(idx)}
                aria-label={`Jump to exercise ${idx + 1}: ${ex.name}`}
                className={`h-1.5 flex-1 rounded-full transition-all cursor-pointer ${
                  done
                    ? 'bg-emerald-500'
                    : active
                    ? accentIsOrange
                      ? 'bg-[#FF6B1A]'
                      : 'bg-[#1D6BFF]'
                    : 'bg-slate-200 dark:bg-slate-800'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => setConfirmExit(true)}
            aria-label="Exit workout"
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center min-w-0">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
              {session.title}
            </div>
            <div className="font-mono tabular-nums text-xs font-bold flex items-center justify-center gap-2.5">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#1D6BFF]" />
                {formatMMSS(elapsedSec)}
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#FF6B1A]" />
                {estimatedCalories} kcal
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span>
                {exIndex + 1}/{session.exercises.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute timer beeps' : 'Enable timer beeps'}
              className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-5 h-5 text-[#1D6BFF]" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-400" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Media / Rest Countdown */}
          <div className="lg:col-span-7 space-y-4">
            {isResting ? (
              <div className="aspect-[16/11] sm:aspect-[16/10] w-full rounded-3xl bg-gradient-to-br from-[#0A1326] via-[#0F1E3A] to-[#070C18] border border-slate-800 text-white p-6 flex flex-col items-center justify-between relative overflow-hidden">
                <div className="text-center">
                  <div className="text-xs font-bold tracking-widest text-[#FF8A47]">
                    {t(lang, 'restAndRecover')}
                  </div>
                  <div className="text-sm text-slate-300 mt-0.5">
                    {t(lang, 'nextUp')}: {currentExercise.name} — {currentSet}/
                    {currentExercise.sets}
                  </div>
                </div>

                {/* Circular SVG Countdown Ring */}
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 144 144">
                    <circle
                      cx="72"
                      cy="72"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="10"
                    />
                    <circle
                      cx="72"
                      cy="72"
                      r={ringRadius}
                      fill="none"
                      stroke={accentIsOrange ? '#FF6B1A' : '#1D6BFF'}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringOffset}
                      className="transition-all duration-300"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono tabular-nums text-4xl font-bold">
                      {formatMMSS(restRemaining)}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {isRunning ? t(lang, 'countingDown') : t(lang, 'paused')}
                    </span>
                  </div>
                </div>

                {/* Rest Adjustment Controls */}
                <div className="flex items-center gap-2.5 flex-wrap justify-center">
                  <button
                    onClick={() =>
                      setRestRemaining((r) => Math.max(5, r - 15))
                    }
                    className="h-10 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-mono tabular-nums font-bold cursor-pointer"
                  >
                    -15s
                  </button>
                  <button
                    onClick={() => {
                      setRestRemaining((r) => r + 15);
                      setRestTotal((t) => t + 15);
                    }}
                    className="h-10 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-mono tabular-nums font-bold cursor-pointer"
                  >
                    +15s
                  </button>
                  <button
                    onClick={() => {
                      setIsResting(false);
                      playTimerBeep('go', soundEnabled, soundTheme, soundVolume);
                    }}
                    className={`h-10 px-5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      accentIsOrange
                        ? 'bg-[#FF6B1A] hover:bg-[#EA580C]'
                        : 'bg-[#1D6BFF] hover:bg-[#1456D9]'
                    }`}
                  >
                    <SkipForward className="w-4 h-4" />
                    <span>{t(lang, 'skipRest')}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative aspect-[16/11] sm:aspect-[16/10] w-full rounded-3xl overflow-hidden bg-[#070D1B] border border-slate-200 dark:border-slate-800 shadow-lg">
                {visualMode === '3d' ? (
                  <ThreeExerciseStage
                    exerciseId={mapExerciseTo3DId(currentExercise)}
                    variation={
                      currentExercise.level === 'Beginner'
                        ? 'beginner'
                        : currentExercise.level === 'Advanced'
                        ? 'advanced'
                        : 'standard'
                    }
                    isPlaying={isRunning}
                    speed={speed3D}
                    loop
                    highlightMuscles
                    cameraPreset={
                      EXERCISES_3D_MAP[mapExerciseTo3DId(currentExercise)]
                        .defaultCamera
                    }
                    autoRotate={false}
                  />
                ) : visualMode === 'photo' && currentExercise.image ? (
                  <>
                    <SafeImage
                      src={currentExercise.image}
                      alt={currentExercise.name}
                      className={`w-full h-full object-cover ${
                        currentExercise.imageFocus ?? 'object-center'
                      }`}
                      fallbackTitle={currentExercise.name}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
                  </>
                ) : (
                  <div className="w-full h-full bg-[#F5F8FC]">
                    <ExerciseArtwork
                      exercise={currentExercise}
                      paused={!isRunning}
                    />
                  </div>
                )}

                {/* 3D / 2D Animation / Photo Switcher */}
                <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-1 p-1 rounded-xl bg-[#0A101F]/80 backdrop-blur-md">
                  <button
                    onClick={() => setVisualMode('3d')}
                    className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                      visualMode === '3d'
                        ? 'bg-[#FF6B1A] text-white'
                        : 'text-white/80 hover:text-white'
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>3D</span>
                  </button>
                  <button
                    onClick={() => setVisualMode('demo')}
                    className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                      visualMode === 'demo'
                        ? 'bg-[#1D6BFF] text-white'
                        : 'text-white/80 hover:text-white'
                    }`}
                  >
                    <Film className="w-3.5 h-3.5" />
                    <span>{t(lang, 'animation')}</span>
                  </button>
                  {currentExercise.image && (
                    <button
                      onClick={() => setVisualMode('photo')}
                      className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                        visualMode === 'photo'
                          ? 'bg-white text-[#0A101F]'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{t(lang, 'photo')}</span>
                    </button>
                  )}
                </div>

                {/* Slow-mo quick toggle when in 3D view */}
                {visualMode === '3d' && (
                  <button
                    onClick={() =>
                      setSpeed3D((s) => (s === 1 ? 0.5 : s === 0.5 ? 0.25 : 1))
                    }
                    className="absolute top-3.5 right-3.5 z-20 h-9 px-3 rounded-xl bg-[#0A101F]/80 backdrop-blur-md border border-white/10 text-xs font-mono font-bold text-white cursor-pointer"
                  >
                    {speed3D}×
                  </button>
                )}

                {/* Paused scrim indicator */}
                {!isRunning && (
                  <div className="absolute inset-0 z-10 bg-black/45 flex items-center justify-center pointer-events-none">
                    <span className="font-display text-3xl font-extrabold tracking-widest text-white uppercase">
                      {t(lang, 'paused')}
                    </span>
                  </div>
                )}

                <div
                  className={`absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-mono tabular-nums pointer-events-none ${
                    visualMode === 'demo'
                      ? 'text-slate-600 font-semibold'
                      : 'text-white/90'
                  }`}
                >
                  <span>Tempo {currentExercise.tempo}</span>
                  <span>
                    {t(lang, 'rest')} {restOverrideSec ?? currentExercise.restSec}s
                  </span>
                </div>
              </div>
            )}

            {/* Next Exercise Preview Bar */}
            <div className="rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-slate-400">
                  {nextExercise ? t(lang, 'nextExercise') : t(lang, 'finalExercise')}
                </div>
                <div className="text-sm font-bold text-[#0A101F] dark:text-white truncate">
                  {nextExercise
                    ? `${nextExercise.name} (${nextExercise.sets} × ${nextExercise.reps})`
                    : t(lang, 'finalExerciseHint')}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleJumpExercise(exIndex - 1)}
                  disabled={exIndex === 0}
                  aria-label="Previous exercise"
                  className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleJumpExercise(exIndex + 1)}
                  disabled={!nextExercise}
                  aria-label="Next exercise"
                  className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Sets/Reps + Instructions */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {translateCategory(lang, currentExercise.category)} ·{' '}
                  {translateEquipment(lang, currentExercise.equipment)} ·{' '}
                  {translateLevel(lang, currentExercise.level)}
                </div>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-none text-[#0A101F] dark:text-white">
                  {currentExercise.name}
                </h1>
              </div>

              {/* Big Target Reps or Timed Hold Counter */}
              <div className="flex items-end justify-between pt-1 pb-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {currentExercise.durationSec
                      ? t(lang, 'holdTimer')
                      : t(lang, 'targetReps')}
                  </div>
                  <div
                    className={`font-mono tabular-nums text-3xl font-bold ${
                      accentIsOrange ? 'text-[#FF6B1A]' : 'text-[#1D6BFF]'
                    }`}
                  >
                    {currentExercise.durationSec
                      ? formatMMSS(holdRemaining)
                      : currentExercise.reps}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t(lang, 'activeSet')}
                  </div>
                  <div className="font-mono tabular-nums text-xl font-bold text-[#0A101F] dark:text-white">
                    {currentSet} / {currentExercise.sets}
                  </div>
                </div>
              </div>

              {/* Reset hold timer button if time-based */}
              {currentExercise.durationSec && !isResting && (
                <button
                  onClick={() =>
                    setHoldRemaining(currentExercise.durationSec ?? 45)
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#1D6BFF] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restart {currentExercise.durationSec}s</span>
                </button>
              )}

              {/* Clickable Set Circles */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{t(lang, 'setsProgress')}</span>
                  <span className="font-mono tabular-nums">
                    {totalSetsCompleted}/{totalSetsPlanned} {t(lang, 'total')}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {Array.from(
                    { length: currentExercise.sets },
                    (_, i) => i + 1
                  ).map((setNum) => {
                    const isDone = doneSetsForCurrent.includes(setNum);
                    const isCurrent = setNum === currentSet && !isDone;
                    return (
                      <button
                        key={setNum}
                        onClick={() => setCurrentSet(setNum)}
                        className={`h-11 rounded-xl font-mono tabular-nums text-xs font-bold flex items-center justify-center gap-1 border transition-colors cursor-pointer ${
                          isDone
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : isCurrent
                            ? accentIsOrange
                              ? 'border-[#FF6B1A] bg-[#FF6B1A]/12 text-[#FF6B1A]'
                              : 'border-[#1D6BFF] bg-[#1D6BFF]/12 text-[#1D6BFF]'
                            : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-4 h-4 stroke-[3]" />
                        ) : (
                          `Set ${setNum}`
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Instructions & Target Muscles */}
            <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-[#0A101F] dark:text-white mb-2.5">
                  {t(lang, 'instructions')}
                </h2>
                <ol className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {currentExercise.instructions.map((step, i) => (
                    <li key={i} className="flex gap-2.5 leading-relaxed">
                      <span className="font-mono tabular-nums text-xs font-bold text-[#1D6BFF] mt-0.5 shrink-0">
                        {i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                <p className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-[#FF6B1A]">
                    {t(lang, 'formTip')}:{' '}
                  </span>
                  {currentExercise.tips}
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-[#0A101F] dark:text-slate-200">
                    {t(lang, 'primaryMuscles')}:{' '}
                  </span>
                  {currentExercise.primaryMuscles.join(' · ')}
                </p>
                {currentExercise.secondaryMuscles.length > 0 && (
                  <p className="text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-[#0A101F] dark:text-slate-200">
                      {t(lang, 'secondary')}:{' '}
                    </span>
                    {currentExercise.secondaryMuscles.join(' · ')}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sticky Action Controls (Start/Pause, Complete Set / Rest, Finish) */}
      <footer className="shrink-0 px-4 sm:px-6 py-3 pb-safe border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0A1121]/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto flex items-center gap-2.5 sm:gap-3">
          {/* Start / Pause */}
          <button
            onClick={() => setIsRunning((r) => !r)}
            className="h-12 px-4 sm:px-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#131F38] hover:bg-slate-200 dark:hover:bg-[#1B2B4B] text-sm font-semibold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4" />
                <span>{t(lang, 'pause')}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>{t(lang, 'start')}</span>
              </>
            )}
          </button>

          {/* Primary Action: Complete Set (triggers rest countdown) OR Skip Rest */}
          <button
            onClick={
              isResting
                ? () => {
                    setIsResting(false);
                    playTimerBeep('go', soundEnabled, soundTheme, soundVolume);
                  }
                : handleCompleteCurrentSet
            }
            className={`flex-1 h-12 rounded-2xl font-display text-lg font-extrabold tracking-wide text-white flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer ${
              accentIsOrange
                ? 'bg-[#FF6B1A] hover:bg-[#EA580C]'
                : 'bg-[#1D6BFF] hover:bg-[#1456D9]'
            }`}
          >
            {isResting ? (
              <>
                <SkipForward className="w-5 h-5" />
                <span className="uppercase">{t(lang, 'skipRest')}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span className="uppercase">
                  {currentSet < currentExercise.sets
                    ? `${t(lang, 'doneSet')} ${currentSet}`
                    : nextExercise
                    ? t(lang, 'nextExercise')
                    : t(lang, 'completeWorkout')}
                </span>
              </>
            )}
          </button>

          {/* Finish & Save */}
          <button
            onClick={() => handleFinishWorkout()}
            className="h-12 px-4 sm:px-5 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Flag className="w-4 h-4" />
            <span>{t(lang, 'finish')}</span>
          </button>
        </div>
      </footer>

      {/* Inline Exit Confirmation Dialog (no window.confirm) */}
      {confirmExit && (
        <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-[#0A101F] dark:text-white">
              {t(lang, 'leaveWorkout')}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t(lang, 'leaveWorkoutDesc')}
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => {
                  setConfirmExit(false);
                  handleFinishWorkout();
                }}
                className="w-full h-11 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-sm font-semibold cursor-pointer"
              >
                {t(lang, 'finishAndSave')}
              </button>
              <button
                onClick={onClose}
                className="w-full h-11 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-sm font-semibold cursor-pointer"
              >
                {t(lang, 'discardAndExit')}
              </button>
              <button
                onClick={() => setConfirmExit(false)}
                className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold cursor-pointer"
              >
                {t(lang, 'continueTraining')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
