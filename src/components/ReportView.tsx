import { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Flame,
  Home,
  Trash2,
  Trophy,
} from 'lucide-react';
import { t, translateCategory } from '../data/i18n';
import { AppLanguage, CompletedWorkout, WorkoutMode } from '../types/workout';

interface WeekDaySummary {
  key: string;
  dayNumber: number;
  label: string;
  isToday: boolean;
  isCompleted: boolean;
  minutes: number;
  count: number;
}

interface ReportViewProps {
  lang: AppLanguage;
  history: CompletedWorkout[];
  weekDays: WeekDaySummary[];
  weeklyGoal: number;
  weeklyCompletedDays: number;
  streak: number;
  onDeleteEntry: (id: string) => void;
  onStartTraining: () => void;
}

function formatDuration(sec: number): string {
  const mins = Math.max(1, Math.round(sec / 60));
  return `${mins} min`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function ReportView({
  lang,
  history,
  weekDays,
  weeklyGoal,
  weeklyCompletedDays,
  streak,
  onDeleteEntry,
  onStartTraining,
}: ReportViewProps) {
  const [filterMode, setFilterMode] = useState<WorkoutMode | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const totalWorkouts = history.length;
    const totalMinutes = Math.round(
      history.reduce((sum, item) => sum + item.durationSec, 0) / 60
    );
    const totalCalories = history.reduce((sum, item) => sum + item.calories, 0);
    const homeCount = history.filter((h) => h.mode === 'home').length;
    const gymCount = history.filter((h) => h.mode === 'gym').length;
    return {
      totalWorkouts,
      totalMinutes,
      totalCalories,
      homeCount,
      gymCount,
    };
  }, [history]);

  const filteredHistory = useMemo(() => {
    if (filterMode === 'all') return history;
    return history.filter((h) => h.mode === filterMode);
  }, [history, filterMode]);

  const maxWeekMinutes = Math.max(
    20,
    ...weekDays.map((d) => d.minutes)
  );

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A101F] dark:text-white leading-none">
          {t(lang, 'reportTitle')}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
          {t(lang, 'reportDesc')}
        </p>
      </div>

      {/* 4-Column KPI Summary Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">{t(lang, 'totalWorkouts')}</span>
            <Trophy className="w-4 h-4 text-[#1D6BFF]" />
          </div>
          <div className="font-mono tabular-nums text-3xl font-bold text-[#0A101F] dark:text-white">
            {stats.totalWorkouts}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {stats.homeCount} {t(lang, 'home')} · {stats.gymCount} {t(lang, 'gym')}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">{t(lang, 'activeMinutes')}</span>
            <Clock className="w-4 h-4 text-[#1D6BFF]" />
          </div>
          <div className="font-mono tabular-nums text-3xl font-bold text-[#0A101F] dark:text-white">
            {stats.totalMinutes}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {t(lang, 'allTimeDuration')}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">{t(lang, 'estCalories')}</span>
            <Flame className="w-4 h-4 text-[#FF6B1A]" />
          </div>
          <div className="font-mono tabular-nums text-3xl font-bold text-[#0A101F] dark:text-white">
            {stats.totalCalories}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {t(lang, 'kcalBurned')}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">{t(lang, 'activeStreak')}</span>
            <Calendar className="w-4 h-4 text-[#FF6B1A]" />
          </div>
          <div className="font-mono tabular-nums text-3xl font-bold text-[#0A101F] dark:text-white">
            {streak}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {t(lang, 'weeklyGoal')}: {weeklyCompletedDays}/{weeklyGoal}
          </div>
        </div>
      </section>

      {/* Weekly Activity Bar Chart */}
      <section className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-[#0A101F] dark:text-white">
              {t(lang, 'thisWeeksActivity')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(lang, 'activeMinsPerDay')}
            </p>
          </div>
          <span className="font-mono tabular-nums text-xs font-bold text-[#1D6BFF]">
            {weeklyCompletedDays}/{weeklyGoal} {t(lang, 'goalDays')}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-40">
          {weekDays.map((day) => {
            const heightPct =
              day.minutes > 0
                ? Math.max(14, Math.round((day.minutes / maxWeekMinutes) * 100))
                : 6;
            return (
              <div
                key={day.key}
                className="h-full flex flex-col items-center justify-end gap-2"
              >
                <span className="font-mono tabular-nums text-[10px] text-slate-400">
                  {day.minutes > 0 ? `${day.minutes}m` : ''}
                </span>
                <div className="w-full max-w-[40px] flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-xl rounded-b-md transition-all duration-300 ${
                      day.isCompleted
                        ? 'bg-[#1D6BFF]'
                        : day.isToday
                        ? 'bg-[#FF6B1A]/35 border border-[#FF6B1A]/60'
                        : 'bg-slate-100 dark:bg-[#17243F]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <div className="text-center leading-tight">
                  <div
                    className={`text-xs font-semibold ${
                      day.isToday
                        ? 'text-[#1D6BFF]'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {day.label}
                  </div>
                  <div className="font-mono tabular-nums text-[10px] text-slate-400">
                    {day.dayNumber}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workout History List */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#0A101F] dark:text-white">
            {t(lang, 'workoutHistory')}
          </h2>

          <div className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 self-start sm:self-auto">
            {(['all', 'home', 'gym'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterMode(tab)}
                className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  filterMode === tab
                    ? tab === 'gym'
                      ? 'bg-[#FF6B1A] text-white'
                      : 'bg-[#1D6BFF] text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab === 'all'
                  ? t(lang, 'all')
                  : tab === 'home'
                  ? t(lang, 'home')
                  : t(lang, 'gym')}
              </button>
            ))}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-10 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#1D6BFF]/10 text-[#1D6BFF] flex items-center justify-center">
              <Dumbbell className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#0A101F] dark:text-white">
              {t(lang, 'noWorkoutsYet')}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {t(lang, 'noWorkoutsDesc')}
            </p>
            <button
              onClick={onStartTraining}
              className="mt-2 h-11 px-6 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-sm font-semibold cursor-pointer"
            >
              {t(lang, 'browseWorkouts')}
            </button>
          </div>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {filteredHistory.map((item) => {
              const isOpen = expandedId === item.id;
              const isGym = item.mode === 'gym';
              return (
                <div key={item.id} className="p-4 sm:p-5">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isGym
                          ? 'bg-[#FF6B1A]/15 text-[#FF6B1A]'
                          : 'bg-[#1D6BFF]/15 text-[#1D6BFF]'
                      }`}
                    >
                      {isGym ? (
                        <Dumbbell className="w-5 h-5" />
                      ) : (
                        <Home className="w-5 h-5" />
                      )}
                    </div>

                    <button
                      onClick={() =>
                        setExpandedId(isOpen ? null : item.id)
                      }
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="text-sm sm:text-base font-bold text-[#0A101F] dark:text-white truncate">
                        {item.title}
                        {item.challengeDay ? ` · Day ${item.challengeDay}` : ''}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                        <span>{isGym ? t(lang, 'gym') : t(lang, 'home')}</span>
                        <span aria-hidden="true">·</span>
                        <span>{translateCategory(lang, item.category)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(item.dateISO)}</span>
                      </div>
                    </button>

                    <div className="hidden sm:flex items-center gap-4 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300 shrink-0">
                      <span>{formatDuration(item.durationSec)}</span>
                      <span>{item.setsCompleted} sets</span>
                      <span className="text-[#FF6B1A] font-semibold">
                        {item.calories} kcal
                      </span>
                    </div>

                    <button
                      onClick={() =>
                        setExpandedId(isOpen ? null : item.id)
                      }
                      aria-label={isOpen ? 'Collapse details' : 'Expand details'}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-[#0A101F] dark:hover:text-white cursor-pointer"
                    >
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Mobile metrics row */}
                  <div className="sm:hidden mt-2.5 pl-13 flex items-center gap-3 font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    <span>{formatDuration(item.durationSec)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.setsCompleted} sets</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#FF6B1A] font-semibold">
                      {item.calories} kcal
                    </span>
                  </div>

                  {isOpen && (
                    <div className="mt-3.5 pt-3.5 border-t border-slate-100 dark:border-slate-800 pl-0 sm:pl-13 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-semibold text-[#0A101F] dark:text-white">
                          {t(lang, 'exercises')} ({item.exercisesCount}):{' '}
                        </span>
                        {item.exerciseNames.join(' · ')}
                      </div>
                      <button
                        onClick={() => onDeleteEntry(item.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline self-start sm:self-auto shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t(lang, 'remove')}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
