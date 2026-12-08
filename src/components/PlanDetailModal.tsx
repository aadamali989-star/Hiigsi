import { ArrowLeft, ChevronRight, Clock, Flame, Menu, Play, Timer } from 'lucide-react';
import { t, translateEquipment } from '../data/i18n';
import { AppLanguage, Exercise, WorkoutPlan } from '../types/workout';
import { SafeImage } from './ExerciseVisual';
import { ExerciseArtwork } from './ExerciseArtwork';
import { DifficultyBolts } from './DifficultyBolts';

interface PlanDetailModalProps {
  lang: AppLanguage;
  exerciseMap: Record<string, Exercise>;
  plan: WorkoutPlan;
  challengeBadge?: string;
  restOverrideSec: number | null;
  onClose: () => void;
  onStartPlan: (startIndex?: number) => void;
}

function formatHoldMMSS(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function PlanDetailModal({
  lang,
  exerciseMap,
  plan,
  challengeBadge,
  restOverrideSec,
  onClose,
  onStartPlan,
}: PlanDetailModalProps) {
  const exercises: Exercise[] = plan.exerciseIds
    .map((id) => exerciseMap[id])
    .filter((e): e is Exercise => Boolean(e));

  const targetMuscles = Array.from(
    new Set(exercises.flatMap((e) => e.primaryMuscles))
  );

  const accentIsOrange = plan.mode === 'gym';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-modal-title"
    >
      <div className="relative w-full max-w-2xl max-h-[94vh] flex flex-col rounded-t-3xl sm:rounded-3xl overflow-hidden bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800 shadow-2xl">
        {/* Scrollable Sheet mirroring the Home Workout plan detail screen */}
        <div className="flex-1 overflow-y-auto">
          {/* Full-bleed Hero Cover Photo */}
          <div className="relative h-56 sm:h-64 bg-[#0A101F]">
            <SafeImage
              src={plan.image}
              alt={plan.title}
              className={`w-full h-full object-cover ${plan.imageFocus ?? 'object-center'}`}
              fallbackTitle={plan.title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/35" />

            <button
              onClick={onClose}
              aria-label="Back to dashboard"
              className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>

          {/* Overlapping Rounded Sheet Body */}
          <div className="relative -mt-6 rounded-t-3xl bg-white dark:bg-[#0D1527] px-5 sm:px-6 pt-6 pb-8 space-y-6">
            {/* Title + Meta Row */}
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  {challengeBadge && (
                    <div className="text-xs font-semibold text-[#FF6B1A] mb-1">
                      {challengeBadge}
                    </div>
                  )}
                  <h2
                    id="plan-modal-title"
                    className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A101F] dark:text-white leading-tight"
                  >
                    {plan.title}
                  </h2>
                </div>
                <div className="pt-1 shrink-0">
                  <DifficultyBolts
                    level={plan.level}
                    accent={accentIsOrange ? 'orange' : 'blue'}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Clock className="w-4 h-4 text-slate-400" />
                  {plan.durationMin} {t(lang, 'mins')}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Flame className="w-4 h-4 text-[#FF6B1A]" />
                  {exercises.length} {t(lang, 'exercises')}
                </span>
                <span className="font-mono tabular-nums">
                  ~{plan.calories} kcal
                </span>
              </div>
            </div>

            {/* Prominent Full-Width Pill Start Button (matches screenshot!) */}
            <button
              onClick={() => onStartPlan(0)}
              className={`w-full h-14 rounded-full font-bold text-lg text-white flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-[0.98] cursor-pointer ${
                accentIsOrange
                  ? 'bg-gradient-to-r from-[#FF8A47] to-[#FF6B1A] shadow-[#FF6B1A]/25 hover:brightness-105'
                  : 'bg-gradient-to-r from-[#06B6D4] via-[#1D6BFF] to-[#0B4BFF] shadow-[#1D6BFF]/25 hover:brightness-105'
              }`}
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{t(lang, 'start')}</span>
            </button>

            {/* Quiet Description & Target Muscles */}
            <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {plan.description}
              </p>
              <div className="pt-1">
                <span className="font-semibold text-[#0A101F] dark:text-slate-200">
                  {t(lang, 'equipment')}:{' '}
                </span>
                {plan.equipment.map((eq) => translateEquipment(lang, eq)).join(' · ')}
                <span className="mx-2" aria-hidden="true">
                  /
                </span>
                <span className="font-semibold text-[#0A101F] dark:text-slate-200">
                  {t(lang, 'muscles')}:{' '}
                </span>
                {targetMuscles.slice(0, 5).join(', ')}
              </div>
            </div>

            {/* Animated Exercises List (exact Home Workout screenshot feel!) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#0A101F] dark:text-white">
                  {t(lang, 'exercises')}
                </h3>
                <span className="text-xs font-medium text-slate-400">
                  {t(lang, 'tapToStartThere')}
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {exercises.map((ex, idx) => {
                  const rest = restOverrideSec ?? ex.restSec;
                  return (
                    <button
                      key={ex.id}
                      onClick={() => onStartPlan(idx)}
                      className="w-full py-3.5 flex items-center gap-3.5 text-left hover:bg-slate-50 dark:hover:bg-[#131F37]/70 px-2 -mx-2 rounded-2xl transition-colors cursor-pointer group"
                    >
                      <Menu
                        className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0"
                        aria-hidden="true"
                      />

                      {/* Live Flat-Vector Animated Athlete Tile */}
                      <div className="w-24 h-20 rounded-2xl overflow-hidden shrink-0 border border-slate-200/70 dark:border-slate-700/50 bg-[#F5F8FC]">
                        <ExerciseArtwork exercise={ex} compact />
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="text-base font-bold text-[#0A101F] dark:text-white truncate">
                          {ex.name}
                        </div>
                        <div className="font-mono tabular-nums text-sm font-semibold text-slate-500 dark:text-slate-400">
                          {ex.durationSec
                            ? `${ex.sets} × ${formatHoldMMSS(ex.durationSec)}`
                            : `${ex.sets} × ${ex.reps.replace(' reps', '')}`}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Timer className="w-3 h-3" />
                            {rest}s {t(lang, 'rest').toLowerCase()}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">
                            {translateEquipment(lang, ex.equipment)}
                          </span>
                        </div>
                      </div>

                      <ChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-[#1D6BFF] transition-colors shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
