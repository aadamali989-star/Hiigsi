import { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Dumbbell,
  Eye,
  Home,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Timer,
  X,
} from 'lucide-react';
import {
  CHALLENGES,
  DIFFICULTY_LEVELS,
  GYM_CATEGORIES,
  GYM_EQUIPMENT,
  HOME_CATEGORIES,
  HOME_EQUIPMENT,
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
} from '../types/workout';
import { SafeImage } from './ExerciseVisual';
import { ExerciseThumb } from './ExerciseArtwork';
import { DifficultyBolts } from './DifficultyBolts';

interface DiscoverViewProps {
  lang: AppLanguage;
  exercises: Exercise[];
  mode: WorkoutMode;
  onModeChange: (mode: WorkoutMode) => void;
  challengeProgress: Record<string, number[]>;
  onOpenChallenge: (challenge: Challenge) => void;
  onSelectExercise: (exercise: Exercise) => void;
}

const MUSCLE_KEYWORDS: Record<BodyCategory, RegExp> = {
  Chest: /pectoral|chest/i,
  Back: /latissimus|rhomboid|erector|back|traps|rear deltoid/i,
  Shoulders: /deltoid|shoulder|supraspinatus/i,
  Legs: /quadricep|glute|hamstring|calv|adductor|leg/i,
  Abs: /abdom|oblique|core|abs/i,
  Arms: /bicep|tricep|brachial|forearm/i,
  Biceps: /bicep|brachialis/i,
  Triceps: /tricep/i,
  Forearms: /forearm|brachioradialis|wrist|grip/i,
  'Full Body': /full body/i,
};

function matchesMuscleGroup(
  exercise: Exercise,
  group: BodyCategory,
  includeSecondary: boolean
): boolean {
  if (exercise.category === group) return true;
  if (!includeSecondary) return false;
  const pattern = MUSCLE_KEYWORDS[group];
  if (!pattern) return false;
  return (
    exercise.primaryMuscles.some((m) => pattern.test(m)) ||
    exercise.secondaryMuscles.some((m) => pattern.test(m))
  );
}

