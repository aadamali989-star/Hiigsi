import { useState } from 'react';
import {
  ArrowRight,
  Dumbbell,
  Eye,
  EyeOff,
  Home,
  Lock,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  AppLanguage,
  DifficultyLevel,
  FitnessGoal,
  WorkoutMode,
} from '../types/workout';
import { AuthResult } from '../hooks/useAuth';
import { HiigsiLogo } from './HiigsiLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface LoginViewProps {
  lang: AppLanguage;
  adminExists: boolean;
  onToggleLanguage: () => void;
  onMemberSignIn: (name: string, phone: string) => Promise<AuthResult>;
  onMemberRegister: (params: {
    name: string;
    phone: string;
    fitnessLevel: DifficultyLevel;
    goal: FitnessGoal;
    preferredMode: WorkoutMode;
  }) => Promise<AuthResult>;
  onAdminSignIn: (adminName: string, password: string) => Promise<AuthResult>;
  onAdminSetup: (adminName: string, password: string) => Promise<AuthResult>;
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
  adminExists,
  onToggleLanguage,
  onMemberSignIn,
  onMemberRegister,
  onAdminSignIn,
  onAdminSetup,
  onSuccess,
}: LoginViewProps) {
  const [portal, setPortal] = useState<'member' | 'admin'>('member');
  const [memberTab, setMemberTab] = useState<'login' | 'register'>('login');

  // Member fields (ONLY Name + Phone Number)
  const [memberName, setMemberName] = useState('');
  const [phone, setPhone] = useState('');
  const [fitnessLevel, setFitnessLevel] = useState<DifficultyLevel>('Beginner');
  const [goal, setGoal] = useState<FitnessGoal>('Build Muscle');
  const [preferredMode, setPreferredMode] = useState<WorkoutMode>('home');

  // Single Admin fields (Unique Name + Password)
  const [adminName, setAdminName] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isSo = lang === 'so';
  const isAdminSetup = portal === 'admin' && !adminExists;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (portal === 'member') {
        if (memberTab === 'login') {
          const res = await onMemberSignIn(memberName, phone);
          if (!res.ok) {
            setError(res.error || 'Sign in failed.');
          } else {
            onSuccess('user', false);
          }
        } else {
          const res = await onMemberRegister({
            name: memberName,
            phone,
            fitnessLevel,
            goal,
            preferredMode,
          });
          if (!res.ok) {
            setError(res.error || 'Registration failed.');
          } else {
            onSuccess('user', false);
          }
        }
      } else {
        if (!adminExists) {
          if (adminPassword !== adminConfirmPassword) {
            setError(
              isSo
                ? 'Labada password isma laha.'
                : 'Passwords do not match.'
            );
            return;
          }
          const res = await onAdminSetup(adminName, adminPassword);
          if (!res.ok) {
            setError(res.error || 'Admin setup failed.');
          } else {
            onSuccess('admin', true);
          }
        } else {
          const res = await onAdminSignIn(adminName, adminPassword);
          if (!res.ok) {
            setError(res.error || 'Invalid admin name or password.');
          } else {
            onSuccess('admin', true);
          }
        }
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
        <div className="flex items-center gap-2">
          <PWAInstallButton lang={lang} />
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
        </div>
      </header>

      {/* Main Centered Split */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Athletic Showcase */}
          <div className="hidden lg:flex lg:col-span-6 flex-col justify-between rounded-3xl overflow-hidden relative min-h-[540px] p-8 border border-slate-800 bg-[#0A1326]">
            <img
              src="/src/assets/images/challenge_home_massive_1796646542873.jpg"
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
                  ? 'Ku gal magacaaga iyo lambarkaaga si aad u bilowdo tababarka Guriga & Gym-ka, u daawato dhaqdhaqaaqa 3D ee muruqyada, una kaydiso horumarkaaga.'
                  : 'Sign in with your name and phone number to access guided Home and Gym workouts, 14 realistic 3D human animations, and saved workout history.'}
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
              {/* Portal Selector: Member (Name + Number) vs Single Admin (Unique Name + Password) */}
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
                  {portal === 'admin'
                    ? isAdminSetup
                      ? isSo
                        ? 'SAMEE ADMIN-KA KELIYA'
                        : 'ADMIN SETUP'
                      : isSo
                      ? 'GALITAANKA ADMIN'
                      : 'ADMIN SIGN IN'
                    : memberTab === 'login'
                    ? isSo
                      ? 'KU SOO DHAWOOW'
                      : 'WELCOME BACK'
                    : isSo
                    ? 'SAMAYSO AKOON'
                    : 'CREATE ACCOUNT'}
                </h2>
                <p className="text-xs text-slate-400 mt-1.5">
                  {portal === 'admin'
                    ? isAdminSetup
                      ? isSo
                        ? 'Hal qof oo keliya ayaa noqon kara Admin. Deji magac gaar ah iyo password adag (mar keliya).'
                        : 'Only one Admin account is allowed. Set your unique admin name and password once.'
                      : isSo
                      ? 'Geli magaca gaarka ah iyo password-ka Admin-ka. Hal admin oo keliya ayaa la ogol yahay.'
                      : 'Enter the unique admin name and password. Restricted to the single registered admin.'
                    : memberTab === 'login'
                    ? isSo
                      ? 'Geli magacaaga iyo lambarkaaga taleefanka si aad u gasho.'
                      : 'Enter your name and phone number to continue to HIIGSI GYM.'
                    : isSo
                    ? 'Isdiiwaangeli adigoo gelinaya magacaaga iyo lambarkaaga taleefanka.'
                    : 'Register with your name and phone number to save your progress.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {portal === 'member' ? (
                  <>
                    {/* Member Name */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="member-name"
                        className="block text-xs font-semibold text-slate-300"
                      >
                        {isSo ? 'Magacaaga (Name)' : 'Full Name'}
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="member-name"
                          type="text"
                          required
                          minLength={2}
                          autoComplete="name"
                          value={memberName}
                          onChange={(e) => setMemberName(e.target.value)}
                          placeholder={
                            isSo ? 'Geli magacaaga...' : 'Enter your name...'
                          }
                          className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#070C18] border border-slate-700/90 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
                        />
                      </div>
                    </div>

                    {/* Member Phone Number */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="member-phone"
                        className="block text-xs font-semibold text-slate-300"
                      >
                        {isSo ? 'Lambarka Taleefanka (Number)' : 'Phone Number'}
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="member-phone"
                          type="tel"
                          inputMode="tel"
                          required
                          minLength={7}
                          maxLength={20}
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder={
                            isSo ? 'Tusaale: 613378863' : 'e.g. 613378863'
                          }
                          className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#070C18] border border-slate-700/90 text-sm font-mono text-white placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]"
                        />
                      </div>
                    </div>

                    {/* Extra Registration Preferences */}
                    {memberTab === 'register' && (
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
                  </>
                ) : (
                  <>
                    {/* Single Admin Unique Name */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="admin-name"
                        className="block text-xs font-semibold text-slate-300"
                      >
                        {isSo ? 'Magaca Gaarka ah ee Admin' : 'Unique Admin Name'}
                      </label>
                      <div className="relative">
                        <ShieldCheck className="w-4 h-4 text-[#FF8A47] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="admin-name"
                          type="text"
                          required
                          minLength={isAdminSetup ? 3 : 2}
                          autoComplete="username"
                          value={adminName}
                          onChange={(e) => setAdminName(e.target.value)}
                          placeholder={
                            isSo
                              ? 'Geli magaca Admin...'
                              : 'Enter unique admin name...'
                          }
                          className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#070C18] border border-slate-700/90 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FF6B1A]"
                        />
                      </div>
                    </div>

                    {/* Single Admin Password */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="admin-password"
                        className="block text-xs font-semibold text-slate-300"
                      >
                        {isSo ? 'Furaha Sirta (Password)' : 'Admin Password'}
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="admin-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={isAdminSetup ? 6 : 4}
                          autoComplete={
                            isAdminSetup ? 'new-password' : 'current-password'
                          }
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full h-12 pl-10 pr-11 rounded-xl bg-[#070C18] border border-slate-700/90 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FF6B1A]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label={
                            showPassword ? 'Hide password' : 'Show password'
                          }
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

                    {/* Confirm password only during one-time single-admin setup */}
                    {isAdminSetup && (
                      <div className="space-y-1.5">
                        <label
                          htmlFor="admin-password-confirm"
                          className="block text-xs font-semibold text-slate-300"
                        >
                          {isSo ? 'Xaqiiji Password-ka' : 'Confirm Password'}
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="admin-password-confirm"
                            type={showPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={adminConfirmPassword}
                            onChange={(e) =>
                              setAdminConfirmPassword(e.target.value)
                            }
                            placeholder="••••••••"
                            className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#070C18] border border-slate-700/90 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FF6B1A]"
                          />
                        </div>
                      </div>
                    )}
                  </>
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
                      : portal === 'admin'
                      ? isAdminSetup
                        ? isSo
                          ? 'KAYDI ADMIN-KA'
                          : 'CREATE SINGLE ADMIN'
                        : isSo
                        ? 'GAL ADMIN PANEL'
                        : 'ADMIN SIGN IN'
                      : memberTab === 'login'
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

              {portal === 'member' ? (
                <div className="text-center text-xs text-slate-400">
                  {memberTab === 'login' ? (
                    <>
                      {isSo ? 'Akoon ma lihid? ' : 'New to HIIGSI GYM? '}
                      <button
                        type="button"
                        onClick={() => {
                          setMemberTab('register');
                          setError('');
                        }}
                        className="text-[#60A5FA] font-semibold hover:underline cursor-pointer"
                      >
                        {isSo ? 'Samayso akoon' : 'Create Account'}
                      </button>
                    </>
                  ) : (
                    <>
                      {isSo
                        ? 'Akoon hore ma leedahay? '
                        : 'Already have an account? '}
                      <button
                        type="button"
                        onClick={() => {
                          setMemberTab('login');
                          setError('');
                        }}
                        className="text-[#60A5FA] font-semibold hover:underline cursor-pointer"
                      >
                        {isSo ? 'Gal hadda' : 'Sign In'}
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="rounded-xl bg-[#FF6B1A]/10 border border-[#FF6B1A]/25 px-3.5 py-2.5 text-[11px] text-slate-300 text-center">
                  {adminExists
                    ? isSo
                      ? 'Admin-ka keliya waa la sameeyay. Lama sameyn karo Admin kale.'
                      : 'Single admin account is locked. No additional admins can be registered.'
                    : isSo
                    ? 'Fiiro gaar ah: Marka aad sameyso Admin-kan, diiwaangelinta Admin waa la xirayaa.'
                    : 'Note: Once created, admin registration is permanently locked to this single account.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
