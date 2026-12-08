import { useCallback, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Dumbbell,
  Flame,
  Home,
  Orbit,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  CameraPreset,
  EXERCISES_3D,
  EXERCISES_3D_MAP,
  MUSCLE_LABELS,
} from '../data/animations3d';
import {
  AppLanguage,
  Exercise3DId,
  VariationLevel,
  WorkoutMode,
} from '../types/workout';
import { ThreeExerciseStage } from './ThreeExerciseStage';

interface Studio3DViewProps {
  lang: AppLanguage;
  initialMode: WorkoutMode;
}

const SPEED_OPTIONS = [0.25, 0.5, 1, 1.5] as const;

const CAMERA_OPTIONS: Array<{
  id: CameraPreset;
  labelEn: string;
  labelSo: string;
}> = [
  { id: 'angle', labelEn: '3/4 View', labelSo: '3/4' },
  { id: 'front', labelEn: 'Front', labelSo: 'Hore' },
  { id: 'side', labelEn: 'Side', labelSo: 'Dhinac' },
  { id: 'back', labelEn: 'Back', labelSo: 'Dambe' },
];

const VARIATION_OPTIONS: Array<{
  id: VariationLevel;
  labelEn: string;
  labelSo: string;
}> = [
  { id: 'beginner', labelEn: 'Beginner', labelSo: 'Bilow' },
  { id: 'standard', labelEn: 'Standard', labelSo: 'Caadi' },
  { id: 'advanced', labelEn: 'Advanced', labelSo: 'Sare' },
];

