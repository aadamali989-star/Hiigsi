import { useState } from 'react';
import {
  Dumbbell,
  Globe,
  Home,
  MessageCircle,
  Mic,
  Moon,
  Smartphone,
  Sun,
  Timer,
  Trash2,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatWhatsAppUrl, t } from '../data/i18n';
import { CoachProfile, SoundTheme, UserSettings } from '../types/workout';
import { playTimerBeep, speakCoachCue } from '../utils/sound';
import { CroppedPortrait } from './ImageCropperModal';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  settings: UserSettings;
  historyCount: number;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onClearHistory: () => void;
}

const SOUND_THEMES: Array<{ id: SoundTheme; labelEn: string; labelSo: string }> = [
  { id: 'beep', labelEn: 'Classic Beep', labelSo: 'Beep Caadi' },
  { id: 'whistle', labelEn: 'Gym Whistle', labelSo: 'Foori Gym' },
  { id: 'bell', labelEn: 'Boxing Bell', labelSo: 'Gambaleel' },
  { id: 'chime', labelEn: 'Soft Chime', labelSo: 'Dhawaaq Jilicsan' },
];

const COACH_STYLES: Array<{
  id: CoachProfile['style'];
  labelEn: string;
  labelSo: string;
}> = [
  { id: 'motivating', labelEn: 'Motivating', labelSo: 'Dhiirrigelin' },
  { id: 'calm', labelEn: 'Calm', labelSo: 'Deggan' },
  { id: 'strict', labelEn: 'Strict', labelSo: 'Adag' },
];

