import { useEffect, useState } from 'react';
import {
  BarChart3,
  Box,
  Compass,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  Timer,
  User,
} from 'lucide-react';
import { t } from './data/i18n';
import { useAuth } from './hooks/useAuth';
import { useWorkoutStore } from './hooks/useWorkoutStore';
import {
  Challenge,
  Exercise,
  TabRoute,
  WorkoutPlan,
} from './types/workout';
import { HiigsiLogo } from './components/HiigsiLogo';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { Studio3DView } from './components/Studio3DView';
import { DiscoverView } from './components/DiscoverView';
import { ReportView } from './components/ReportView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { AdminPageView } from './components/AdminPageView';
import { PlanDetailModal } from './components/PlanDetailModal';
import { ChallengeDetailModal } from './components/ChallengeDetailModal';
import { ActiveSession, WorkoutPlayer } from './components/WorkoutPlayer';
import {
  OfflineIndicator,
  PWAInstallBanner,
  PWAInstallButton,
} from './components/PWAInstallButton';

export default function App() {
  const {
    profile,
    authReady,
    adminExists,
    isAdmin,
    allUsers,
    loadAllUsers,
    signInMember,
    registerMember,
    signInAdmin,
    registerSingleAdmin,
    updateUserProfile,
    logout,
  } = useAuth();

  const {
    settings,
    updateSettings,
    toggleTheme,
    toggleLanguage,
    mode,
    setMode,
    history,
    challengeProgress,
    logCompletedWorkout,
    deleteHistoryEntry,
    clearAllHistory,
    customExercises,
    hiddenExerciseIds,
    activeExercises,
    exerciseMap,
    addCustomExercise,
    deleteCustomExercise,
    toggleExerciseVisibility,
    resetAdminOverrides,
    weekDays,
    weeklyCompletedDays,
    todayWorkouts,
    todayMinutes,
    todayCalories,
    streak,
  } = useWorkoutStore();

  const [activeTab, setActiveTab] = useState<TabRoute>('training');
  const [selectedPlanState, setSelectedPlanState] = useState<{
    plan: WorkoutPlan;
    challengeId?: string;
    challengeDay?: number;
    challengeBadge?: string;
  } | null>(null);
  const [selectedChallenge, setSelectedChallenge] =
    useState<Challenge | null>(null);
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(
    null
  );

  const lang = settings.language;
  const isSo = lang === 'so';

  // Support PWA launcher shortcut query parameters (?mode=home|gym, ?tab=studio)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qMode = params.get('mode');
    const qTab = params.get('tab');
    if (qMode === 'home' || qMode === 'gym') {
      setMode(qMode);
    }
    if (
      qTab === 'training' ||
      qTab === 'studio' ||
      qTab === 'discover' ||
      qTab === 'report' ||
      qTab === 'profile' ||
      qTab === 'settings'
    ) {
      setActiveTab(qTab);
    }
  }, [setMode]);

  // Wait briefly for Firebase Auth state restoration
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#070C18] text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <HiigsiLogo />
          <div className="w-6 h-6 border-2 border-[#1D6BFF] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  // Dedicated Login Page (Members: Name & Number | Single Admin: Unique Name & Password)
  if (!profile) {
    return (
      <>
        <OfflineIndicator lang={lang} />
        <LoginView
          lang={lang}
          adminExists={adminExists}
          onToggleLanguage={toggleLanguage}
          onMemberSignIn={signInMember}
          onMemberRegister={registerMember}
          onAdminSignIn={signInAdmin}
          onAdminSetup={registerSingleAdmin}
          onSuccess={(_role, openAdmin) => {
            setActiveTab(openAdmin ? 'admin' : 'training');
          }}
        />
      </>
    );
  }

  const desktopNav: Array<{
    id: TabRoute;
    label: string;
    icon: typeof Timer;
    isAdminTab?: boolean;
  }> = [
    { id: 'training', label: t(lang, 'navTraining'), icon: Timer },
    { id: 'studio', label: isSo ? '3D Studio' : '3D Studio', icon: Box },
    { id: 'discover', label: t(lang, 'navDiscover'), icon: Compass },
    { id: 'report', label: t(lang, 'navReport'), icon: BarChart3 },
    { id: 'profile', label: isSo ? 'Profile' : 'Profile', icon: User },
    { id: 'settings', label: t(lang, 'navSettings'), icon: Settings },
    ...(isAdmin
      ? [
          {
            id: 'admin' as TabRoute,
            label: 'Admin',
            icon: ShieldCheck,
            isAdminTab: true,
          },
        ]
      : []),
  ];

  // Compact mobile bottom bar (5 clean touch targets)
  const mobileNav: Array<{
    id: TabRoute;
    label: string;
    icon: typeof Timer;
  }> = [
    { id: 'training', label: t(lang, 'navTraining'), icon: Timer },
    { id: 'studio', label: '3D', icon: Box },
    { id: 'discover', label: t(lang, 'navDiscover'), icon: Compass },
    { id: 'report', label: t(lang, 'navReport'), icon: BarChart3 },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const handleOpenPlan = (plan: WorkoutPlan) => {
    setSelectedPlanState({ plan });
  };

  const handleStartPlan = (startIndex = 0) => {
    if (!selectedPlanState) return;
    const { plan, challengeId, challengeDay } = selectedPlanState;
    const exercises = plan.exerciseIds
      .map((id) => exerciseMap[id])
      .filter((e): e is Exercise => Boolean(e));
    if (exercises.length === 0) return;

    setSelectedPlanState(null);
    setActiveSession({
      title: plan.title,
      mode: plan.mode,
      category: plan.category,
      exercises,
      startIndex,
      challengeId,
      challengeDay,
    });
  };

  const handleStartSingleExercise = (exercise: Exercise) => {
    setActiveSession({
      title: exercise.name,
      mode: exercise.mode,
      category: exercise.category,
      exercises: [exercise],
      startIndex: 0,
    });
  };

  const handleStartChallengeDay = (
    challenge: Challenge,
    day: number,
    plan: WorkoutPlan
  ) => {
    setSelectedChallenge(null);
    setSelectedPlanState({
      plan,
      challengeId: challenge.id,
      challengeDay: day,
      challengeBadge: `${challenge.shortTitle} · ${t(lang, 'day')} ${day}`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6FA] dark:bg-[#070C18] text-[#0A101F] dark:text-[#F8FAFC] transition-colors duration-200">
      {/* Compact 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/90 dark:bg-[#070C18]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            onClick={() => setActiveTab('training')}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D6BFF] rounded-lg cursor-pointer shrink-0"
            aria-label="HIIGSI GYM home"
          >
            <HiigsiLogo />
          </button>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
            aria-label="Primary navigation"
          >
            {desktopNav.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    item.isAdminTab
                      ? isActive
                        ? 'text-[#FF6B1A] font-bold'
                        : 'text-[#FF6B1A]/80 hover:text-[#FF6B1A] font-semibold'
                      : isActive
                      ? 'text-[#0A101F] dark:text-white font-semibold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-[#0A101F] dark:hover:text-white'
                  }`}
                >
                  {item.isAdminTab && <ShieldCheck className="w-3.5 h-3.5" />}
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      className={`absolute left-0 right-0 -bottom-1 h-0.5 rounded-full ${
                        item.isAdminTab || mode === 'gym'
                          ? 'bg-[#FF6B1A]'
                          : 'bg-[#1D6BFF]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Compact Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <PWAInstallButton lang={lang} />

            {/* Quick Mobile Settings & Separate Admin shortcuts */}
            {isAdmin && (
              <button
                onClick={() => setActiveTab('admin')}
                aria-label="Open separate Admin Panel"
                className={`lg:hidden min-h-[38px] px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-[#FF6B1A] border-[#FF6B1A] text-white'
                    : 'border-[#FF6B1A]/40 bg-[#FF6B1A]/10 text-[#FF6B1A]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab('settings')}
              aria-label={t(lang, 'navSettings')}
              className={`lg:hidden min-h-[38px] min-w-[38px] rounded-xl border flex items-center justify-center cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-[#1D6BFF] border-[#1D6BFF] text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#0E172A] text-slate-600 dark:text-slate-300'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              onClick={toggleLanguage}
              aria-label={
                lang === 'en'
                  ? 'Switch language to Somali'
                  : 'Switch language to English'
              }
              className="min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#0E172A] hover:bg-slate-200/80 dark:hover:bg-[#16223C] text-xs font-mono font-bold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className={lang === 'en' ? 'text-[#1D6BFF]' : 'text-slate-400'}>
                ENG
              </span>
              <span className="text-slate-400 mx-0.5">/</span>
              <span className={lang === 'so' ? 'text-[#FF6B1A]' : 'text-slate-400'}>
                SO
              </span>
            </button>

            <button
              onClick={toggleTheme}
              aria-label={
                settings.theme === 'dark'
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
              className="min-h-[38px] min-w-[38px] sm:px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#0E172A] hover:bg-slate-200/80 dark:hover:bg-[#16223C] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {settings.theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-[#FF8A47]" />
                  <span className="hidden sm:inline">{t(lang, 'light')}</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#1D6BFF]" />
                  <span className="hidden sm:inline">{t(lang, 'dark')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Offline Connectivity Banner */}
      <OfflineIndicator lang={lang} />

      {/* Main Scrollable Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-32 lg:pb-16">
        {activeTab === 'training' && (
          <DashboardView
            lang={lang}
            exercises={activeExercises}
            mode={mode}
            onModeChange={setMode}
            weeklyGoal={settings.weeklyGoal}
            onUpdateWeeklyGoal={(goal) => updateSettings({ weeklyGoal: goal })}
            weekDays={weekDays}
            weeklyCompletedDays={weeklyCompletedDays}
            todayWorkoutsCount={todayWorkouts.length}
            todayMinutes={todayMinutes}
            todayCalories={todayCalories}
            streak={streak}
            challengeProgress={challengeProgress}
            onSelectPlan={handleOpenPlan}
            onSelectExercise={handleStartSingleExercise}
            onOpenChallenge={setSelectedChallenge}
            onStartChallengeDay={handleStartChallengeDay}
            onOpenMoreChallenges={() => setActiveTab('discover')}
          />
        )}

        {activeTab === 'studio' && (
          <Studio3DView lang={lang} initialMode={mode} />
        )}

        {activeTab === 'discover' && (
          <DiscoverView
            lang={lang}
            exercises={activeExercises}
            mode={mode}
            onModeChange={setMode}
            challengeProgress={challengeProgress}
            onOpenChallenge={setSelectedChallenge}
            onSelectExercise={handleStartSingleExercise}
          />
        )}

        {activeTab === 'report' && (
          <ReportView
            lang={lang}
            history={history}
            weekDays={weekDays}
            weeklyGoal={settings.weeklyGoal}
            weeklyCompletedDays={weeklyCompletedDays}
            streak={streak}
            onDeleteEntry={deleteHistoryEntry}
            onStartTraining={() => setActiveTab('training')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            lang={lang}
            profile={profile}
            history={history}
            streak={streak}
            weeklyCompletedDays={weeklyCompletedDays}
            onUpdateProfile={updateUserProfile}
            onSyncWeeklyGoal={(goal) => updateSettings({ weeklyGoal: goal })}
            onSyncDefaultMode={(m) => {
              updateSettings({ defaultMode: m });
              setMode(m);
            }}
            onOpenAdmin={isAdmin ? () => setActiveTab('admin') : undefined}
            onLogout={logout}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            historyCount={history.length}
            onUpdateSettings={updateSettings}
            onClearHistory={clearAllHistory}
          />
        )}

        {activeTab === 'admin' && isAdmin && (
          <AdminPageView
            settings={settings}
            history={history}
            customExercises={customExercises}
            hiddenExerciseIds={hiddenExerciseIds}
            allUsers={allUsers}
            onLoadUsers={loadAllUsers}
            onUpdateSettings={updateSettings}
            onAddExercise={addCustomExercise}
            onDeleteCustomExercise={deleteCustomExercise}
            onToggleExerciseVisibility={toggleExerciseVisibility}
            onResetAdminOverrides={resetAdminOverrides}
            onBackToApp={() => setActiveTab('training')}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden lg:block border-t border-slate-200/80 dark:border-slate-800/80 py-5">
        <div className="max-w-7xl mx-auto px-8 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            HIIGSI GYM · {t(lang, 'home')} &amp; {t(lang, 'gym')} · 3D Studio
          </span>
          <span>{t(lang, 'footerRight')}</span>
        </div>
      </footer>

      {/* Dismissible Home-Screen Install Prompt Banner */}
      <PWAInstallBanner lang={lang} />

      {/* Fixed Mobile Bottom Navigation Bar (raised to clear hosting badges) */}
      <nav
        className="lg:hidden fixed bottom-[calc(2.75rem+env(safe-area-inset-bottom))] left-3 right-3 z-40 rounded-2xl bg-white/95 dark:bg-[#0A1121]/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 shadow-xl shadow-slate-900/15 dark:shadow-black/45"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 h-14 items-center px-1">
          {mobileNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const activeColor =
              mode === 'gym' ? 'text-[#FF6B1A]' : 'text-[#1D6BFF]';
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  isActive
                    ? activeColor
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.9]'}`}
                />
                <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Plan Detail Modal */}
      {selectedPlanState && (
        <PlanDetailModal
          lang={lang}
          exerciseMap={exerciseMap}
          plan={selectedPlanState.plan}
          challengeBadge={selectedPlanState.challengeBadge}
          restOverrideSec={settings.restOverrideSec}
          onClose={() => setSelectedPlanState(null)}
          onStartPlan={handleStartPlan}
        />
      )}

      {/* Challenge Detail Modal */}
      {selectedChallenge && (
        <ChallengeDetailModal
          challenge={selectedChallenge}
          completedDays={challengeProgress[selectedChallenge.id] ?? []}
          onClose={() => setSelectedChallenge(null)}
          onStartDay={handleStartChallengeDay}
        />
      )}

      {/* Fullscreen Interactive Workout Player */}
      {activeSession && (
        <WorkoutPlayer
          lang={lang}
          session={activeSession}
          restOverrideSec={settings.restOverrideSec}
          soundEnabled={settings.soundEnabled}
          soundTheme={settings.soundTheme}
          soundVolume={settings.soundVolume}
          voiceCoachEnabled={settings.voiceCoachEnabled}
          onToggleSound={() =>
            updateSettings({ soundEnabled: !settings.soundEnabled })
          }
          onClose={() => setActiveSession(null)}
          onSaveWorkout={(payload) => {
            logCompletedWorkout(payload);
          }}
        />
      )}
    </div>
  );
}
