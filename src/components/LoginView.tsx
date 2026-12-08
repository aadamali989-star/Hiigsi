import { useState } from 'react';
import {
  ArrowRight,
  Dumbbell,
  Eye,
  EyeOff,
  Home,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  AppLanguage,
  DifficultyLevel,
  FitnessGoal,
  WorkoutMode,
} from '../types/workout';
import { HiigsiLogo } from './HiigsiLogo';

interface LoginViewProps {
  lang: AppLanguage;
  onToggleLanguage: () => void;
  onSignIn: (
    nameOrEmail: string,
    password: string,
    options?: { asAdminPortal?: boolean }
  ) => Promise<{ ok: boolean; error?: string; role?: 'user' | 'admin' }>;
  onRegister: (params: {
    name: string;
    password: string;
    fitnessLevel: DifficultyLevel;
    goal: FitnessGoal;
    preferredMode: WorkoutMode;
    asAdmin?: boolean;
  }) => Promise<{ ok: boolean; error?: string; role?: 'user' | 'admin' }>;
  onGoogleSignIn: () => Promise<{
    ok: boolean;
    error?: string;
    role?: 'user' | 'admin';
  }>;
  onSuccess: (role?: 'user' | 'admin', openAdmin?: boolean) => void;
}

const GOALS: FitnessGoal[] = [
  'Build Muscle',
  'Lose Weight',
  'Stay Fit',
  'Strength',
];

