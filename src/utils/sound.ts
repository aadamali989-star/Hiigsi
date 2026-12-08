import { AppLanguage, SoundTheme } from '../types/workout';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTimerBeep(
  type: 'tick' | 'go' | 'complete',
  enabled: boolean,
  theme: SoundTheme = 'beep',
  volume = 0.7
) {
  if (!enabled || volume <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const v = Math.max(0.01, Math.min(1, volume));

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (theme === 'whistle') {
      osc.type = 'sine';
      if (type === 'tick') {
        osc.frequency.setValueAtTime(1650, now);
        osc.frequency.linearRampToValueAtTime(1820, now + 0.08);
        gain.gain.setValueAtTime(0.09 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.11);
      } else if (type === 'go') {
        osc.frequency.setValueAtTime(2100, now);
        osc.frequency.setValueAtTime(2450, now + 0.08);
        osc.frequency.setValueAtTime(2200, now + 0.16);
        gain.gain.setValueAtTime(0.14 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.start(now);
        osc.stop(now + 0.36);
      } else {
        osc.frequency.setValueAtTime(1950, now);
        osc.frequency.setValueAtTime(2400, now + 0.12);
        osc.frequency.setValueAtTime(2600, now + 0.28);
        gain.gain.setValueAtTime(0.14 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.start(now);
        osc.stop(now + 0.57);
      }
      return;
    }

    if (theme === 'bell') {
      osc.type = 'triangle';
      const overtone = ctx.createOscillator();
      const oGain = ctx.createGain();
      overtone.type = 'sine';
      overtone.connect(oGain);
      oGain.connect(ctx.destination);

      const baseFreq = type === 'tick' ? 740 : type === 'go' ? 988 : 1175;
      const dur = type === 'tick' ? 0.18 : type === 'go' ? 0.55 : 0.85;
      osc.frequency.setValueAtTime(baseFreq, now);
      overtone.frequency.setValueAtTime(baseFreq * 2.02, now);

      gain.gain.setValueAtTime(0.16 * v, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      oGain.gain.setValueAtTime(0.07 * v, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.7);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + dur + 0.02);
      overtone.stop(now + dur + 0.02);
      return;
    }

    if (theme === 'chime') {
      osc.type = 'sine';
      if (type === 'tick') {
        osc.frequency.setValueAtTime(523.25, now);
        gain.gain.setValueAtTime(0.09 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (type === 'go') {
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.1);
        gain.gain.setValueAtTime(0.12 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.37);
      } else {
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.11);
        osc.frequency.setValueAtTime(783.99, now + 0.22);
        osc.frequency.setValueAtTime(1046.5, now + 0.33);
        gain.gain.setValueAtTime(0.14 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.start(now);
        osc.stop(now + 0.67);
      }
      return;
    }

    // Classic 'beep'
    if (type === 'tick') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      gain.gain.setValueAtTime(0.1 * v, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'go') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1100, now + 0.08);
      gain.gain.setValueAtTime(0.13 * v, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.1);
      osc.frequency.setValueAtTime(783.99, now + 0.2);
      gain.gain.setValueAtTime(0.15 * v, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.46);
    }
  } catch {
    // Audio playback blocked or unavailable
  }
}

export function speakCoachCue(
  textEn: string,
  textSo: string,
  enabled: boolean,
  lang: AppLanguage,
  volume = 0.8
) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      lang === 'so' ? textSo : textEn
    );
    utterance.lang = lang === 'so' ? 'so-SO' : 'en-US';
    utterance.volume = Math.max(0.1, Math.min(1, volume));
    utterance.rate = 1.02;
    window.speechSynthesis.speak(utterance);
  } catch {
    // SpeechSynthesis unavailable
  }
}