export function SettingsView({
  settings,
  historyCount,
  onUpdateSettings,
  onClearHistory,
}: SettingsViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const lang = settings.language;
  const isSo = lang === 'so';

  const restOptions: Array<{ label: string; value: number | null }> = [
    { label: t(lang, 'planDefault'), value: null },
    { label: '30s', value: 30 },
    { label: '45s', value: 45 },
    { label: '60s', value: 60 },
    { label: '90s', value: 90 },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A101F] dark:text-white leading-none">
          {t(lang, 'settingsTitle')}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
          {isSo
            ? 'Maamul luqadda (ENG/SO), muuqaalka, codadka, tababaraha, iyo bogga horumariyaha.'
            : 'Manage language (ENG/SO), theme, sounds, site coach, and developer contact.'}
        </p>
      </div>

      {/* Download Offline App Card */}
      <section className="rounded-3xl bg-gradient-to-r from-[#0B1E47] to-[#0E172A] border border-[#1D6BFF]/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white shadow-lg">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1D6BFF]/20 border border-[#1D6BFF]/40 text-[#60A5FA] flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold">
              {isSo ? 'Soo Deji App-ka (Offline)' : 'Download HIIGSI GYM App'}
            </div>
            <div className="text-xs text-slate-300 mt-0.5">
              {isSo
                ? 'Ku rakib taleefankaaga ama kumbuyuutarkaaga si aad u isticmaasho internet la’aan.'
                : 'Install on your phone or computer to train anytime without internet.'}
            </div>
          </div>
        </div>
        <div className="self-start sm:self-auto shrink-0">
          <PWAInstallButton lang={lang} variant="full" />
        </div>
      </section>

      {/* Core App Preferences */}
      <section className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        {/* Language ENG / SO */}
        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Globe className="w-4 h-4 text-[#1D6BFF] mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#0A101F] dark:text-white">
                {t(lang, 'languageLabel')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t(lang, 'languageDesc')}
              </div>
            </div>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#142038] self-start sm:self-auto">
            <button
              onClick={() => onUpdateSettings({ language: 'en' })}
              className={`h-9 px-3.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                lang === 'en'
                  ? 'bg-[#1D6BFF] text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              ENG · English
            </button>
            <button
              onClick={() => onUpdateSettings({ language: 'so' })}
              className={`h-9 px-3.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                lang === 'so'
                  ? 'bg-[#1D6BFF] text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              SO · Soomaali
            </button>
          </div>
        </div>

        {/* Appearance */}
        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-[#0A101F] dark:text-white">
              {t(lang, 'appearance')}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t(lang, 'appearanceDesc')}
            </div>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#142038] self-start sm:self-auto">
            <button
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`h-9 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                settings.theme === 'dark'
                  ? 'bg-[#1D6BFF] text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>{t(lang, 'dark')}</span>
            </button>
            <button
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`h-9 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                settings.theme === 'light'
                  ? 'bg-[#1D6BFF] text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>{t(lang, 'light')}</span>
            </button>
          </div>
        </div>

        {/* Default Workout Mode */}
        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-[#0A101F] dark:text-white">
              {t(lang, 'defaultMode')}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t(lang, 'defaultModeDesc')}
            </div>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#142038] self-start sm:self-auto">
            <button
              onClick={() => onUpdateSettings({ defaultMode: 'home' })}
              className={`h-9 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                settings.defaultMode === 'home'
                  ? 'bg-[#1D6BFF] text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>{t(lang, 'home')}</span>
            </button>
            <button
              onClick={() => onUpdateSettings({ defaultMode: 'gym' })}
              className={`h-9 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                settings.defaultMode === 'gym'
                  ? 'bg-[#FF6B1A] text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Dumbbell className="w-3.5 h-3.5" />
              <span>{t(lang, 'gym')}</span>
            </button>
          </div>
        </div>

        {/* Weekly Workout Goal */}
        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-[#0A101F] dark:text-white">
              {t(lang, 'weeklyGoal')}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t(lang, 'weeklyGoalDesc')}
            </div>
          </div>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                key={n}
                onClick={() => onUpdateSettings({ weeklyGoal: n })}
                className={`w-9 h-9 rounded-lg font-mono tabular-nums text-xs font-bold cursor-pointer transition-colors ${
                  settings.weeklyGoal === n
                    ? 'bg-[#1D6BFF] text-white'
                    : 'bg-slate-100 dark:bg-[#142038] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Rest Timer Override */}
        <div className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 text-[#1D6BFF]" />
            <div>
              <div className="text-sm font-bold text-[#0A101F] dark:text-white">
                {t(lang, 'restTimerDuration')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t(lang, 'restTimerDesc')}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {restOptions.map((opt) => {
              const active = settings.restOverrideSec === opt.value;
              return (
                <button
                  key={String(opt.value)}
                  onClick={() =>
                    onUpdateSettings({ restOverrideSec: opt.value })
                  }
                  className={`h-9 px-3.5 rounded-xl font-mono tabular-nums text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#1D6BFF] text-white'
                      : 'bg-slate-100 dark:bg-[#142038] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sounds & Voice Coach */}
      <section className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            {settings.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-[#1D6BFF] mt-0.5 shrink-0" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
            )}
            <div>
              <h2 className="text-base font-bold text-[#0A101F] dark:text-white">
                {t(lang, 'soundCues')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t(lang, 'soundCuesDesc')}
              </p>
            </div>
          </div>
          <button
            role="switch"
            aria-checked={settings.soundEnabled}
            aria-label={t(lang, 'soundCues')}
            onClick={() =>
              onUpdateSettings({ soundEnabled: !settings.soundEnabled })
            }
            className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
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

        {/* Sound Theme Picker */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t(lang, 'soundTheme')}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {SOUND_THEMES.map((theme) => {
              const active = settings.soundTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  onClick={() => {
                    onUpdateSettings({
                      soundTheme: theme.id,
                      soundEnabled: true,
                    });
                    playTimerBeep('go', true, theme.id, settings.soundVolume);
                  }}
                  className={`h-10 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1D6BFF] border-[#1D6BFF] text-white'
                      : 'bg-slate-50 dark:bg-[#142038] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#1D6BFF]/60'
                  }`}
                >
                  {isSo ? theme.labelSo : theme.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Volume Slider + Test Button */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                {t(lang, 'volume')}
              </span>
              <span className="font-mono tabular-nums font-bold text-[#0A101F] dark:text-white">
                {Math.round(settings.soundVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.soundVolume}
              aria-label={t(lang, 'volume')}
              onChange={(e) =>
                onUpdateSettings({ soundVolume: parseFloat(e.target.value) })
              }
              className="w-full accent-[#1D6BFF] cursor-pointer"
            />
          </div>
          <button
            onClick={() =>
              playTimerBeep(
                'complete',
                true,
                settings.soundTheme,
                settings.soundVolume
              )
            }
            className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#142038] hover:bg-slate-100 dark:hover:bg-[#1D2D4D] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#1D6BFF]" />
            <span>{t(lang, 'testSound')}</span>
          </button>
        </div>

        {/* Voice Coach Toggle */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Mic className="w-4 h-4 text-[#FF6B1A] shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#0A101F] dark:text-white">
                {t(lang, 'voiceCoach')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {isSo
                  ? 'Ku dhawaaqista nasashada iyo bilowga wareegga'
                  : 'Spoken cues for rest recovery and finishing sets'}
              </div>
            </div>
          </div>
          <button
            role="switch"
            aria-checked={settings.voiceCoachEnabled}
            aria-label={t(lang, 'voiceCoach')}
            onClick={() => {
              const next = !settings.voiceCoachEnabled;
              onUpdateSettings({ voiceCoachEnabled: next });
              if (next) {
                speakCoachCue(
                  'Voice coach enabled. Ready to train!',
                  'Tababaraha codka waa la shiday. Diyaar u noqo tababarka!',
                  true,
                  lang,
                  settings.soundVolume
                );
              }
            }}
            className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
              settings.voiceCoachEnabled
                ? 'bg-[#FF6B1A]'
                : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${
                settings.voiceCoachEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Site Coach Card (WhatsApp only — copy number removed per request) */}
      <section className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FF6B1A]/15 text-[#FF6B1A] flex items-center justify-center shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-[#FF6B1A]">
              {t(lang, 'coachSection')}
            </div>
            <h2 className="text-lg font-extrabold text-[#0A101F] dark:text-white leading-tight">
              {settings.coach.name}
            </h2>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {settings.coach.title} · {settings.coach.specialty}
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {settings.coach.bio}
        </p>

        {/* Coaching Style Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t(lang, 'coachStyle')}
          </span>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#142038] self-start sm:self-auto">
            {COACH_STYLES.map((st) => (
              <button
                key={st.id}
                onClick={() =>
                  onUpdateSettings({
                    coach: { ...settings.coach, style: st.id },
                  })
                }
                className={`h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  settings.coach.style === st.id
                    ? 'bg-[#FF6B1A] text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {isSo ? st.labelSo : st.labelEn}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2.5">
          <a
            href={formatWhatsAppUrl(
              settings.coach.whatsapp,
              isSo
                ? 'Salaan Coach, waxaan kaala soo xiriiray HIIGSI GYM.'
                : 'Hi Coach, I am reaching out from HIIGSI GYM.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="h-10 px-4 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-[#052E16] text-xs font-bold inline-flex items-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="font-mono tabular-nums">
              {t(lang, 'chatCoach')} ({settings.coach.whatsapp})
            </span>
          </a>
        </div>
      </section>

      {/* Developer Site Card — Fixed Portrait in Place (no move/crop button, no copy number) */}
      <section className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <CroppedPortrait
            src={settings.developer.imageSrc}
            alt={settings.developer.name}
            crop={settings.developer.crop}
          />
          <div className="flex-1 min-w-0 space-y-1">
            <div className="text-xs font-semibold text-[#1D6BFF]">
              {t(lang, 'developerSection')}
            </div>
            <h2 className="text-xl font-extrabold text-[#0A101F] dark:text-white leading-tight">
              {settings.developer.name}
            </h2>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {settings.developer.role}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
              {settings.developer.bio}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2.5">
          <a
            href={formatWhatsAppUrl(
              settings.developer.whatsapp,
              isSo
                ? 'Salaan Developer, waxaan kaala soo xiriiray HIIGSI GYM.'
                : 'Hi Developer, I am reaching out from HIIGSI GYM.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="h-10 px-4 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-[#052E16] text-xs font-bold inline-flex items-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="font-mono tabular-nums">
              {t(lang, 'whatsappContact')}: {settings.developer.whatsapp}
            </span>
          </a>
        </div>
      </section>

      {/* Reset Workout History */}
      <section className="rounded-3xl bg-white dark:bg-[#0E172A] border border-slate-200/90 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-[#0A101F] dark:text-white">
            {t(lang, 'historyAndChallenges')}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {historyCount} {t(lang, 'sessionsStored')}
          </div>
        </div>
        {!confirmClear ? (
          <button
            onClick={() => setConfirmClear(true)}
            disabled={historyCount === 0}
            className="h-9 px-4 rounded-xl border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 disabled:opacity-40 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t(lang, 'resetProgress')}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => {
                onClearHistory();
                setConfirmClear(false);
              }}
              className="h-9 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
            >
              {t(lang, 'confirmReset')}
            </button>
            <button
              onClick={() => setConfirmClear(false)}
              className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              {t(lang, 'cancel')}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