const LEVELS: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export function LoginView({
  lang,
  onToggleLanguage,
  onSignIn,
  onRegister,
  onGoogleSignIn,
  onSuccess,
}: LoginViewProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [portal, setPortal] = useState<'member' | 'admin'>('member');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fitnessLevel, setFitnessLevel] = useState<DifficultyLevel>('Beginner');
  const [goal, setGoal] = useState<FitnessGoal>('Build Muscle');
  const [preferredMode, setPreferredMode] = useState<WorkoutMode>('home');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isSo = lang === 'so';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (tab === 'login') {
        const res = await onSignIn(name, password, {
          asAdminPortal: portal === 'admin',
        });
        if (!res.ok) {
          setError(res.error || 'Sign in failed.');
        } else {
          onSuccess(res.role, portal === 'admin' && res.role === 'admin');
        }
      } else {
        const res = await onRegister({
          name,
          password,
          fitnessLevel,
          goal,
          preferredMode,
          asAdmin: portal === 'admin',
        });
        if (!res.ok) {
          setError(res.error || 'Registration failed.');
        } else {
          onSuccess(res.role, portal === 'admin' && res.role === 'admin');
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      const res = await onGoogleSignIn();
      if (!res.ok) {
        setError(res.error || 'Google sign-in failed.');
      } else {
        onSuccess(res.role, portal === 'admin' && res.role === 'admin');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070C18] text-white flex flex-col">
      {/* Subtle Top Bar */}
      <header className="px-5 sm:px-8 h-16 flex items-center justify-between max-w-6xl w-full mx-auto">
        <HiigsiLogo />
        <button
          onClick={onToggleLanguage}
          className="h-9 px-3 rounded-xl border border-slate-800 bg-[#0E172A] hover:bg-[#16223C] text-xs font-mono font-bold tracking-wide cursor-pointer"
        >
          <span className={lang === 'en' ? 'text-[#1D6BFF]' : 'text-slate-400'}>
            ENG
          </span>
          <span className="text-slate-500 mx-0.5">/</span>
          <span className={lang === 'so' ? 'text-[#FF6B1A]' : 'text-slate-400'}>
            SO
          </span>
        </button>
      </header>

      {/* Main Centered Split */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Athletic Showcase */}
          <div className="hidden lg:flex lg:col-span-6 flex-col justify-between rounded-3xl overflow-hidden relative min-h-[540px] p-8 border border-slate-800 bg-[#0A1326]">
            <img
              src="/src/assets/images/challenge_massive_body.jpg"
              alt="HIIGSI GYM training"
              className="absolute inset-0 w-full h-full object-cover object-top opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070C18] via-[#070C18]/70 to-[#0B2358]/50" />

            <div className="relative z-10 flex items-center gap-2 text-xs font-bold tracking-widest text-[#60A5FA] uppercase">
              <Dumbbell className="w-4 h-4" />
              <span>HOME WORKOUT · GYM WORKOUT · 3D STUDIO</span>
            </div>

            <div className="relative z-10 space-y-4">
              <h1 className="font-display text-5xl font-extrabold leading-[0.98] tracking-tight">
                {isSo ? (
                  <>
                    TABABAR <span className="text-[#1D6BFF]">GURI</span> &amp;{' '}
                    <span className="text-[#FF6B1A]">GYM</span> OO 3D AH.
                  </>
                ) : (
                  <>
                    TRAIN SMARTER WITH{' '}
                    <span className="text-[#1D6BFF]">3D FORM</span> &amp;{' '}
                    <span className="text-[#FF6B1A]">POWER</span>.
                  </>
                )}
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed max-w-md">
                {isSo
                  ? 'Gal akoonkaaga si aad u kaydiso horumarkaaga, u daawato dhaqdhaqaaqa 3D ee muruqyada, una maamusho qorshahaaga maalinlaha ah.'
                  : 'Sign in to access guided Home and Gym workouts, 14 realistic interactive 3D human animations with muscle highlighting, and synced workout history.'}
              </p>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm p-3.5">
                  <div className="font-mono text-2xl font-bold text-white">
                    14
                  </div>
                  <div className="text-[11px] text-slate-300">
                    {isSo ? 'Dhaqdhaqaaq 3D' : '3D Exercises'}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm p-3.5">
                  <div className="font-mono text-2xl font-bold text-[#60A5FA]">
                    360°
                  </div>
                  <div className="text-[11px] text-slate-300">
                    {isSo ? 'Aragti Wareeg ah' : 'Orbit Camera'}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm p-3.5">
                  <div className="font-mono text-2xl font-bold text-[#FF8A47]">
                    28d
                  </div>
                  <div className="text-[11px] text-slate-300">
                    {isSo ? 'Tartamo' : 'Challenges'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Auth Form Card */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto">
            <div className="rounded-3xl bg-[#0E172A] border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6">
              {/* Portal Selector: Member vs Separate Admin Panel */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#070C18] border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setPortal('member');
                    setError('');
                  }}
                  className={`h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    portal === 'member'
                      ? 'bg-[#1D6BFF] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{isSo ? 'Xubin (User)' : 'Member Login'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPortal('admin');
                    setError('');
                  }}
                  className={`h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    portal === 'admin'
                      ? 'bg-[#FF6B1A] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{isSo ? 'Admin Panel' : 'Admin Portal'}</span>
                </button>
              </div>

              <div>
                <h2 className="font-display text-3xl font-extrabold tracking-tight leading-none">
                  {tab === 'login'
                    ? portal === 'admin'
                      ? isSo
                        ? 'GALITAANKA ADMIN'
                        : 'ADMIN SIGN IN'
                      : isSo
                      ? 'KU SOO DHAWOOW'
                      : 'WELCOME BACK'
                    : isSo
                    ? 'SAMAYSO AKOON'
                    : 'CREATE ACCOUNT'}
                </h2>
                <p className="text-xs text-slate-400 mt-1.5">
                  {tab === 'login'
                    ? isSo
                      ? 'Geli magacaaga iyo furaha sirta ah (password) si aad u bilowdo.'
                      : 'Enter your name and password to continue to HIIGSI GYM.'
                    : isSo
                    ? 'Isdiiwaangeli si aad u kaydiso profile-kaaga iyo tababarrada.'
                    : 'Set up your personal profile, goal, and preferred workout mode.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name / Username */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    {isSo ? 'Magaca (Name / Email)' : 'Name or Email'}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      autoComplete="username"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={
                        portal === 'admin'
                          ? 'admin or email'
                          : isSo
                          ? 'Geli magacaaga...'
                          : 'Enter your name...'
                      }
                      className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#070C18] border border-slate-700/90 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold text-slate-300"
                  >
                    {isSo ? 'Furaha Sirta (Password)' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={tab === 'register' ? 6 : 4}
                      autoComplete={
                        tab === 'login' ? 'current-password' : 'new-password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-12 pl-10 pr-11 rounded-xl bg-[#070C18] border border-slate-700/90 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Extra Registration Preferences */}
                {tab === 'register' && (
                  <div className="space-y-3 pt-1">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-400">
                          {isSo ? 'Heerka' : 'Fitness Level'}
                        </label>
                        <select
                          value={fitnessLevel}
                          onChange={(e) =>
                            setFitnessLevel(e.target.value as DifficultyLevel)
                          }
                          className="w-full h-10 px-3 rounded-xl bg-[#070C18] border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
                        >
                          {LEVELS.map((l) => (
                            <option key={l} value={l}>
                              {l}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-400">
                          {isSo ? 'Hadafka' : 'Primary Goal'}
                        </label>
                        <select
                          value={goal}
                          onChange={(e) =>
                            setGoal(e.target.value as FitnessGoal)
                          }
                          className="w-full h-10 px-3 rounded-xl bg-[#070C18] border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
                        >
                          {GOALS.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-400">
                        {isSo ? 'Qaabka Tababarka' : 'Preferred Mode'}
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPreferredMode('home')}
                          className={`h-9 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 cursor-pointer ${
                            preferredMode === 'home'
                              ? 'bg-[#1D6BFF]/20 border-[#1D6BFF] text-[#60A5FA]'
                              : 'bg-[#070C18] border-slate-700 text-slate-400'
                          }`}
                        >
                          <Home className="w-3.5 h-3.5" />
                          <span>{isSo ? 'Guriga' : 'Home'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreferredMode('gym')}
                          className={`h-9 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 cursor-pointer ${
                            preferredMode === 'gym'
                              ? 'bg-[#FF6B1A]/20 border-[#FF6B1A] text-[#FF8A47]'
                              : 'bg-[#070C18] border-slate-700 text-slate-400'
                          }`}
                        >
                          <Dumbbell className="w-3.5 h-3.5" />
                          <span>Gym</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-300">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className={`w-full h-12 rounded-xl font-display text-lg font-extrabold tracking-wide text-white flex items-center justify-center gap-2 transition-transform active:scale-[0.98] disabled:opacity-60 cursor-pointer ${
                    portal === 'admin'
                      ? 'bg-[#FF6B1A] hover:bg-[#EA580C]'
                      : 'bg-[#1D6BFF] hover:bg-[#1456D9]'
                  }`}
                >
                  <span>
                    {busy
                      ? isSo
                        ? 'Fadlan sug...'
                        : 'PLEASE WAIT...'
                      : tab === 'login'
                      ? isSo
                        ? 'GAL'
                        : 'SIGN IN'
                      : isSo
                      ? 'SAMAYSO AKOON'
                      : 'CREATE ACCOUNT'}
                  </span>
                  {!busy && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>

              <div className="relative flex items-center gap-3">
                <div className="flex-1 h-px bg-slate-800" />
                <span className="text-[11px] text-slate-500 font-medium">
                  {isSo ? 'ama' : 'or'}
                </span>
                <div className="flex-1 h-px bg-slate-800" />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogle}
                className="w-full h-11 rounded-xl bg-white hover:bg-slate-100 text-[#0A101F] text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>
                  {isSo ? 'Ku gal Google' : 'Continue with Google'}
                </span>
              </button>

              <div className="text-center text-xs text-slate-400">
                {tab === 'login' ? (
                  <>
                    {isSo ? 'Akoon ma lihid? ' : 'New to HIIGSI GYM? '}
                    <button
                      type="button"
                      onClick={() => {
                        setTab('register');
                        setError('');
                      }}
                      className="text-[#60A5FA] font-semibold hover:underline cursor-pointer"
                    >
                      {isSo ? 'Samayso akoon' : 'Create Account'}
                    </button>
                  </>
                ) : (
                  <>
                    {isSo ? 'Akoon hore ma leedahay? ' : 'Already have an account? '}
                    <button
                      type="button"
                      onClick={() => {
                        setTab('login');
                        setError('');
                      }}
                      className="text-[#60A5FA] font-semibold hover:underline cursor-pointer"
                    >
                      {isSo ? 'Gal hadda' : 'Sign In'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
