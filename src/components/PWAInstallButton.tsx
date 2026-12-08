import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  MoreVertical,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { AppLanguage } from '../types/workout';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: AppLanguage;
  variant?: 'header' | 'full';
}

export function PWAInstallButton({
  lang,
  variant = 'header',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const isSo = lang === 'so';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  // Header button hides automatically when already running as installed standalone app
  if (isInstalled && variant === 'header') {
    return null;
  }

  if (isInstalled && variant === 'full') {
    return (
      <div className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
        <CheckCircle2 className="w-4 h-4" />
        <span>{isSo ? 'Waa la rakibay' : 'App Installed'}</span>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-label={isSo ? 'Soo deji App-ka HIIGSI GYM' : 'Download HIIGSI GYM App'}
        className={
          variant === 'full'
            ? 'h-10 px-4 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shadow-sm'
            : 'min-h-[38px] px-2.5 sm:px-3 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm'
        }
      >
        <Download className="w-3.5 h-3.5" />
        <span className={variant === 'full' ? '' : 'hidden sm:inline'}>
          {isSo ? 'Soo Deji' : 'Download'}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#1D6BFF]/15 text-[#1D6BFF] flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0A101F] dark:text-white leading-tight">
                    {isSo ? 'Soo Deji HIIGSI GYM' : 'Download HIIGSI GYM'}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isSo
                      ? 'Wuxuu shaqeeyaa internet la’aan (Offline)'
                      : 'Install for full offline access'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#1D6BFF]">1.</span>
                  <span>
                    {isSo ? (
                      <>
                        Taabo badhanka <strong>Share</strong>{' '}
                        <Share className="w-3.5 h-3.5 inline -mt-0.5 text-[#1D6BFF]" />{' '}
                        ee hoose ee Safari.
                      </>
                    ) : (
                      <>
                        Tap the <strong>Share</strong>{' '}
                        <Share className="w-3.5 h-3.5 inline -mt-0.5 text-[#1D6BFF]" />{' '}
                        button in Safari’s toolbar.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#1D6BFF]">2.</span>
                  <span>
                    {isSo ? (
                      <>
                        Hoos u rog oo taabo{' '}
                        <strong>Add to Home Screen</strong>.
                      </>
                    ) : (
                      <>
                        Scroll down and tap{' '}
                        <strong>Add to Home Screen</strong>.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#1D6BFF]">3.</span>
                  <span>
                    {isSo ? (
                      <>
                        Taabo <strong>Add</strong> si app-ku ugu soo muuqdo shaashaddaada.
                      </>
                    ) : (
                      <>
                        Tap <strong>Add</strong> to save HIIGSI GYM to your home screen.
                      </>
                    )}
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#1D6BFF]">1.</span>
                  <span>
                    {isSo ? (
                      <>
                        Fur boggan <strong>Chrome</strong> ama{' '}
                        <strong>Edge</strong>, kadibna taabo menu-ga{' '}
                        <MoreVertical className="w-3.5 h-3.5 inline -mt-0.5 text-[#1D6BFF]" />{' '}
                        ee geeska sare.
                      </>
                    ) : (
                      <>
                        Open this link in <strong>Chrome</strong> or{' '}
                        <strong>Edge</strong>, then tap the browser menu{' '}
                        <MoreVertical className="w-3.5 h-3.5 inline -mt-0.5 text-[#1D6BFF]" />{' '}
                        (or the install icon in the address bar).
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#1D6BFF]">2.</span>
                  <span>
                    {isSo ? (
                      <>
                        Dooro <strong>Install app</strong> ama{' '}
                        <strong>Add to Home screen</strong>.
                      </>
                    ) : (
                      <>
                        Select <strong>Install app</strong> or{' '}
                        <strong>Add to Home screen</strong>.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#1D6BFF]">3.</span>
                  <span>
                    {isSo ? (
                      <>
                        Taabo <strong>Install</strong> — dhammaan tababarrada iyo 3D-ga waxay ku shaqeyn doonaan offline.
                      </>
                    ) : (
                      <>
                        Tap <strong>Install</strong> — all workouts and 3D animations will run offline.
                      </>
                    )}
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full h-10 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {isSo ? 'Fahmay' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator({ lang }: { lang: AppLanguage }) {
  const isOnline = useOnlineStatus();
  const [offlineReadyToast, setOfflineReadyToast] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    const handleReady = () => {
      setOfflineReadyToast(true);
      timer = window.setTimeout(() => setOfflineReadyToast(false), 4500);
    };
    window.addEventListener('hiigsi:offline-ready', handleReady);
    return () => {
      window.removeEventListener('hiigsi:offline-ready', handleReady);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  if (!isOnline) {
    return (
      <div
        role="status"
        className="fixed top-[70px] left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-xl bg-[#FF6B1A] px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
      >
        <WifiOff className="w-3.5 h-3.5 shrink-0" />
        <span className="whitespace-nowrap">
          {lang === 'so'
            ? 'Internet la’aan — App-ku wuu shaqeynayaa (Offline)'
            : 'Offline Mode — All workouts available'}
        </span>
      </div>
    );
  }

  if (offlineReadyToast) {
    return (
      <div
        role="status"
        className="fixed top-[70px] left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
      >
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span className="whitespace-nowrap">
          {lang === 'so'
            ? 'Diyaar u ah internet la’aan (Offline ready)'
            : 'Saved for offline use'}
        </span>
      </div>
    );
  }

  return null;
}
