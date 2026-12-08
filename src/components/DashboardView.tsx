import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Dumbbell,
  Flame,
  Home,
  Pencil,
  Play,
  Search,
  X,
} from 'lucide-react';
import {
  CHALLENGES,
  DIFFICULTY_LEVELS,
  GYM_CATEGORIES,
  GYM_EQUIPMENT,
  HOME_CATEGORIES,
  HOME_EQUIPMENT,
  WORKOUT_PLANS,
  getChallengePlanForDay,
} from '../data/workouts';
import {
  t,
  translateCategory,
  translateEquipment,
  translateLevel,
} from '../data/i18n';
import {
  AppLanguage,
  BodyCategory,
  Challenge,
  DifficultyLevel,
  EquipmentType,
  Exercise,
  WorkoutMode,
  WorkoutPlan,
} from '../types/workout';
import { SafeImage } from './ExerciseVisual';
import { ExerciseThumb } from './ExerciseArtwork';
import { DifficultyBolts } from './DifficultyBolts';

interface WeekDaySummary {
  key: string;
  dayNumber: number;
  label: string;
  isToday: boolean;
  isCompleted: boolean;
  minutes: number;
  count: number;
}

interface DashboardViewProps {
  lang: AppLanguage;
  exercises: Exercise[];
  mode: WorkoutMode;
  onModeChange: (mode: WorkoutMode) => void;
  weeklyGoal: number;
  onUpdateWeeklyGoal: (goal: number) => void;
  weekDays: WeekDaySummary[];
  weeklyCompletedDays: number;
  todayWorkoutsCount: number;
  todayMinutes: number;
  todayCalories: number;
  streak: number;
  challengeProgress: Record<string, number[]>;
  onSelectPlan: (plan: WorkoutPlan) => void;
  onSelectExercise: (exercise: Exercise) => void;
  onOpenChallenge: (challenge: Challenge) => void;
  onStartChallengeDay: (
    challenge: Challenge,
    day: number,
    plan: WorkoutPlan
  ) => void;
  onOpenMoreChallenges: () => void;
}