export function Studio3DView({ lang, initialMode }: Studio3DViewProps) {
  const isSo = lang === 'so';
  const [filterMode, setFilterMode] = useState<WorkoutMode>(initialMode);
  const [selectedId, setSelectedId] = useState<Exercise3DId>(
    initialMode === 'gym' ? 'bench-press' : 'push-ups'
  );
  const [variation, setVariation] = useState<VariationLevel>('standard');
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [loop, setLoop] = useState(true);
  const [highlightMuscles, setHighlightMuscles] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>(
    EXERCISES_3D_MAP[initialMode === 'gym' ? 'bench-press' : 'push-ups']
      .defaultCamera
  );
  const [autoRotate, setAutoRotate] = useState(false);
  const [progress, setProgress] = useState(0);
  const [repCount, setRepCount] = useState(0);
  const [scrubProgress, setScrubProgress] = useState<number | null>(null);
  const [replaySignal, setReplaySignal] = useState(0);

  const modeList = useMemo(
    () => EXERCISES_3D.filter((e) => e.mode === filterMode),
    [filterMode]
  );

  const spec = EXERCISES_3D_MAP[selectedId];
  const activeVariation = spec.variations[variation];
  const isGym = spec.mode === 'gym';

  const handleSelectExercise = (id: Exercise3DId) => {
    setSelectedId(id);
    setCameraPreset(EXERCISES_3D_MAP[id].defaultCamera);
    setScrubProgress(null);
    setProgress(0);
    setRepCount(0);
    setIsPlaying(true);
  };

  const handleSwitchMode = (nextMode: WorkoutMode) => {
    setFilterMode(nextMode);
    const first = EXERCISES_3D.find((e) => e.mode === nextMode);
    if (first) {
      handleSelectExercise(first.id);
    }
  };

  const handleProgress = useCallback((p: number, reps: number) => {
    setProgress(p);
    setRepCount(reps);
  }, []);

  const handleCompleteSingleRep = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleReplay = () => {
    setScrubProgress(null);
    setProgress(0);
    setReplaySignal((n) => n + 1);
    setIsPlaying(true);
  };

  const phaseIndex = progress < 0.28 ? 0 : progress < 0.72 ? 1 : 2;
  const currentPhaseLabel = spec.phaseLabels[phaseIndex];

  return (
    <div className="space-y-6">
      {/* Header + Home / Gym Mode Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-[#1D6BFF] mb-1">
            <Box className="w-3.5 h-3.5" />
            <span>
              {isSo ? 'DHAQDHAQAAQA 3D EE JIRKA' : 'INTERACTIVE 3D FORM STUDIO'}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A101F] dark:text-white leading-none">
            {isSo
              ? 'Baro Farsamada Saxda ah (3D)'
              : '3D Human Exercise Animations'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            {isSo
              ? '14 jimicsi oo 3D ah (7 Guriga + 7 Gym) oo leh aragti 360°, slow-motion, iyo iftiiminta muruqyada.'
              : '14 realistic interactive 3D demonstrations (7 Home + 7 Gym) with 360° rotation, slow-motion, and live muscle highlighting.'}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-slate-200/80 dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 self-start md:self-auto shrink-0">
          <button
            onClick={() => handleSwitchMode('home')}
            className={`h-10 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              filterMode === 'home'
                ? 'bg-[#1D6BFF] text-white shadow-md shadow-[#1D6BFF]/25'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>{isSo ? 'Guriga (7)' : 'Home Animations (7)'}</span>
          </button>
          <button
            onClick={() => handleSwitchMode('gym')}
            className={`h-10 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              filterMode === 'gym'
                ? 'bg-[#FF6B1A] text-white shadow-md shadow-[#FF6B1A]/25'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Dumbbell className="w-4 h-4" />
            <span>{isSo ? 'Gym-ka (7)' : 'Gym Animations (7)'}</span>
          </button>
        </div>
      </div>

      {/* Horizontal Exercise Selector Rail (7 Home or 7 Gym) */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {modeList.map((item) => {
          const active = item.id === selectedId;
          return (
            <button
              key={item.id}
              onClick={() => handleSelectExercise(item.id)}
              className={`px-4 py-2.5 rounded-2xl border text-left shrink-0 transition-all cursor-pointer ${
                active
                  ? item.mode === 'gym'
                    ? 'bg-[#FF6B1A] border-[#FF6B1A] text-white shadow-lg shadow-[#FF6B1A]/20'
                    : 'bg-[#1D6BFF] border-[#1D6BFF] text-white shadow-lg shadow-[#1D6BFF]/20'
                  : 'bg-white dark:bg-[#0E172A] border-slate-200 dark:border-slate-800 text-[#0A101F] dark:text-white hover:border-[#1D6BFF]/60'
              }`}
            >
              <div className="text-sm font-bold whitespace-nowrap leading-tight">
                {item.name}
              </div>
              <div
                className={`text-[11px] whitespace-nowrap mt-0.5 ${
                  active ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {isSo ? item.targetSummarySo : item.targetSummary}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Studio Grid: 3D Viewport (Left 7 cols) + Guidance Panel (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 3D Stage + Interactive Playback Bar */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-3xl overflow-hidden bg-[#070D1B] border border-slate-800 shadow-2xl h-[370px] sm:h-[470px]">
            <ThreeExerciseStage
              exerciseId={selectedId}
              variation={variation}
              isPlaying={isPlaying}
              speed={speed}
              loop={loop}
              highlightMuscles={highlightMuscles}
              cameraPreset={cameraPreset}
              autoRotate={autoRotate}
              scrubProgress={scrubProgress}
              replaySignal={replaySignal}
              onProgress={handleProgress}
              onCompleteSingleRep={handleCompleteSingleRep}
            />

            {/* Top-Left Camera Angle Controls */}
            <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#070C18]/80 backdrop-blur-md border border-white/10">
              {CAMERA_OPTIONS.map((cam) => (
                <button
                  key={cam.id}
                  onClick={() => {
                    setAutoRotate(false);
                    setCameraPreset(cam.id);
                  }}
                  className={`h-8 px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    cameraPreset === cam.id && !autoRotate
                      ? isGym
                        ? 'bg-[#FF6B1A] text-white'
                        : 'bg-[#1D6BFF] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isSo ? cam.labelSo : cam.labelEn}
                </button>
              ))}
              <button
                onClick={() => setAutoRotate((r) => !r)}
                title="360° Auto-Rotate"
                className={`h-8 px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  autoRotate
                    ? 'bg-emerald-500 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Orbit className="w-3.5 h-3.5" />
                <span>360°</span>
              </button>
            </div>

            {/* Top-Right Muscle Glow Toggle */}
            <button
              onClick={() => setHighlightMuscles((h) => !h)}
              className={`absolute top-3 right-3 z-10 h-9 px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 backdrop-blur-md border transition-colors cursor-pointer ${
                highlightMuscles
                  ? 'bg-[#FF6B1A]/90 border-[#FF8A47] text-white'
                  : 'bg-[#070C18]/80 border-white/10 text-slate-300'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isSo ? 'Muruqyada' : 'Muscles'}:{' '}
                {highlightMuscles ? 'ON' : 'OFF'}
              </span>
            </button>

            {/* Bottom Floating Phase Indicator & Orbit Hint */}
            <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
              <div className="px-3 py-1.5 rounded-xl bg-[#070C18]/80 backdrop-blur-md border border-white/10 text-xs font-semibold text-white flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                <span>{currentPhaseLabel}</span>
                <span className="font-mono text-[11px] text-slate-400">
                  · Rep {repCount + 1}
                </span>
              </div>
              <div className="hidden sm:block px-2.5 py-1 rounded-lg bg-[#070C18]/70 text-[11px] text-slate-300">
                {isSo
                  ? 'Jiid si aad u wareejiso 360°'
                  : 'Drag to rotate 360° · Scroll to zoom'}
              </div>
            </div>
          </div>

          {/* Interactive Playback & Slow-Motion Control Deck */}
          <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
            {/* Phase Scrubber */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <span>{spec.phaseLabels[0]}</span>
                <span className="font-semibold text-[#FF6B1A]">
                  {spec.phaseLabels[1]}
                </span>
                <span>{spec.phaseLabels[2]}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.005}
                value={scrubProgress ?? progress}
                aria-label="Scrub animation phase"
                onPointerDown={() => {
                  setScrubProgress(progress);
                  setIsPlaying(false);
                }}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setScrubProgress(v);
                  setProgress(v);
                }}
                onPointerUp={() => setScrubProgress(null)}
                className="w-full accent-[#1D6BFF] cursor-pointer"
              />
            </div>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (progress >= 0.99 && !loop) {
                      handleReplay();
                    } else {
                      setScrubProgress(null);
                      setIsPlaying((p) => !p);
                    }
                  }}
                  className={`h-10 px-4 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer ${
                    isGym
                      ? 'bg-[#FF6B1A] hover:bg-[#EA580C]'
                      : 'bg-[#1D6BFF] hover:bg-[#1456D9]'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>{isSo ? 'Haki' : 'Pause'}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>{isSo ? 'Bilow' : 'Play'}</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleReplay}
                  className="h-10 px-3.5 rounded-xl bg-slate-100 dark:bg-[#142038] hover:bg-slate-200 dark:hover:bg-[#1E2E50] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isSo ? 'Ku Celi' : 'Replay'}</span>
                </button>

                <button
                  onClick={() => setLoop((l) => !l)}
                  aria-pressed={loop}
                  className={`h-10 px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    loop
                      ? 'bg-[#1D6BFF]/12 border-[#1D6BFF]/40 text-[#1D6BFF] dark:text-[#60A5FA]'
                      : 'bg-slate-100 dark:bg-[#142038] border-transparent text-slate-500'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {loop ? (isSo ? 'Wareeg: ON' : 'Repeat') : '1 Rep'}
                  </span>
                </button>
              </div>

              {/* Slow-Motion Speed Selector */}
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#142038]">
                {SPEED_OPTIONS.map((sp) => (
                  <button
                    key={sp}
                    onClick={() => setSpeed(sp)}
                    className={`h-8 px-2.5 rounded-lg font-mono text-[11px] font-bold cursor-pointer transition-colors ${
                      speed === sp
                        ? 'bg-[#0A101F] dark:bg-white text-white dark:text-[#0A101F]'
                        : 'text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    {sp}×
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Start & End Position Comparison Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-4 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#1D6BFF]">
                {isSo ? '1. Bilowga (Start Position)' : '1. Starting Position'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {spec.startPosition}
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-4 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B1A]">
                {isSo ? '2. Dhamaadka (End Position)' : '2. Ending / Peak Position'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {spec.endPosition}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Exercise Info, Muscle Legend, Variations, Instructions & Mistakes */}
        <div className="lg:col-span-5 space-y-4">
          {/* Title & Highlighted Target Muscles */}
          <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {spec.mode === 'home'
                  ? isSo
                    ? 'Tababarka Guriga'
                    : 'Home Workout'
                  : isSo
                  ? 'Tababarka Gym-ka'
                  : 'Gym Workout'}{' '}
                · {spec.equipmentLabel}
              </div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#0A101F] dark:text-white leading-tight mt-0.5">
                {isSo ? spec.nameSo : spec.name}
              </h2>
            </div>

            {/* Muscle Highlight Color Legend */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold flex items-center gap-1.5 text-[#0A101F] dark:text-white">
                <Flame className="w-3.5 h-3.5 text-[#FF6B1A]" />
                <span>
                  {isSo ? 'Muruqyada Shaqeynaya' : 'Highlighted Muscle Groups'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {spec.primaryMuscles.map((m) => (
                  <span
                    key={m}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FF6B1A]/15 text-[#FF6B1A] text-[11px] font-bold"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#FF6B1A]" />
                    {isSo ? MUSCLE_LABELS[m].so : MUSCLE_LABELS[m].en}
                  </span>
                ))}
                {spec.secondaryMuscles.map((m) => (
                  <span
                    key={m}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1D6BFF]/12 text-[#1D6BFF] dark:text-[#60A5FA] text-[11px] font-semibold"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#1D6BFF]" />
                    {isSo ? MUSCLE_LABELS[m].so : MUSCLE_LABELS[m].en}
                  </span>
                ))}
              </div>
            </div>

            {/* Beginner / Standard / Advanced Variations (live updates 3D kinematics!) */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold text-[#0A101F] dark:text-white">
                {isSo ? 'Heerarka Jimicsiga (Variations)' : 'Exercise Variations'}
              </div>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#142038]">
                {VARIATION_OPTIONS.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setVariation(v.id)}
                    className={`h-8 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      variation === v.id
                        ? isGym
                          ? 'bg-[#FF6B1A] text-white'
                          : 'bg-[#1D6BFF] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isSo ? v.labelSo : v.labelEn}
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#070C18] border border-slate-200/70 dark:border-slate-800 p-3 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{activeVariation.title}</span>
                  <span className="font-mono text-[#1D6BFF] dark:text-[#60A5FA]">
                    {activeVariation.setsReps}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeVariation.cue}
                </p>
              </div>
            </div>
          </div>

          {/* Step-by-Step Technique Instructions */}
          <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-2 text-[#0A101F] dark:text-white">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>
                {isSo
                  ? 'Tilmaamaha Tallaabo-Tallaabo'
                  : 'Step-by-Step Technique'}
              </span>
            </h3>
            <ol className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {spec.steps.map((step, i) => (
                <li key={i} className="flex gap-2.5 leading-relaxed">
                  <span className="font-mono text-xs font-bold text-[#1D6BFF] mt-0.5 shrink-0">
                    {i + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Common Mistakes & Safety Tips */}
          <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <AlertTriangle className="w-4 h-4" />
                <span>
                  {isSo ? 'Khaladaadka Caadiga ah' : 'Common Mistakes & Fixes'}
                </span>
              </h3>
              <div className="space-y-2">
                {spec.mistakes.map((m, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-amber-500/8 border border-amber-500/20 p-3 text-xs space-y-1"
                  >
                    <div className="font-bold text-[#0A101F] dark:text-white">
                      ✕ {m.mistake}
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        Fix:{' '}
                      </span>
                      {m.fix}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <h3 className="text-sm font-bold flex items-center gap-2 text-[#1D6BFF] dark:text-[#60A5FA]">
                <ShieldAlert className="w-4 h-4" />
                <span>{isSo ? 'Talooyinka Badbaadada' : 'Safety Tips'}</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {spec.safetyTips.map((tip, i) => (
                  <li key={i} className="leading-relaxed">
                    • {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
