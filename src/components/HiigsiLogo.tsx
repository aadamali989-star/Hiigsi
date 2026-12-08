interface HiigsiLogoProps {
  compact?: boolean;
}

export function HiigsiLogo({ compact = false }: HiigsiLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={compact ? 28 : 32}
        height={compact ? 28 : 32}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="10" fill="#0B1426" />
        <rect
          x="0.75"
          y="0.75"
          width="34.5"
          height="34.5"
          rx="9.25"
          stroke="#1D6BFF"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        {/* Stylized H + athletic bar */}
        <path
          d="M9 10H13.5V16H22.5V10H27V26H22.5V20H13.5V26H9V10Z"
          fill="#FFFFFF"
        />
        {/* Electric accent diagonal strike */}
        <path d="M13.5 16H22.5L20 20H13.5V16Z" fill="#1D6BFF" />
        {/* Orange peak dot/notch */}
        <rect x="22.5" y="10" width="4.5" height="3.2" fill="#FF6B1A" />
      </svg>
      <span className="font-display text-xl sm:text-2xl font-extrabold tracking-wide text-[#0A101F] dark:text-white leading-none">
        HIIGSI <span className="text-[#1D6BFF]">GYM</span>
      </span>
    </span>
  );
}