export function DashboardView({
  lang,
  exercises,
  mode,
  onModeChange,
  weeklyGoal,
  onUpdateWeeklyGoal,
  weekDays,
  weeklyCompletedDays,
  todayWorkoutsCount,
  todayMinutes,
  todayCalories,
  streak,
  challengeProgress,
  onSelectPlan,
  onSelectExercise,
  onOpenChallenge,
  onStartChallengeDay,
  onOpenMoreChallenges,
}: DashboardViewProps) {
  const categories = mode === 'home' ? HOME_CATEGORIES : GYM_CATEGORIES;
  const equipmentOptions = mode === 'home' ? HOME_EQUIPMENT : GYM_EQUIPMENT;

  const [selectedCategory, setSelectedCategory] = useState<
    BodyCategory | 'All'
  >('All');
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel | 'All'>(
    'All'
  );
  const [selectedEquipment, setSelectedEquipment] = useState<
    EquipmentType | 'All'
  >('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingGoal, setEditingGoal] = useState(false);

  // Reset category/equipment if switching modes invalidates current selection
  const activeCategory: BodyCategory | 'All' =
    selectedCategory === 'All' ||
    (categories as string[]).includes(selectedCategory)
      ? selectedCategory
      : 'All';

  const activeEquipment: EquipmentType | 'All' =
    selectedEquipment === 'All' ||
    (equipmentOptions as string[]).includes(selectedEquipment)
      ? selectedEquipment
      : 'All';

  const modeChallenges = useMemo(
    () => CHALLENGES.filter((c) => c.mode === mode),
    [mode]
  );

  const filteredPlans = useMemo(() => {
    return WORKOUT_PLANS.filter((plan) => {
      if (plan.mode !== mode) return false;
      if (activeCategory !== 'All' && plan.category !== activeCategory)
        return false;
      if (selectedLevel !== 'All' && plan.level !== selectedLevel) return false;
      if (
        activeEquipment !== 'All' &&
        !plan.equipment.includes(activeEquipment)
      )
        return false;
      return true;
    });
  }, [mode, activeCategory, selectedLevel, activeEquipment]);

  const recommendedExercises = useMemo(() => {
    return exercises.filter((ex) => {
      if (ex.mode !== mode) return false;
      if (activeCategory !== 'All' && ex.category !== activeCategory)
        return false;
      if (selectedLevel !== 'All' && ex.level !== selectedLevel) return false;
      if (activeEquipment !== 'All' && ex.equipment !== activeEquipment)
        return false;
      return true;
    }).slice(0, 8);
  }, [exercises, mode, activeCategory, selectedLevel, activeEquipment]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { plans: [], exercises: [] };
    const plans = WORKOUT_PLANS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.level.toLowerCase().includes(q) ||
        p.equipment.some((eq) => eq.toLowerCase().includes(q))
    ).slice(0, 4);

    const matchedExercises = exercises.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.equipment.toLowerCase().includes(q) ||
        e.primaryMuscles.some((m) => m.toLowerCase().includes(q))
    ).slice(0, 6);

    return { plans, exercises: matchedExercises };
  }, [exercises, searchQuery]);

  const dailyGoalPct = Math.min(100, Math.round((todayMinutes / 20) * 100));
  const accentIsOrange = mode === 'gym';

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Top Mode Switcher + Search Row */}
      <section className="space-y-4">
        {/* Two Prominent Mode Buttons */}
        <div
          className="grid grid-cols-2 gap-2.5 sm:gap-3 p-1.5 rounded-2xl bg-slate-200/80 dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800/80 max-w-2xl"
          role="tablist"
          aria-label="Workout mode"
        >
          <button
            role="tab"
            aria-selected={mode === 'home'}
            onClick={() => onModeChange('home')}
            className={`min-h-[48px] sm:min-h-[54px] px-4 rounded-xl font-display text-lg sm:text-xl font-bold tracking-wide flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer whitespace-nowrap ${
              mode === 'home'
                ? 'bg-[#1D6BFF] text-white shadow-lg shadow-[#1D6BFF]/25'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#0A101F] dark:hover:text-white'
            }`}
          >
            <Home className="w-5 h-5 shrink-0" />
            <span>{t(lang, 'homeWorkout')}</span>
          </button>

          <button
            role="tab"
            aria-selected={mode === 'gym'}
            onClick={() => onModeChange('gym')}
            className={`min-h-[48px] sm:min-h-[54px] px-4 rounded-xl font-display text-lg sm:text-xl font-bold tracking-wide flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer whitespace-nowrap ${
              mode === 'gym'
                ? 'bg-[#FF6B1A] text-white shadow-lg shadow-[#FF6B1A]/25'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#0A101F] dark:hover:text-white'
            }`}
          >
            <Dumbbell className="w-5 h-5 shrink-0" />
            <span>{t(lang, 'gymWorkout')}</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-2xl">
          <Search
            className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(lang, 'searchPlaceholder')}
            aria-label={t(lang, 'searchPlaceholder')}
            className="w-full h-12 pl-12 pr-11 rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 text-sm text-[#0A101F] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D6BFF] transition-shadow"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Live Search Results Overlay */}
          {searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-14 z-30 rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[65vh] overflow-y-auto">
              {searchResults.plans.length === 0 &&
              searchResults.exercises.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  {t(lang, 'noSearchMatches')} “{searchQuery}”.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {searchResults.plans.length > 0 && (
                    <div className="p-3">
                      <div className="px-2 pb-1.5 text-xs font-semibold text-slate-400">
                        {t(lang, 'workoutPlans')}
                      </div>
                      {searchResults.plans.map((plan) => (
                        <button
                          key={plan.id}
                          onClick={() => {
                            setSearchQuery('');
                            onSelectPlan(plan);
                          }}
                          className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#16223C] text-left transition-colors cursor-pointer"
                        >
                          <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0">
                            <SafeImage
                              src={plan.image}
                              alt={plan.title}
                              className={`w-full h-full object-cover ${plan.imageFocus ?? ''}`}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-[#0A101F] dark:text-white truncate">
                              {plan.title}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {plan.mode === 'home' ? t(lang, 'home') : t(lang, 'gym')} ·{' '}
                              {translateCategory(lang, plan.category)} · {plan.durationMin} {t(lang, 'mins')}
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.exercises.length > 0 && (
                    <div className="p-3">
                      <div className="px-2 pb-1.5 text-xs font-semibold text-slate-400">
                        {t(lang, 'exercises')}
                      </div>
                      {searchResults.exercises.map((ex) => (
                        <button
                          key={ex.id}
                          onClick={() => {
                            setSearchQuery('');
                            onSelectExercise(ex);
                          }}
                          className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#16223C] text-left transition-colors cursor-pointer"
                        >
                          <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0">
                            <ExerciseThumb exercise={ex} compact />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-[#0A101F] dark:text-white truncate">
                              {ex.name}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {ex.mode === 'home' ? 'Home' : 'Gym'} ·{' '}
                              {ex.equipment} · {ex.primaryMuscles[0]}
                            </div>
                          </div>
                          <Play className="w-4 h-4 text-[#1D6BFF] shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Weekly Goal + Daily Progress & Challenges Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Weekly Goal & Daily Progress Card */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#0A101F] dark:text-white">
                  {t(lang, 'weeklyGoal')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {streak > 0
                    ? `${streak}${t(lang, 'activeStreakSuffix')}`
                    : t(lang, 'startStreakHint')}
                </p>
              </div>
              <button
                onClick={() => setEditingGoal((prev) => !prev)}
                aria-label="Edit weekly workout goal"
                className="min-h-[40px] px-2.5 rounded-xl flex items-center gap-1.5 font-mono tabular-nums text-lg font-bold hover:bg-slate-100 dark:hover:bg-[#16223C] transition-colors cursor-pointer"
              >
                <span
                  className={
                    accentIsOrange ? 'text-[#FF6B1A]' : 'text-[#1D6BFF]'
                  }
                >
                  {weeklyCompletedDays}
                </span>
                <span className="text-slate-400 dark:text-slate-500">/</span>
                <span className="text-[#0A101F] dark:text-white">
                  {weeklyGoal}
                </span>
                <Pencil className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
              </button>
            </div>

            {/* Inline Weekly Goal Picker */}
            {editingGoal && (
              <div className="mb-4 p-3 rounded-2xl bg-slate-100 dark:bg-[#142038] flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t(lang, 'daysPerWeek')}
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                    <button
                      key={n}
                      onClick={() => {
                        onUpdateWeeklyGoal(n);
                        setEditingGoal(false);
                      }}
                      className={`w-8 h-8 rounded-lg font-mono tabular-nums text-xs font-bold transition-colors cursor-pointer ${
                        weeklyGoal === n
                          ? accentIsOrange
                            ? 'bg-[#FF6B1A] text-white'
                            : 'bg-[#1D6BFF] text-white'
                          : 'bg-white dark:bg-[#0E172A] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 7-Day Current Week Strip (mirrors screenshot) */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {weekDays.map((day) => (
                <div
                  key={day.key}
                  className="flex flex-col items-center gap-1.5"
                >
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    {day.label.slice(0, 1)}
                  </span>
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-mono tabular-nums text-sm font-bold transition-colors ${
                      day.isCompleted
                        ? accentIsOrange
                          ? 'bg-[#FF6B1A] text-white'
                          : 'bg-[#1D6BFF] text-white'
                        : day.isToday
                        ? accentIsOrange
                          ? 'border-2 border-[#FF6B1A] text-[#FF6B1A] bg-[#FF6B1A]/10'
                          : 'border-2 border-[#1D6BFF] text-[#1D6BFF] bg-[#1D6BFF]/10'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                    title={
                      day.isCompleted
                        ? `${day.count} workout${day.count > 1 ? 's' : ''} · ${day.minutes} min`
                        : day.isToday
                        ? 'Today'
                        : day.label
                    }
                  >
                    {day.isCompleted ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : (
                      day.dayNumber
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Workout Progress Strip */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#0A101F] dark:text-white">
                {t(lang, 'todaysProgress')}
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {todayWorkoutsCount} {t(lang, 'done')} · {todayMinutes} {t(lang, 'mins')} · {todayCalories}{' '}
                kcal
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-[#17243F] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  accentIsOrange ? 'bg-[#FF6B1A]' : 'bg-[#1D6BFF]'
                }`}
                style={{ width: `${Math.max(dailyGoalPct, todayWorkoutsCount > 0 ? 15 : 0)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>{t(lang, 'dailyTarget')}</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums font-semibold text-[#FF6B1A]">
                <Flame className="w-3.5 h-3.5" />
                {streak} {t(lang, 'streak')}
              </span>
            </div>
          </div>
        </div>

        {/* Challenges Section (Primary Visual Anchor — mirrors screenshot hero cards) */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold text-[#0A101F] dark:text-white">
              {t(lang, 'challenge')}
            </h2>
            <button
              onClick={onOpenMoreChallenges}
              className="inline-flex items-center gap-0.5 text-sm font-semibold text-[#1D6BFF] hover:text-[#4B8BFF] transition-colors cursor-pointer"
            >
              <span>{t(lang, 'more')}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 flex-1">
            {modeChallenges.map((challenge) => {
              const completed = challengeProgress[challenge.id] ?? [];
              const completedSet = new Set(completed);
              let nextDay = 1;
              for (let d = 1; d <= challenge.totalDays; d++) {
                if (!completedSet.has(d)) {
                  nextDay = d;
                  break;
                }
                if (d === challenge.totalDays) nextDay = challenge.totalDays;
              }
              const pct = Math.round(
                (completed.length / challenge.totalDays) * 100
              );
              const nextPlan = getChallengePlanForDay(challenge, nextDay);

              const cardTint =
                challenge.accent === 'blue'
                  ? 'from-[#0D47C9]/95 via-[#0F3FA8]/80 to-[#0B2B78]/35'
                  : challenge.accent === 'orange'
                  ? 'from-[#7C2D12]/95 via-[#9A3412]/75 to-[#431407]/35'
                  : 'from-[#0C1C38]/95 via-[#102549]/80 to-[#091428]/30';

              return (
                <article
                  key={challenge.id}
                  className="relative snap-start shrink-0 w-[88%] sm:w-[400px] min-h-[250px] rounded-3xl overflow-hidden bg-[#0A101F] flex flex-col justify-between p-5 sm:p-6 shadow-xl"
                >
                  {/* Background Photo + Measured Contrast Scrim */}
                  <SafeImage
                    src={challenge.image}
                    alt={challenge.title}
                    className={`absolute inset-0 w-full h-full object-cover ${challenge.imageFocus ?? 'object-center'}`}
                    fallbackTitle={challenge.title}
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-r ${cardTint}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />

                  {/* Content */}
                  <div className="relative z-10 max-w-[70%] space-y-1">
                    <div className="text-xs font-bold tracking-wider text-white/85">
                      {challenge.totalDays} {t(lang, 'days')}
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-[1.02] text-balance">
                      {challenge.title}
                    </h3>
                    <div className="pt-2 font-display text-4xl font-extrabold text-white leading-none tabular-nums">
                      {t(lang, 'day')} {nextDay}
                    </div>
                  </div>

                  {/* Progress + CTA */}
                  <div className="relative z-10 space-y-3 mt-5">
                    <div className="flex items-center justify-between text-xs text-white/95 font-medium">
                      <span className="font-mono tabular-nums font-bold">
                        {completed.length}/{challenge.totalDays}
                      </span>
                      <button
                        onClick={() => onOpenChallenge(challenge)}
                        className="inline-flex items-center gap-0.5 text-white hover:text-white/80 font-semibold cursor-pointer"
                      >
                        <span>{t(lang, 'detail')}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/25 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-white transition-all duration-300"
                        style={{ width: `${Math.max(pct, 4)}%` }}
                      />
                    </div>
                    <button
                      onClick={() =>
                        onStartChallengeDay(challenge, nextDay, nextPlan)
                      }
                      className="w-full h-12 rounded-full bg-white hover:bg-slate-100 text-[#0A101F] font-display text-lg font-extrabold tracking-wide flex items-center justify-between px-6 transition-transform active:scale-[0.98] cursor-pointer"
                    >
                      <span className="mx-auto pl-5">
                        {completed.length >= challenge.totalDays
                          ? `${t(lang, 'replayDay')} ${nextDay}`
                          : `${t(lang, 'startDay')} ${nextDay}`}
                      </span>
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0 ${
                          challenge.accent === 'orange'
                            ? 'bg-[#FF6B1A]'
                            : 'bg-[#1D6BFF]'
                        }`}
                      >
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Body Focus Categories + Workout Plans */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#0A101F] dark:text-white">
              {t(lang, 'bodyFocus')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mode === 'home'
                ? t(lang, 'homeFocusDesc')
                : t(lang, 'gymFocusDesc')}
            </p>
          </div>

          {/* Level & Equipment Dropdown Filters */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <select
              value={selectedLevel}
              onChange={(e) =>
                setSelectedLevel(e.target.value as DifficultyLevel | 'All')
              }
              aria-label="Filter by difficulty level"
              className="h-9 px-3 rounded-xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 text-xs font-medium text-[#0A101F] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1D6BFF] cursor-pointer"
            >
              <option value="All">{t(lang, 'allLevels')}</option>
              {DIFFICULTY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {translateLevel(lang, lvl)}
                </option>
              ))}
            </select>

            <select
              value={activeEquipment}
              onChange={(e) =>
                setSelectedEquipment(e.target.value as EquipmentType | 'All')
              }
              aria-label="Filter by equipment"
              className="h-9 px-3 rounded-xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 text-xs font-medium text-[#0A101F] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1D6BFF] cursor-pointer"
            >
              <option value="All">{t(lang, 'allEquipment')}</option>
              {equipmentOptions.map((eq) => (
                <option key={eq} value={eq}>
                  {translateEquipment(lang, eq)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Filter Bar (Interactive Functional Tabs) */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          role="tablist"
          aria-label="Body focus category"
        >
          <button
            role="tab"
            aria-selected={activeCategory === 'All'}
            onClick={() => setSelectedCategory('All')}
            className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeCategory === 'All'
                ? accentIsOrange
                  ? 'bg-[#FF6B1A]/15 text-[#FF6B1A] border border-[#FF6B1A]'
                  : 'bg-[#1D6BFF]/15 text-[#1D6BFF] border border-[#1D6BFF]'
                : 'bg-white dark:bg-[#0E172A] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            {t(lang, 'all')}
          </button>
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? accentIsOrange
                      ? 'bg-[#FF6B1A]/15 text-[#FF6B1A] border border-[#FF6B1A]'
                      : 'bg-[#1D6BFF]/15 text-[#1D6BFF] border border-[#1D6BFF]'
                    : 'bg-white dark:bg-[#0E172A] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {translateCategory(lang, cat)}
              </button>
            );
          })}
        </div>

        {/* Filtered Workout Plans Grid */}
        {filteredPlans.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {t(lang, 'noPlansMatch')}
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedLevel('All');
                setSelectedEquipment('All');
              }}
              className="text-xs font-semibold text-[#1D6BFF] hover:underline cursor-pointer"
            >
              {t(lang, 'resetFilters')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {filteredPlans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => onSelectPlan(plan)}
                className="group w-full flex items-center gap-4 p-3 rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 hover:border-[#1D6BFF]/60 dark:hover:border-[#1D6BFF]/60 text-left transition-all duration-150 cursor-pointer"
              >
                <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-[#0A101F]">
                  <SafeImage
                    src={plan.image}
                    alt={plan.title}
                    className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                      plan.imageFocus ?? 'object-center'
                    }`}
                    fallbackTitle={plan.category}
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                    {translateCategory(lang, plan.category)}
                    {plan.isDailyPlan ? ` · ${t(lang, 'dailyPlan')}` : ''}
                  </div>
                  <h3 className="text-base font-bold text-[#0A101F] dark:text-white leading-snug truncate">
                    {plan.title}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                    {plan.durationMin} {t(lang, 'mins')} · {plan.exerciseIds.length}{' '}
                    {t(lang, 'exercises')}
                  </div>
                  <div className="pt-0.5 flex items-center justify-between">
                    <DifficultyBolts
                      level={plan.level}
                      accent={accentIsOrange ? 'orange' : 'blue'}
                    />
                    <span className="text-[11px] text-slate-400 truncate max-w-[110px]">
                      {translateEquipment(lang, plan.equipment[0])}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Recommended Individual Exercises */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#0A101F] dark:text-white">
              {t(lang, 'recommendedExercises')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(lang, 'recommendedDesc')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendedExercises.map((ex) => (
            <button
              key={ex.id}
              onClick={() => onSelectExercise(ex)}
              className="group rounded-2xl overflow-hidden bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 hover:border-[#1D6BFF]/60 text-left flex flex-col transition-all duration-150 cursor-pointer"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F8FC] border-b border-slate-100 dark:border-slate-800">
                <ExerciseThumb exercise={ex} />
                <span
                  className={`absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform ${
                    accentIsOrange ? 'bg-[#FF6B1A]' : 'bg-[#1D6BFF]'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
              </div>
              <div className="p-3.5 space-y-1 flex-1">
                <h3 className="text-sm font-bold text-[#0A101F] dark:text-white truncate">
                  {ex.name}
                </h3>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {ex.primaryMuscles[0]} · {translateEquipment(lang, ex.equipment)}
                </div>
                <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  <span className="font-semibold text-[#0A101F] dark:text-slate-200">
                    {ex.sets} × {ex.reps}
                  </span>
                  <span>
                    {t(lang, 'rest')} {ex.restSec}s
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
