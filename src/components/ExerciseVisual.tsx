import { useState } from 'react';
import { Dumbbell } from 'lucide-react';
import { MotionPattern } from '../types/workout';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0F1B33] via-[#132240] to-[#080E1C] text-slate-300 p-4 text-center"
        role="img"
        aria-label={alt}
      >
        <Dumbbell className="w-8 h-8 text-[#1D6BFF] mb-2 opacity-80" />
        {fallbackTitle && (
          <span className="font-display text-sm tracking-wide font-bold text-white/90">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

interface AnimatedMotionDemoProps {
  motion: MotionPattern;
  paused?: boolean;
  primaryMuscle: string;
  tempo: string;
}

/**
 * Interactive animated SVG biomechanical movement loop for the Workout Player
 * "Video Demo" view, showing real-time rep cadence and active muscle highlight.
 */
export function AnimatedMotionDemo({
  motion,
  paused = false,
  primaryMuscle,
  tempo,
}: AnimatedMotionDemoProps) {
  return (
    <div
      className={`relative w-full h-full bg-gradient-to-b from-[#0A1326] via-[#0D1A33] to-[#070D1B] flex items-center justify-center overflow-hidden ${
        paused ? 'demo-paused' : ''
      }`}
    >
      {/* Subtle training grid lines */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.14]"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="hiigsi-grid"
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="#4B8BFF"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hiigsi-grid)" />
      </svg>

      {/* Floor line */}
      <div className="absolute bottom-8 left-8 right-8 h-px bg-gradient-to-r from-transparent via-[#1D6BFF]/50 to-transparent" />

      {/* Biomechanical silhouette */}
      <svg
        viewBox="0 0 280 180"
        className="relative z-10 w-[82%] max-w-[340px] h-auto"
        role="img"
        aria-label={`Animated demonstration for ${primaryMuscle}`}
      >
        {motion === 'push' && (
          <g>
            {/* Mat */}
            <rect x="30" y="142" width="220" height="5" rx="2.5" fill="#1E293B" />
            <g className="animate-demo-push">
              {/* Head */}
              <circle cx="204" cy="78" r="12" fill="#E2E8F0" />
              {/* Torso & legs */}
              <line
                x1="194"
                y1="88"
                x2="64"
                y2="128"
                stroke="#F8FAFC"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Active chest/tricep highlight */}
              <line
                x1="190"
                y1="91"
                x2="146"
                y2="104"
                stroke="#FF6B1A"
                strokeWidth="13"
                strokeLinecap="round"
                className="animate-demo-core"
              />
              {/* Arms */}
              <line
                x1="184"
                y1="94"
                x2="188"
                y2="140"
                stroke="#1D6BFF"
                strokeWidth="9"
                strokeLinecap="round"
              />
            </g>
            {/* Motion direction arrows */}
            <path
              d="M236 88 L236 118 M230 112 L236 118 L242 112 M230 94 L236 88 L242 94"
              stroke="#4B8BFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        )}

        {motion === 'crunch' && (
          <g>
            <rect x="28" y="142" width="224" height="5" rx="2.5" fill="#1E293B" />
            {/* Fixed legs bent */}
            <polyline
              points="146,134 190,92 224,138"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Curling torso */}
            <g className="animate-demo-crunch">
              <line
                x1="146"
                y1="134"
                x2="86"
                y2="112"
                stroke="#F8FAFC"
                strokeWidth="13"
                strokeLinecap="round"
              />
              {/* Core highlight */}
              <line
                x1="138"
                y1="131"
                x2="108"
                y2="120"
                stroke="#FF6B1A"
                strokeWidth="14"
                strokeLinecap="round"
                className="animate-demo-core"
              />
              <circle cx="72" cy="102" r="12" fill="#E2E8F0" />
              <polyline
                points="94,110 82,84 74,94"
                fill="none"
                stroke="#1D6BFF"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}

        {motion === 'squat' && (
          <g>
            <rect x="44" y="146" width="192" height="5" rx="2.5" fill="#1E293B" />
            <g className="animate-demo-squat">
              {/* Head */}
              <circle cx="144" cy="34" r="12" fill="#E2E8F0" />
              {/* Torso */}
              <line
                x1="142"
                y1="48"
                x2="128"
                y2="92"
                stroke="#F8FAFC"
                strokeWidth="13"
                strokeLinecap="round"
              />
              {/* Extended balance arms / barbell cue */}
              <line
                x1="142"
                y1="56"
                x2="188"
                y2="56"
                stroke="#1D6BFF"
                strokeWidth="8"
                strokeLinecap="round"
              />
              {/* Thighs (highlighted) */}
              <line
                x1="128"
                y1="92"
                x2="162"
                y2="116"
                stroke="#FF6B1A"
                strokeWidth="13"
                strokeLinecap="round"
                className="animate-demo-core"
              />
              {/* Shins */}
              <line
                x1="162"
                y1="116"
                x2="148"
                y2="144"
                stroke="#E2E8F0"
                strokeWidth="10"
                strokeLinecap="round"
              />
            </g>
            <path
              d="M90 66 L90 108 M84 102 L90 108 L96 102 M84 72 L90 66 L96 72"
              stroke="#4B8BFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        )}

        {motion === 'curl' && (
          <g>
            <rect x="64" y="146" width="152" height="5" rx="2.5" fill="#1E293B" />
            {/* Head */}
            <circle cx="132" cy="36" r="12" fill="#E2E8F0" />
            {/* Torso */}
            <line
              x1="132"
              y1="50"
              x2="132"
              y2="104"
              stroke="#F8FAFC"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* Legs */}
            <line
              x1="132"
              y1="104"
              x2="122"
              y2="144"
              stroke="#CBD5E1"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <line
              x1="132"
              y1="104"
              x2="144"
              y2="144"
              stroke="#E2E8F0"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* Fixed upper arm */}
            <line
              x1="136"
              y1="58"
              x2="136"
              y2="94"
              stroke="#FF6B1A"
              strokeWidth="10"
              strokeLinecap="round"
              className="animate-demo-core"
            />
            {/* Curling forearm + dumbbell */}
            <g className="animate-demo-curl">
              <line
                x1="136"
                y1="94"
                x2="174"
                y2="98"
                stroke="#1D6BFF"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <rect x="170" y="88" width="16" height="20" rx="4" fill="#FF6B1A" />
            </g>
          </g>
        )}

        {motion === 'press' && (
          <g>
            <rect x="60" y="146" width="160" height="5" rx="2.5" fill="#1E293B" />
            {/* Athlete torso */}
            <circle cx="140" cy="52" r="11" fill="#E2E8F0" />
            <line
              x1="140"
              y1="66"
              x2="140"
              y2="112"
              stroke="#F8FAFC"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <line
              x1="132"
              y1="112"
              x2="124"
              y2="144"
              stroke="#CBD5E1"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <line
              x1="148"
              y1="112"
              x2="156"
              y2="144"
              stroke="#E2E8F0"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* Highlighted shoulders */}
            <circle cx="122" cy="70" r="7" fill="#FF6B1A" className="animate-demo-core" />
            <circle cx="158" cy="70" r="7" fill="#FF6B1A" className="animate-demo-core" />
            {/* Animated pressing bar & arms */}
            <g className="animate-demo-press">
              <line
                x1="106"
                y1="52"
                x2="106"
                y2="82"
                stroke="#1D6BFF"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <line
                x1="174"
                y1="52"
                x2="174"
                y2="82"
                stroke="#1D6BFF"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <line
                x1="82"
                y1="48"
                x2="198"
                y2="48"
                stroke="#F8FAFC"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <rect x="74" y="37" width="10" height="22" rx="3" fill="#FF6B1A" />
              <rect x="196" y="37" width="10" height="22" rx="3" fill="#FF6B1A" />
            </g>
          </g>
        )}

        {motion === 'pull' && (
          <g>
            <rect x="44" y="146" width="192" height="5" rx="2.5" fill="#1E293B" />
            {/* Cable anchor */}
            <rect x="220" y="54" width="10" height="92" rx="3" fill="#334155" />
            {/* Seated athlete */}
            <circle cx="96" cy="54" r="12" fill="#E2E8F0" />
            <line
              x1="98"
              y1="68"
              x2="102"
              y2="118"
              stroke="#F8FAFC"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* Back highlight */}
            <line
              x1="93"
              y1="72"
              x2="96"
              y2="104"
              stroke="#FF6B1A"
              strokeWidth="10"
              strokeLinecap="round"
              className="animate-demo-core"
            />
            <line
              x1="102"
              y1="118"
              x2="180"
              y2="128"
              stroke="#CBD5E1"
              strokeWidth="11"
              strokeLinecap="round"
            />
            {/* Pulling arm & cable */}
            <g className="animate-demo-pull">
              <line
                x1="108"
                y1="78"
                x2="162"
                y2="86"
                stroke="#1D6BFF"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <line
                x1="162"
                y1="86"
                x2="225"
                y2="86"
                stroke="#94A3B8"
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
              <circle cx="162" cy="86" r="5" fill="#FF6B1A" />
            </g>
          </g>
        )}

        {motion === 'plank' && (
          <g>
            <rect x="28" y="138" width="224" height="5" rx="2.5" fill="#1E293B" />
            <circle cx="206" cy="96" r="11" fill="#E2E8F0" />
            <line
              x1="194"
              y1="102"
              x2="58"
              y2="128"
              stroke="#F8FAFC"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Isometric core tension pulse */}
            <ellipse
              cx="134"
              cy="114"
              rx="32"
              ry="10"
              fill="#FF6B1A"
              className="animate-demo-core"
            />
            <polyline
              points="186,104 186,134 206,134"
              fill="none"
              stroke="#1D6BFF"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>

      {/* Quiet bottom telemetry strip */}
      <div className="absolute bottom-2.5 inset-x-4 flex items-center justify-between text-[11px] text-slate-300/90 font-mono tabular-nums">
        <span>Target: {primaryMuscle}</span>
        <span>Tempo {tempo}</span>
      </div>
    </div>
  );
}