export function DiscoverView({
  lang,
  exercises,
  mode,
  onModeChange,
  challengeProgress,
  onOpenChallenge,
  onSelectExercise,
}: DiscoverViewProps) {
  const [query, setQuery] = useState('');
  const [selectedGroups, setSelectedGroups] = useState<BodyCategory[]>([]);
  const [includeSecondary, setIncludeSecondary] = useState(false);
  const [equipment, setEquipment] = useState<EquipmentType | 'All'>('All');
  const [level, setLevel] = useState<DifficultyLevel | 'All'>('All');

  const categories = mode === 'home' ? HOME_CATEGORIES : GYM_CATEGORIES;
  const equipmentOptions = mode === 'home' ? HOME_EQUIPMENT : GYM_EQUIPMENT;

  const activeGroups = useMemo(
    () =>
      selectedGroups.filter((g) => (categories as readonly string[]).includes(g)),
    [selectedGroups, categories]
  );

  const activeEquipment: EquipmentType | 'All' =
    equipment === 'All' || (equipmentOptions as string[]).includes(equipment)
      ? equipment
      : 'All';

  const modeChallenges = useMemo(
    () => CHALLENGES.filter((c) => c.mode === mode),
    [mode]
  );

  const baseFilteredExercises = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (ex.mode !== mode) return false;
      if (activeEquipment !== 'All' && ex.equipment !== activeEquipment)
        return false;
      if (level !== 'All' && ex.level !== level) return false;
      if (q) {
        const hit =
          ex.name.toLowerCase().includes(q) ||
          ex.category.toLowerCase().includes(q) ||
          ex.equipment.toLowerCase().includes(q) ||
          ex.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
          ex.secondaryMuscles.some((m) => m.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [exercises, mode, activeEquipment, level, query]);

  const groupCounts = useMemo(() => {
    const counts = {} as Record<BodyCategory, number>;
    for (const cat of categories) {
      counts[cat] = baseFilteredExercises.filter((ex) =>
        matchesMuscleGroup(ex, cat, includeSecondary)
      ).length;
    }
    return counts;
  }, [categories, baseFilteredExercises, includeSecondary]);

  const filteredExercises = useMemo(() => {
    if (activeGroups.length === 0) return baseFilteredExercises;
    return baseFilteredExercises.filter((ex) =>
      activeGroups.some((group) =>
        matchesMuscleGroup(ex, group, includeSecondary)
      )
    );
  }, [baseFilteredExercises, activeGroups, includeSecondary]);

  const toggleMuscleGroup = (group: BodyCategory) => {
    setSelectedGroups((prev) => {
      const exists = prev.includes(group);
      const next = exists ? prev.filter((g) => g !== group) : [...prev, group];
      const nextInMode = next.filter((g) =>
        (categories as readonly string[]).includes(g)
      );
      if (nextInMode.length === categories.length) {
        return prev.filter(
          (g) => !(categories as readonly string[]).includes(g)
        );
      }
      return next;
    });
  };

  const clearMuscleGroups = () => {
    setSelectedGroups((prev) =>
      prev.filter((g) => !(categories as readonly string[]).includes(g))
    );
  };

  const resetAllFilters = () => {
    setQuery('');
    setSelectedGroups([]);
    setIncludeSecondary(false);
    setEquipment('All');
    setLevel('All');
  };

  const accentIsOrange = mode === 'gym';
  const hasAnyFilter =
    query.trim().length > 0 ||
    activeGroups.length > 0 ||
    activeEquipment !== 'All' ||
    level !== 'All';

  return (
    <div className="space-y-8">
      {/* Header + Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A101F] dark:text-white leading-none">
            {t(lang, 'discoverTitle')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            {t(lang, 'discoverDesc')}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 shrink-0 self-start sm:self-auto">
          <button
            onClick={() => onModeChange('home')}
            className={`h-10 px-4 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'home'
                ? 'bg-[#1D6BFF] text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>{t(lang, 'homeMode')}</span>
          </button>
          <button
            onClick={() => onModeChange('gym')}
            className={`h-10 px-4 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'gym'
                ? 'bg-[#FF6B1A] text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5" />
            <span>{t(lang, 'gymMode')}</span>
          </button>
        </div>
      </div>

      {/* 7-Day & 28-Day Challenges Directory */}
      <section className="space-y-3.5">
        <h2 className="text-xl font-bold text-[#0A101F] dark:text-white">
          {mode === 'home' ? t(lang, 'home') : t(lang, 'gym')} ·{' '}
          {t(lang, 'challengesHeading')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {modeChallenges.map((chal) => {
            const done = (challengeProgress[chal.id] ?? []).length;
            const pct = Math.round((done / chal.totalDays) * 100);
            return (
              <button
                key={chal.id}
                onClick={() => onOpenChallenge(chal)}
                className="group relative rounded-3xl overflow-hidden bg-[#0A101F] min-h-[200px] p-5 text-left flex flex-col justify-between shadow-lg cursor-pointer"
              >
                <SafeImage
                  src={chal.image}
                  alt={chal.title}
                  className={`absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                    chal.imageFocus ?? 'object-center'
                  }`}
                  fallbackTitle={chal.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070C18] via-[#070C18]/70 to-[#070C18]/30" />

                <div className="relative z-10 flex items-center justify-between text-xs text-white/85 font-semibold">
                  <span>
                    {chal.totalDays}
                    {t(lang, 'dayProgram')}
                  </span>
                  <ChevronRight className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 transition-transform" />
                </div>

                <div className="relative z-10 space-y-2">
                  <div className="text-xs text-slate-300">{chal.focus}</div>
                  <h3 className="font-display text-2xl font-extrabold text-white leading-none">
                    {chal.title}
                  </h3>
                  <div className="pt-1 flex items-center gap-2.5">
                    <div className="flex-1 h-1.5 rounded-full bg-white/25 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          chal.accent === 'orange'
                            ? 'bg-[#FF6B1A]'
                            : 'bg-[#1D6BFF]'
                        }`}
                        style={{ width: `${Math.max(pct, 4)}%` }}
                      />
                    </div>
                    <span className="font-mono tabular-nums text-[11px] font-bold text-white">
                      {done}/{chal.totalDays}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Full Exercise Library */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#0A101F] dark:text-white">
            {mode === 'home' ? t(lang, 'home') : t(lang, 'gym')} ·{' '}
            {t(lang, 'exerciseLibrary')}{' '}
            <span className="font-mono tabular-nums text-sm font-semibold text-slate-400">
              ({filteredExercises.length})
            </span>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(lang, 'filterByName')}
                aria-label={t(lang, 'filterByName')}
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 text-xs text-[#0A101F] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  aria-label="Clear filter"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={activeEquipment}
              onChange={(e) =>
                setEquipment(e.target.value as EquipmentType | 'All')
              }
              aria-label="Filter equipment"
              className="h-10 px-3 rounded-xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 text-xs font-medium text-[#0A101F] dark:text-white cursor-pointer"
            >
              <option value="All">{t(lang, 'allEquipment')}</option>
              {equipmentOptions.map((eq) => (
                <option key={eq} value={eq}>
                  {translateEquipment(lang, eq)}
                </option>
              ))}
            </select>

            <select
              value={level}
              onChange={(e) =>
                setLevel(e.target.value as DifficultyLevel | 'All')
              }
              aria-label="Filter difficulty"
              className="h-10 px-3 rounded-xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 text-xs font-medium text-[#0A101F] dark:text-white cursor-pointer"
            >
              <option value="All">{t(lang, 'allLevels')}</option>
              {DIFFICULTY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {translateLevel(lang, lvl)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Muscle Group Multi-Toggle Filter Bar */}
        <div
          role="region"
          aria-label={t(lang, 'muscleGroupFilter')}
          className="rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-3.5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0A101F] dark:text-white">
              <SlidersHorizontal
                className={`w-3.5 h-3.5 ${
                  accentIsOrange ? 'text-[#FF6B1A]' : 'text-[#1D6BFF]'
                }`}
              />
              <span>{t(lang, 'muscleGroupFilter')}</span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                ·{' '}
                {activeGroups.length === 0
                  ? t(lang, 'allVisible')
                  : `${activeGroups.length} ${t(lang, 'selectedCount')}`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeSecondary}
                  onChange={(e) => setIncludeSecondary(e.target.checked)}
                  className={`w-3.5 h-3.5 rounded border-slate-300 dark:border-slate-700 cursor-pointer ${
                    accentIsOrange ? 'accent-[#FF6B1A]' : 'accent-[#1D6BFF]'
                  }`}
                />
                <span>{t(lang, 'includeSecondary')}</span>
              </label>

              {activeGroups.length > 0 && (
                <button
                  type="button"
                  onClick={clearMuscleGroups}
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer hover:underline ${
                    accentIsOrange ? 'text-[#FF6B1A]' : 'text-[#1D6BFF]'
                  }`}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t(lang, 'showAll')}</span>
                </button>
              )}
            </div>
          </div>

          <div
            role="group"
            aria-label={t(lang, 'muscleGroupFilter')}
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              aria-pressed={activeGroups.length === 0}
              onClick={clearMuscleGroups}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeGroups.length === 0
                  ? accentIsOrange
                    ? 'bg-[#FF6B1A] text-white'
                    : 'bg-[#1D6BFF] text-white'
                  : 'bg-slate-100 dark:bg-[#070C18] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{t(lang, 'allCategories')}</span>
              <span
                className={`font-mono tabular-nums text-[11px] ${
                  activeGroups.length === 0
                    ? 'text-white/85'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {baseFilteredExercises.length}
              </span>
            </button>

            {categories.map((cat) => {
              const isSelected = activeGroups.includes(cat);
              const count = groupCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleMuscleGroup(cat)}
                  className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isSelected
                      ? accentIsOrange
                        ? 'bg-[#FF6B1A] text-white shadow-sm'
                        : 'bg-[#1D6BFF] text-white shadow-sm'
                      : count === 0
                        ? 'bg-slate-50 dark:bg-[#070C18]/50 border border-slate-200/70 dark:border-slate-800/70 text-slate-400 dark:text-slate-600'
                        : 'bg-slate-100 dark:bg-[#070C18] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  <span>{translateCategory(lang, cat)}</span>
                  <span
                    className={`font-mono tabular-nums text-[11px] ${
                      isSelected
                        ? 'text-white/85'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Exercise Grid */}
        {filteredExercises.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-2">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t(lang, 'noExercisesMatch')}
            </p>
            {hasAnyFilter && (
              <button
                onClick={resetAllFilters}
                className={`text-xs font-semibold hover:underline cursor-pointer ${
                  accentIsOrange ? 'text-[#FF6B1A]' : 'text-[#1D6BFF]'
                }`}
              >
                {t(lang, 'clearAllFilters')}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExercises.map((ex) => {
              const matchedOnlyViaSecondary =
                includeSecondary &&
                activeGroups.length > 0 &&
                !activeGroups.includes(ex.category);

              return (
                <button
                  key={ex.id}
                  onClick={() => onSelectExercise(ex)}
                  className={`group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 text-left transition-all cursor-pointer ${
                    accentIsOrange
                      ? 'hover:border-[#FF6B1A]/60'
                      : 'hover:border-[#1D6BFF]/60'
                  }`}
                >
                  <div className="relative h-44 w-full bg-[#F5F8FC] overflow-hidden border-b border-slate-100 dark:border-slate-800">
                    <ExerciseThumb exercise={ex} />
                    <span
                      className={`absolute bottom-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform ${
                        accentIsOrange ? 'bg-[#FF6B1A]' : 'bg-[#1D6BFF]'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </span>
                  </div>
                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {translateCategory(lang, ex.category)} ·{' '}
                        {translateEquipment(lang, ex.equipment)} ·{' '}
                        <span className="font-mono tabular-nums font-semibold">
                          {ex.sets} × {ex.reps}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#0A101F] dark:text-white mt-0.5">
                        {ex.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                        {t(lang, 'target')}: {ex.primaryMuscles.join(', ')}
                      </p>
                      {matchedOnlyViaSecondary &&
                        ex.secondaryMuscles.length > 0 && (
                          <p
                            className={`text-[11px] font-medium mt-0.5 line-clamp-1 ${
                              accentIsOrange
                                ? 'text-[#FF6B1A]'
                                : 'text-[#1D6BFF]'
                            }`}
                          >
                            {t(lang, 'secondary')}:{' '}
                            {ex.secondaryMuscles.join(', ')}
                          </p>
                        )}
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <DifficultyBolts
                        level={ex.level}
                        showLabel
                        accent={accentIsOrange ? 'orange' : 'blue'}
                      />
                      <span className="font-mono tabular-nums text-slate-400 inline-flex items-center gap-1">
                        <Timer className="w-3.5 h-3.5" />
                        {ex.restSec}s
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
