import { Check, ChevronRight, Flame, Play, X } from 'lucide-react';
import { Challenge, WorkoutPlan } from '../types/workout';
import { getChallengePlanForDay } from '../data/workouts';
import { SafeImage } from './ExerciseVisual';
import { DifficultyBolts } from './DifficultyBolts';

interface ChallengeDetailModalProps {
  challenge: Challenge;
  completedDays: number[];
  onClose: () => void;
  onStartDay: (challenge: Challenge, day: number, plan: WorkoutPlan) => void;
}

export function ChallengeDetailModal({
  challenge,
  completedDays,
  onClose,
  onStartDay,
}: ChallengeDetailModalProps) {
  const completedSet = new Set(completedDays);
  let nextDay = 1;
  for (let d = 1; d <= challenge.totalDays; d++) {
    if (!completedSet.has(d)) {
      nextDay = d;
      break;
    }
    if (d === challenge.totalDays) nextDay = challenge.totalDays;
  }

  const pct = Math.round((completedDays.length / challenge.totalDays) * 100);
  const nextPlan = getChallengePlanForDay(challenge, nextDay);
  const days = Array.from({ length: challenge.totalDays }, (_, i) => i + 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="challenge-modal-title"
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl overflow-hidden bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800 shadow-2xl">
        {/* Hero Cover */}
        <div className="relative h-52 sm:h-60 shrink-0 bg-[#0A101F]">
          <SafeImage
            src={challenge.image}
            alt={challenge.title}
            className={`w-full h-full object-cover ${challenge.imageFocus ?? 'object-center'}`}
            fallbackTitle={challenge.title}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070C18] via-[#070C18]/55 to-black/25" />

          <button
            onClick={onClose}
            aria-label="Close challenge details"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 text-white">
            <div className="flex items-center gap-2 text-xs text-slate-200 font-medium mb-1">
              <span>{challenge.totalDays}-Day Challenge</span>
              <span aria-hidden="true">·</span>
              <span>{challenge.mode === 'home' ? 'Home Workout' : 'Gym Workout'}</span>
              <span aria-hidden="true">·</span>
              <span>{challenge.focus}</span>
            </div>
            <h2
              id="challenge-modal-title"
              className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-none"
            >
              {challenge.title}
            </h2>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-white/20 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    challenge.accent === 'orange'
                      ? 'bg-[#FF6B1A]'
                      : 'bg-[#1D6BFF]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="font-mono tabular-nums text-xs font-semibold text-white">
                {completedDays.length}/{challenge.totalDays} ({pct}%)
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <DifficultyBolts
              level={challenge.level}
              showLabel
              accent={challenge.mode === 'gym' ? 'orange' : 'blue'}
            />
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Flame className="w-4 h-4 text-[#FF6B1A]" />
              Up next: Day {nextDay} — {nextPlan.title}
            </span>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {challenge.description}
          </p>

          <div>
            <h3 className="text-sm font-semibold text-[#0A101F] dark:text-white mb-3">
              Schedule ({challenge.totalDays} Days)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {days.map((day) => {
                const plan = getChallengePlanForDay(challenge, day);
                const isDone = completedSet.has(day);
                const isNext = day === nextDay && !isDone;
                return (
                  <button
                    key={day}
                    onClick={() => onStartDay(challenge, day, plan)}
                    className={`w-full min-h-[58px] px-3.5 py-2.5 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                      isNext
                        ? 'border-[#1D6BFF] bg-[#1D6BFF]/8 dark:bg-[#1D6BFF]/15'
                        : isDone
                        ? 'border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/10'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/70 dark:bg-[#111B30]/70'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono tabular-nums text-xs font-bold shrink-0 ${
                        isDone
                          ? 'bg-emerald-500 text-white'
                          : isNext
                          ? 'bg-[#1D6BFF] text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {isDone ? <Check className="w-4 h-4" /> : `D${day}`}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[#0A101F] dark:text-white truncate">
                        Day {day} · {plan.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {plan.durationMin} min · {plan.exerciseIds.length} exercises
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Footer CTA */}
        <div className="shrink-0 p-4 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1527]/95 backdrop-blur-md">
          <button
            onClick={() => onStartDay(challenge, nextDay, nextPlan)}
            className={`w-full h-12 rounded-2xl font-semibold text-sm text-white flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer ${
              challenge.accent === 'orange'
                ? 'bg-[#FF6B1A] hover:bg-[#EA580C]'
                : 'bg-[#1D6BFF] hover:bg-[#1456D9]'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {completedDays.length >= challenge.totalDays
                ? `Replay Day ${nextDay}`
                : `Start Day ${nextDay} — ${nextPlan.title}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
