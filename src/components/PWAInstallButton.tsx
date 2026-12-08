import { useEffect, useState } from 'react';
import { CheckCircle2, Download, Share, WifiOff, X } from 'lucide-react';
import { AppLanguage } from '../types/workout';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: AppLanguage;
}

export function PWAInstallButton({ lang }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label={lang === 'so' ? 'Ku rakib App-ka' : 'Install HIIGSI GYM app'}
        className="min-h-[38px] px-2.5 sm:px-3 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">
          {lang === 'so' ? 'Rakib' : 'Install'}
        </span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label={lang === 'so' ? 'Ku rakib iPhone' : 'Install on iOS'}
          className="min-h-[38px] px-2.5 sm:px-3 rounded-xl border border-[#1D6BFF]/40 bg-[#1D6BFF]/10 text-[#1D6BFF] dark:text-[#4B8BFF] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {lang === 'so' ? 'Rakib' : 'Install'}
          </span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#0E172A] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#0A101F] dark:text-white">
                  {lang === 'so'
                    ? 'Ku rakib iPhone / iPad'
                    : 'Install on iPhone / iPad'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#1D6BFF]">1.</span>
                  <span>
                    {lang === 'so' ? (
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
                    {lang === 'so' ? (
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
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full h-10 rounded-xl bg-[#1D6BFF] hover:bg-[#1456D9] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {lang === 'so' ? 'Xir' : 'Got it'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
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
