import { Exercise } from '../types/workout';
import { SafeImage } from './ExerciseVisual';

const SKIN = '#EEB48F';
const SKIN_DARK = '#D89A74';
const HAIR = '#374151';
const SHORTS = '#182230';
const SHORTS_DARK = '#0F172A';
const SHOE = '#334155';
const MAT_TOP = '#CBEAFE';
const MAT_SIDE = '#93C5FD';
const EQUIP = '#334155';
const EQUIP_DARK = '#1E293B';
const EQUIP_LIGHT = '#94A3B8';
const CABLE = '#64748B';

interface ExerciseAnimationProps {
  exercise: Exercise;
  paused?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Clean flat-vector animated athlete illustration modeled after the classic
 * Home Workout guide style: warm skin tones, tank top, dark shorts, sneakers,
 * soft sky-blue floor mat, and smooth looping articulated joint motion.
 */
export function ExerciseArtwork({
  exercise,
  paused = false,
  compact = false,
  className = '',
}: ExerciseAnimationProps) {
  const isGym = exercise.mode === 'gym';
  const tank = isGym ? '#FF6B1A' : '#2196F3';
  const tankDark = isGym ? '#EA580C' : '#1565C0';

  return (
    <div
      className={`relative w-full h-full bg-[#F5F8FC] dark:bg-[#EEF3F9] overflow-hidden flex items-center justify-center select-none ${
        paused ? 'demo-paused' : ''
      } ${className}`}
      role="img"
      aria-label={`Animated demonstration of ${exercise.name}`}
    >
      <svg
        viewBox="0 0 220 160"
        className={compact ? 'w-[96%] h-[96%]' : 'w-[92%] max-w-[360px] h-auto'}
        aria-hidden="true"
      >
        {renderAnimatedAthlete(exercise.id, tank, tankDark)}
      </svg>
    </div>
  );
}

function FloorMat({
  x = 24,
  y = 122,
  w = 172,
}: {
  x?: number;
  y?: number;
  w?: number;
}) {
  return (
    <g>
      <polygon
        points={`${x + 12},${y} ${x + w - 12},${y} ${x + w},${y + 18} ${x},${y + 18}`}
        fill={MAT_TOP}
      />
      <rect x={x} y={y + 16} width={w} height="3.5" rx="1.5" fill={MAT_SIDE} />
    </g>
  );
}

function FloorShadow({
  cx = 110,
  cy = 138,
  rx = 44,
  ry = 5,
  className = '',
}: {
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  className?: string;
}) {
  return (
    <ellipse
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      fill="#0F172A"
      opacity="0.11"
      className={className}
    />
  );
}

function Head({
  cx,
  cy,
  r = 9.5,
  hairSide = 'top',
}: {
  cx: number;
  cy: number;
  r?: number;
  hairSide?: 'top' | 'left' | 'right' | 'back-left';
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={SKIN} />
      {hairSide === 'top' && (
        <path
          d={`M ${cx - r + 0.5} ${cy - 1} A ${r} ${r} 0 0 1 ${cx + r - 0.5} ${cy - 1} Q ${cx} ${cy - r * 0.45} ${cx - r + 0.5} ${cy - 1} Z`}
          fill={HAIR}
        />
      )}
      {hairSide === 'left' && (
        <path
          d={`M ${cx - 1} ${cy - r + 0.5} A ${r} ${r} 0 0 0 ${cx - 1} ${cy + r - 0.5} Q ${cx - r * 0.35} ${cy} ${cx - 1} ${cy - r + 0.5} Z`}
          fill={HAIR}
        />
      )}
      {hairSide === 'right' && (
        <path
          d={`M ${cx + 1} ${cy - r + 0.5} A ${r} ${r} 0 0 1 ${cx + 1} ${cy + r - 0.5} Q ${cx + r * 0.35} ${cy} ${cx + 1} ${cy - r + 0.5} Z`}
          fill={HAIR}
        />
      )}
      {hairSide === 'back-left' && (
        <path
          d={`M ${cx - r} ${cy + 1} A ${r} ${r} 0 0 1 ${cx + 3} ${cy - r + 1} Q ${cx - 3} ${cy - 2} ${cx - r} ${cy + 1} Z`}
          fill={HAIR}
        />
      )}
    </g>
  );
}

function Shoe({
  x,
  y,
  dir = 'right',
}: {
  x: number;
  y: number;
  dir?: 'right' | 'left' | 'front';
}) {
  if (dir === 'front') {
    return (
      <g>
        <ellipse cx={x} cy={y} rx="5.5" ry="3.8" fill={SHOE} />
        <rect x={x - 5} y={y + 1.5} width="10" height="2" rx="1" fill="#FFFFFF" />
      </g>
    );
  }
  const s = dir === 'right' ? 1 : -1;
  return (
    <g transform={`translate(${x},${y}) scale(${s},1)`}>
      <path
        d="M -4 -3 L 3 -3 Q 11 -2 11 3 L -4 3 Z"
        fill={SHOE}
      />
      <rect x="-4" y="2.2" width="15" height="2" rx="1" fill="#FFFFFF" />
    </g>
  );
}

function DumbbellShape({
  x,
  y,
  angle = 0,
  scale = 1,
}: {
  x: number;
  y: number;
  angle?: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x},${y}) rotate(${angle}) scale(${scale})`}>
      <rect x="-10" y="-2" width="20" height="4" rx="1.5" fill={EQUIP_LIGHT} />
      <rect x="-12" y="-6.5" width="5" height="13" rx="2" fill={EQUIP_DARK} />
      <rect x="7" y="-6.5" width="5" height="13" rx="2" fill={EQUIP_DARK} />
    </g>
  );
}

function renderAnimatedAthlete(id: string, tank: string, tankDark: string) {
  switch (id) {
    // =========================================================================
    // JUMPING JACKS (signature front-facing animated character from screenshot!)
    // =========================================================================
    case 'h-fb-jumping-jack':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={36} ry={4.5} />
          <g className="hw-hop">
            {/* Left leg */}
            <g className="hw-jack-leg-l" style={{ transformOrigin: '103px 86px' }}>
              <line x1="103" y1="86" x2="96" y2="108" stroke={SHORTS} strokeWidth="10.5" strokeLinecap="round" />
              <line x1="96" y1="106" x2="93" y2="133" stroke={SKIN} strokeWidth="7.5" strokeLinecap="round" />
              <Shoe x={92} y={135} dir="front" />
            </g>
            {/* Right leg */}
            <g className="hw-jack-leg-r" style={{ transformOrigin: '117px 86px' }}>
              <line x1="117" y1="86" x2="124" y2="108" stroke={SHORTS} strokeWidth="10.5" strokeLinecap="round" />
              <line x1="124" y1="106" x2="127" y2="133" stroke={SKIN} strokeWidth="7.5" strokeLinecap="round" />
              <Shoe x={128} y={135} dir="front" />
            </g>
            {/* Shorts pelvis */}
            <rect x="97" y="79" width="26" height="14" rx="5" fill={SHORTS} />
            {/* Left arm */}
            <g className="hw-jack-arm-l" style={{ transformOrigin: '98px 57px' }}>
              <line x1="98" y1="57" x2="88" y2="87" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
              <circle cx="88" cy="89" r="3.2" fill={SKIN} />
            </g>
            {/* Right arm */}
            <g className="hw-jack-arm-r" style={{ transformOrigin: '122px 57px' }}>
              <line x1="122" y1="57" x2="132" y2="87" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
              <circle cx="132" cy="89" r="3.2" fill={SKIN} />
            </g>
            {/* Tank top torso */}
            <path d="M97 54 L123 54 L120 82 L100 82 Z" fill={tank} />
            <path d="M104 54 Q110 61 116 54" fill={SKIN} />
            {/* Head */}
            <rect x="107" y="47" width="6" height="8" fill={SKIN} />
            <Head cx={110} cy={40} r={9.5} />
          </g>
        </g>
      );

    // =========================================================================
    // ABDOMINAL CRUNCHES (exact screenshot style on soft sky-blue mat!)
    // =========================================================================
    case 'h-abs-crunch':
      return (
        <g>
          <FloorMat x={24} y={114} w={172} />
          {/* Back bent leg */}
          <polyline points="122,118 148,88 168,120" fill="none" stroke={SKIN_DARK} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
          <Shoe x={169} y={121} dir="right" />
          {/* Front bent leg */}
          <line x1="118" y1="120" x2="144" y2="91" stroke={SHORTS} strokeWidth="11.5" strokeLinecap="round" />
          <line x1="144" y1="91" x2="162" y2="122" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" />
          <Shoe x={163} y={123} dir="right" />
          {/* Pelvis */}
          <ellipse cx="116" cy="120" rx="13" ry="8.5" fill={SHORTS} />
          {/* Curling torso + reaching arms */}
          <g className="hw-crunch-torso" style={{ transformOrigin: '112px 120px' }}>
            <path d="M72 114 L112 112 L112 127 L72 125 Z" fill={tank} />
            <Head cx={60} cy={117} r={9.5} hairSide="left" />
            {/* Reaching arms toward knees */}
            <line x1="80" y1="116" x2="112" y2="92" stroke={SKIN_DARK} strokeWidth="6.5" strokeLinecap="round" />
            <line x1="82" y1="119" x2="118" y2="94" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
          </g>
        </g>
      );

    // =========================================================================
    // RUSSIAN TWIST (seated V-sit twisting dumbbell on mat — screenshot style!)
    // =========================================================================
    case 'h-abs-db-russian-twist':
      return (
        <g>
          <FloorMat x={34} y={110} w={152} />
          {/* Back leg */}
          <polyline points="110,112 138,88 164,114" fill="none" stroke={SKIN_DARK} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
          <Shoe x={165} y={114} dir="right" />
          {/* Front leg */}
          <line x1="104" y1="114" x2="132" y2="90" stroke={SHORTS} strokeWidth="12" strokeLinecap="round" />
          <line x1="132" y1="90" x2="156" y2="116" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" />
          <Shoe x={157} y={117} dir="right" />
          {/* Hips */}
          <ellipse cx="102" cy="113" rx="14" ry="9" fill={SHORTS} />
          {/* Angled torso */}
          <path d="M68 72 L90 66 L108 109 L88 114 Z" fill={tank} />
          <path d="M76 70 Q84 78 88 68" fill={SKIN} />
          <Head cx={72} cy={56} r={9.5} hairSide="back-left" />
          {/* Rotating arms + dumbbell */}
          <g className="hw-twist-arms" style={{ transformOrigin: '86px 86px' }}>
            <polyline points="74,76 68,94 94,95" fill="none" stroke={SKIN_DARK} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="86,74 102,90 96,95" fill="none" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" strokeLinejoin="round" />
            <DumbbellShape x={96} y={96} angle={18} scale={0.78} />
          </g>
        </g>
      );

    // =========================================================================
    // MOUNTAIN CLIMBER (dynamic alternating knee drive — screenshot style!)
    // =========================================================================
    case 'h-fb-mountain-climber':
      return (
        <g>
          <FloorMat x={18} y={116} w={184} />
          {/* Back driving leg */}
          <g className="hw-climb-b">
            <line x1="92" y1="96" x2="66" y2="108" stroke={SHORTS_DARK} strokeWidth="10" strokeLinecap="round" />
            <line x1="66" y1="108" x2="42" y2="122" stroke={SKIN_DARK} strokeWidth="7.5" strokeLinecap="round" />
            <Shoe x={38} y={122} dir="right" />
          </g>
          {/* Front driving leg */}
          <g className="hw-climb-a">
            <line x1="94" y1="96" x2="72" y2="112" stroke={SHORTS} strokeWidth="10.5" strokeLinecap="round" />
            <line x1="72" y1="112" x2="48" y2="125" stroke={SKIN} strokeWidth="7.8" strokeLinecap="round" />
            <Shoe x={44} y={125} dir="right" />
          </g>
          {/* Fixed high-plank upper body */}
          <line x1="146" y1="80" x2="152" y2="124" stroke={SKIN_DARK} strokeWidth="6.8" strokeLinecap="round" />
          <path d="M92 88 L146 72 L151 87 L98 103 Z" fill={tank} />
          <ellipse cx="96" cy="96" rx="11" ry="8" fill={SHORTS} />
          <line x1="142" y1="82" x2="146" y2="126" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" />
          <Head cx={162} cy={76} r={9.5} hairSide="right" />
        </g>
      );

    // =========================================================================
    // CLASSIC PUSH-UPS & DIAMOND PUSH-UPS
    // =========================================================================
    case 'h-chest-pushup':
    case 'h-arms-diamond-pushup':
      return (
        <g>
          <FloorMat x={18} y={118} w={184} />
          <g className="hw-pushup-body" style={{ transformOrigin: '42px 124px' }}>
            {/* Legs */}
            <line x1="44" y1="122" x2="104" y2="96" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
            <Shoe x={38} y={123} dir="right" />
            {/* Shorts */}
            <line x1="88" y1="102" x2="114" y2="91" stroke={SHORTS} strokeWidth="12" strokeLinecap="round" />
            {/* Tank top */}
            <path d="M110 84 L156 68 L161 83 L115 99 Z" fill={tank} />
            <Head cx={170} cy={69} r={9.5} hairSide="right" />
            {/* Arms */}
            <line
              x1={id === 'h-arms-diamond-pushup' ? '146' : '152'}
              y1="78"
              x2="154"
              y2="123"
              stroke={SKIN_DARK}
              strokeWidth="6.8"
              strokeLinecap="round"
            />
            <line
              x1={id === 'h-arms-diamond-pushup' ? '148' : '156'}
              y1="80"
              x2="156"
              y2="125"
              stroke={SKIN}
              strokeWidth="7.2"
              strokeLinecap="round"
            />
          </g>
          {id === 'h-arms-diamond-pushup' && (
            <polygon points="155,122 162,126 155,130 148,126" fill={tank} opacity="0.7" />
          )}
        </g>
      );

    case 'h-chest-incline-pushup':
      return (
        <g>
          <FloorShadow cx={112} cy={136} rx={72} ry={5} />
          {/* Sturdy incline bench */}
          <rect x="148" y="92" width="48" height="44" rx="5" fill={EQUIP} />
          <rect x="146" y="88" width="52" height="8" rx="3" fill={EQUIP_DARK} />
          <g className="hw-pushup-body" style={{ transformOrigin: '42px 132px' }}>
            <line x1="44" y1="130" x2="104" y2="88" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
            <Shoe x={39} y={131} dir="right" />
            <line x1="88" y1="98" x2="114" y2="80" stroke={SHORTS} strokeWidth="12" strokeLinecap="round" />
            <path d="M108 74 L148 48 L156 61 L116 87 Z" fill={tank} />
            <Head cx={162} cy={46} r={9.5} hairSide="right" />
            <line x1="146" y1="58" x2="160" y2="89" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'h-chest-decline-pushup':
      return (
        <g>
          <FloorShadow cx={112} cy={136} rx={76} ry={5} />
          {/* Elevated foot box on left */}
          <rect x="24" y="92" width="44" height="44" rx="5" fill={EQUIP} />
          <rect x="22" y="88" width="48" height="8" rx="3" fill={EQUIP_DARK} />
          <g className="hw-pushup-body" style={{ transformOrigin: '58px 88px' }}>
            <line x1="58" y1="88" x2="112" y2="88" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
            <Shoe x={52} y={88} dir="right" />
            <line x1="98" y1="88" x2="124" y2="88" stroke={SHORTS} strokeWidth="12" strokeLinecap="round" />
            <path d="M120 80 L164 82 L164 97 L120 96 Z" fill={tank} />
            <Head cx={178} cy={88} r={9.5} hairSide="right" />
            <line x1="160" y1="92" x2="162" y2="132" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'h-chest-archer-pushup':
      return (
        <g>
          <FloorMat x={18} y={118} w={184} />
          <g className="hw-archer-shift">
            {/* Straight wide assist arm */}
            <line x1="126" y1="88" x2="180" y2="124" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            {/* Bent working arm */}
            <polyline points="94,88 70,104 78,124" fill="none" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" strokeLinejoin="round" />
            {/* Torso front view */}
            <rect x="92" y="78" width="36" height="22" rx="8" fill={tank} />
            <rect x="98" y="96" width="24" height="12" rx="4" fill={SHORTS} />
            <Head cx={110} cy={66} r={10} />
          </g>
        </g>
      );

    case 'h-chest-db-floor-press':
      return (
        <g>
          <FloorMat x={20} y={118} w={180} />
          <line x1="122" y1="122" x2="148" y2="94" stroke={SHORTS} strokeWidth="11.5" strokeLinecap="round" />
          <line x1="148" y1="94" x2="166" y2="124" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
          <Shoe x={167} y={125} dir="right" />
          <path d="M68 115 L120 115 L120 128 L68 128 Z" fill={tank} />
          <Head cx={56} cy={120} r={9.5} hairSide="left" />
          <g className="hw-press-up">
            <line x1="88" y1="116" x2="88" y2="78" stroke={SKIN_DARK} strokeWidth="6.5" strokeLinecap="round" />
            <line x1="98" y1="116" x2="98" y2="74" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" />
            <DumbbellShape x={94} y={72} angle={0} scale={0.95} />
          </g>
        </g>
      );

    // =========================================================================
    // ABS — PLANK, BICYCLE, V-UPS
    // =========================================================================
    case 'h-abs-plank':
      return (
        <g>
          <FloorMat x={18} y={116} w={184} />
          <g className="hw-plank-breathe">
            <line x1="42" y1="122" x2="104" y2="102" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
            <Shoe x={37} y={123} dir="right" />
            <line x1="88" y1="107" x2="116" y2="98" stroke={SHORTS} strokeWidth="12" strokeLinecap="round" />
            <path d="M112 91 L158 84 L160 99 L114 106 Z" fill={tank} />
            {/* Subtle glowing core line */}
            <line x1="116" y1="101" x2="144" y2="97" stroke="#FF6B1A" strokeWidth="3.5" strokeLinecap="round" className="hw-muscle-glow" />
            <Head cx={172} cy={88} r={9.5} hairSide="right" />
            {/* Forearms on mat */}
            <polyline points="154,94 154,122 178,122" fill="none" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'h-abs-bicycle':
      return (
        <g>
          <FloorMat x={22} y={116} w={176} />
          <ellipse cx="114" cy="118" rx="13" ry="8.5" fill={SHORTS} />
          <g className="hw-climb-b">
            <line x1="118" y1="116" x2="176" y2="102" stroke={SKIN_DARK} strokeWidth="8" strokeLinecap="round" />
            <Shoe x={178} y={100} dir="right" />
          </g>
          <g className="hw-climb-a">
            <polyline points="116,116 96,90 120,90" fill="none" stroke={SKIN} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <Shoe x={122} y={90} dir="right" />
          </g>
          <g className="hw-crunch-torso" style={{ transformOrigin: '108px 118px' }}>
            <path d="M68 106 L108 112 L106 126 L66 120 Z" fill={tank} />
            <Head cx={58} cy={104} r={9.5} hairSide="left" />
            <polyline points="74,108 66,90 82,92" fill="none" stroke={SKIN} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'h-abs-vup':
      return (
        <g>
          <FloorMat x={20} y={118} w={180} />
          <ellipse cx="110" cy="122" rx="12" ry="8" fill={SHORTS} />
          <g className="hw-vup-torso" style={{ transformOrigin: '110px 122px' }}>
            <path d="M68 106 L110 116 L108 128 L66 118 Z" fill={tank} />
            <Head cx={56} cy={104} r={9} hairSide="left" />
            <line x1="74" y1="108" x2="114" y2="86" stroke={SKIN} strokeWidth="6.5" strokeLinecap="round" />
          </g>
          <g className="hw-vup-legs" style={{ transformOrigin: '110px 122px' }}>
            <line x1="110" y1="122" x2="168" y2="96" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
            <line x1="110" y1="122" x2="132" y2="112" stroke={SHORTS} strokeWidth="11" strokeLinecap="round" />
            <Shoe x={170} y={94} dir="right" />
          </g>
        </g>
      );

    // =========================================================================
    // HOME — ARMS & BACK & SHOULDERS
    // =========================================================================
    case 'h-arms-dips':
      return (
        <g>
          <FloorShadow cx={116} cy={138} rx={64} ry={4.5} />
          {/* Sturdy chair */}
          <rect x="34" y="84" width="46" height="8" rx="3" fill={EQUIP_DARK} />
          <line x1="40" y1="92" x2="40" y2="136" stroke={EQUIP} strokeWidth="5" />
          <line x1="74" y1="92" x2="74" y2="136" stroke={EQUIP} strokeWidth="5" />
          <g className="hw-pushup-dip">
            <polyline points="104,104 146,104 166,133" fill="none" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="102" y1="104" x2="128" y2="104" stroke={SHORTS} strokeWidth="12" strokeLinecap="round" />
            <Shoe x={167} y={134} dir="right" />
            <rect x="94" y="66" width="18" height="36" rx="6" fill={tank} />
            <Head cx={104} cy={54} r={9.5} hairSide="top" />
            <polyline points="96,74 78,94 74,86" fill="none" stroke={SKIN} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'h-arms-db-curl':
    case 'h-arms-db-hammer':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={28} ry={4.5} />
          <line x1="102" y1="94" x2="98" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <line x1="118" y1="94" x2="122" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <Shoe x={97} y={135} dir="front" />
          <Shoe x={123} y={135} dir="front" />
          <path d="M95 82 L125 82 L124 106 L112 106 L110 95 L108 106 L96 106 Z" fill={SHORTS} />
          <path d="M96 50 L124 50 L122 84 L98 84 Z" fill={tank} />
          <Head cx={110} cy={36} r={9.5} />
          {/* Left arm */}
          <line x1="95" y1="54" x2="88" y2="78" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <g
            className={id === 'h-arms-db-hammer' ? 'hw-curl-alt-b' : 'hw-curl-l'}
            style={{ transformOrigin: '88px 78px' }}
          >
            <line x1="88" y1="78" x2="84" y2="100" stroke={SKIN} strokeWidth="6.5" strokeLinecap="round" />
            <DumbbellShape
              x={84}
              y={102}
              angle={id === 'h-arms-db-hammer' ? 90 : 0}
              scale={0.75}
            />
          </g>
          {/* Right arm */}
          <line x1="125" y1="54" x2="132" y2="78" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <g
            className={id === 'h-arms-db-hammer' ? 'hw-curl-alt-a' : 'hw-curl-r'}
            style={{ transformOrigin: '132px 78px' }}
          >
            <line x1="132" y1="78" x2="136" y2="100" stroke={SKIN} strokeWidth="6.5" strokeLinecap="round" />
            <DumbbellShape
              x={136}
              y={102}
              angle={id === 'h-arms-db-hammer' ? 90 : 0}
              scale={0.75}
            />
          </g>
        </g>
      );

    case 'h-back-superman':
    case 'h-back-towel-row':
      return (
        <g>
          <FloorMat x={18} y={118} w={184} />
          <ellipse cx="110" cy="122" rx="14" ry="8" fill={SHORTS} />
          <g className="hw-superman-leg" style={{ transformOrigin: '104px 122px' }}>
            <line x1="104" y1="122" x2="46" y2="112" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
            <Shoe x={42} y={111} dir="left" />
          </g>
          <g className="hw-superman" style={{ transformOrigin: '116px 122px' }}>
            <path d="M114 114 L156 106 L158 121 L116 127 Z" fill={tank} />
            <Head cx={168} cy={107} r={9.5} hairSide="right" />
            <line x1="154" y1="112" x2="192" y2="96" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            {id === 'h-back-towel-row' && (
              <line x1="186" y1="86" x2="198" y2="106" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
            )}
          </g>
        </g>
      );

    case 'h-back-db-row':
      return (
        <g>
          <FloorShadow cx={108} cy={138} rx={42} ry={4.5} />
          <line x1="88" y1="90" x2="80" y2="133" stroke={SKIN_DARK} strokeWidth="8" strokeLinecap="round" />
          <line x1="94" y1="90" x2="104" y2="133" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
          <Shoe x={79} y={134} dir="right" />
          <Shoe x={105} y={134} dir="right" />
          <ellipse cx="92" cy="88" rx="12" ry="9" fill={SHORTS} />
          <path d="M90 78 L138 56 L144 72 L96 94 Z" fill={tank} />
          <Head cx={152} cy={56} r={9.5} hairSide="right" />
          <g className="hw-press-up">
            <line x1="134" y1="68" x2="132" y2="108" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" />
            <DumbbellShape x={132} y={111} scale={0.88} />
          </g>
        </g>
      );

    case 'h-shld-pike':
      return (
        <g>
          <FloorMat x={18} y={118} w={184} />
          <g className="hw-pushup-dip">
            <line x1="56" y1="124" x2="108" y2="48" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
            <line x1="92" y1="71" x2="112" y2="46" stroke={SHORTS} strokeWidth="12" strokeLinecap="round" />
            <Shoe x={50} y={125} dir="right" />
            <path d="M106 46 L144 82 L134 94 L98 58 Z" fill={tank} />
            <Head cx={148} cy={98} r={9.2} hairSide="right" />
            <line x1="138" y1="86" x2="152" y2="124" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'h-shld-db-press':
    case 'g-shld-ohp':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={32} ry={4.5} />
          <line x1="102" y1="96" x2="98" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <line x1="118" y1="96" x2="122" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <Shoe x={97} y={135} dir="front" />
          <Shoe x={123} y={135} dir="front" />
          <path d="M95 84 L125 84 L124 108 L112 108 L110 97 L108 108 L96 108 Z" fill={SHORTS} />
          <path d="M96 56 L124 56 L122 86 L98 86 Z" fill={tank} />
          <Head cx={110} cy={43} r={9.5} />
          <g className="hw-press-up">
            <polyline points="96,60 80,60 80,44" fill="none" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="124,60 140,60 140,44" fill="none" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" strokeLinejoin="round" />
            {id === 'g-shld-ohp' ? (
              <g>
                <line x1="52" y1="42" x2="168" y2="42" stroke={EQUIP_LIGHT} strokeWidth="4" strokeLinecap="round" />
                <rect x="46" y="30" width="9" height="24" rx="2.5" fill={EQUIP_DARK} />
                <rect x="165" y="30" width="9" height="24" rx="2.5" fill={EQUIP_DARK} />
              </g>
            ) : (
              <g>
                <DumbbellShape x={80} y={40} scale={0.78} />
                <DumbbellShape x={140} y={40} scale={0.78} />
              </g>
            )}
          </g>
        </g>
      );

    case 'h-shld-lateral':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={28} ry={4.5} />
          <line x1="102" y1="94" x2="98" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <line x1="118" y1="94" x2="122" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <Shoe x={97} y={135} dir="front" />
          <Shoe x={123} y={135} dir="front" />
          <path d="M95 82 L125 82 L124 106 L112 106 L110 95 L108 106 L96 106 Z" fill={SHORTS} />
          <path d="M96 52 L124 52 L122 84 L98 84 Z" fill={tank} />
          <Head cx={110} cy={38} r={9.5} />
          <g className="hw-lat-raise-l" style={{ transformOrigin: '96px 56px' }}>
            <line x1="96" y1="56" x2="88" y2="92" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <DumbbellShape x={87} y={95} angle={90} scale={0.7} />
          </g>
          <g className="hw-lat-raise-r" style={{ transformOrigin: '124px 56px' }}>
            <line x1="124" y1="56" x2="132" y2="92" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <DumbbellShape x={133} y={95} angle={90} scale={0.7} />
          </g>
        </g>
      );

    // =========================================================================
    // LEGS — SQUAT, GOBLET, JUMP SQUAT, LUNGE
    // =========================================================================
    case 'h-legs-squat':
    case 'h-legs-goblet':
      return (
        <g>
          <FloorShadow cx={112} cy={138} rx={36} ry={4.5} />
          {/* Fixed planted feet */}
          <Shoe x={110} y={135} dir="right" />
          <g className="hw-squat-drop">
            {/* Shins & thighs */}
            <line x1="96" y1="88" x2="122" y2="104" stroke={SHORTS} strokeWidth="12.5" strokeLinecap="round" />
            <line x1="122" y1="104" x2="112" y2="132" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" />
            <path d="M96 48 L116 50 L108 88 L88 86 Z" fill={tank} />
            <Head cx={108} cy={35} r={9.5} hairSide="top" />
            {id === 'h-legs-goblet' ? (
              <g>
                <line x1="108" y1="58" x2="126" y2="66" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
                <DumbbellShape x={130} y={66} angle={90} scale={0.82} />
              </g>
            ) : (
              <line x1="108" y1="56" x2="148" y2="56" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            )}
          </g>
        </g>
      );

    case 'h-legs-jump-squat':
    case 'h-fb-burpee':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={32} ry={4.5} className="hw-shadow-jump" />
          <g className="hw-jump-high">
            <line x1="103" y1="88" x2="98" y2="124" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
            <line x1="117" y1="88" x2="122" y2="124" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
            <Shoe x={97} y={126} dir="front" />
            <Shoe x={123} y={126} dir="front" />
            <path d="M96 78 L124 78 L122 100 L112 100 L110 90 L108 100 L98 100 Z" fill={SHORTS} />
            <path d="M97 50 L123 50 L120 80 L100 80 Z" fill={tank} />
            <Head cx={110} cy={36} r={9.5} />
            <line x1="98" y1="52" x2="88" y2="20" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="122" y1="52" x2="132" y2="20" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'h-legs-lunge':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={58} ry={4.5} />
          <g className="hw-lunge-drop">
            {/* Back stepping leg */}
            <polyline points="98,86 78,106 54,116" fill="none" stroke={SKIN_DARK} strokeWidth="8.2" strokeLinecap="round" strokeLinejoin="round" />
            <Shoe x={50} y={117} dir="right" />
            {/* Front leg */}
            <line x1="102" y1="86" x2="140" y2="88" stroke={SHORTS} strokeWidth="12" strokeLinecap="round" />
            <line x1="140" y1="88" x2="142" y2="120" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" />
            <Shoe x={144} y={121} dir="right" />
            <rect x="92" y="46" width="19" height="40" rx="6" fill={tank} />
            <Head cx={102} cy={33} r={9.5} />
            <polyline points="104,54 114,72 126,64" fill="none" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'h-fb-db-thruster':
    case 'g-fb-clean-press':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={36} ry={4.5} />
          <g className="hw-squat-drop">
            <line x1="100" y1="88" x2="94" y2="122" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
            <line x1="120" y1="88" x2="126" y2="122" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
            <Shoe x={93} y={124} dir="front" />
            <Shoe x={127} y={124} dir="front" />
            <rect x="95" y="76" width="30" height="18" rx="5" fill={SHORTS} />
            <path d="M96 48 L124 48 L122 78 L98 78 Z" fill={tank} />
            <Head cx={110} cy={35} r={9.5} />
          </g>
          <g className="hw-press-up">
            <line x1="96" y1="54" x2="84" y2="28" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="124" y1="54" x2="136" y2="28" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <DumbbellShape x={84} y={24} scale={0.78} />
            <DumbbellShape x={136} y={24} scale={0.78} />
          </g>
        </g>
      );

    // =========================================================================
    // GYM — CHEST (BENCH, INCLINE DB, CABLE FLY, MACHINE PRESS)
    // =========================================================================
    case 'g-chest-bb-bench':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={72} ry={4.5} />
          {/* Flat bench & rack */}
          <rect x="46" y="106" width="110" height="9" rx="3" fill={EQUIP_DARK} />
          <line x1="58" y1="115" x2="58" y2="136" stroke={EQUIP} strokeWidth="5.5" />
          <line x1="142" y1="115" x2="142" y2="136" stroke={EQUIP} strokeWidth="5.5" />
          {/* Supine athlete */}
          <polyline points="142,102 164,104 170,133" fill="none" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="124" y1="102" x2="152" y2="103" stroke={SHORTS} strokeWidth="11.5" strokeLinecap="round" />
          <Shoe x={171} y={134} dir="right" />
          <rect x="74" y="94" width="52" height="13" rx="4" fill={tank} />
          <Head cx={60} cy={98} r={9.2} hairSide="left" />
          {/* Pressing barbell */}
          <g className="hw-press-up">
            <line x1="94" y1="96" x2="94" y2="62" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" />
            <circle cx="94" cy="58" r="16" fill={EQUIP_DARK} stroke={EQUIP_LIGHT} strokeWidth="2.5" />
            <circle cx="94" cy="58" r="4" fill={EQUIP_LIGHT} />
          </g>
        </g>
      );

    case 'g-chest-db-incline':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={68} ry={4.5} />
          {/* 30-degree incline bench */}
          <line x1="58" y1="78" x2="122" y2="112" stroke={EQUIP_DARK} strokeWidth="9" strokeLinecap="round" />
          <line x1="122" y1="112" x2="152" y2="112" stroke={EQUIP_DARK} strokeWidth="9" strokeLinecap="round" />
          <line x1="76" y1="90" x2="76" y2="136" stroke={EQUIP} strokeWidth="5.5" />
          <line x1="140" y1="114" x2="140" y2="136" stroke={EQUIP} strokeWidth="5.5" />
          <polyline points="124,106 160,108 168,133" fill="none" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="118" y1="106" x2="144" y2="107" stroke={SHORTS} strokeWidth="11.5" strokeLinecap="round" />
          <Shoe x={169} y={134} dir="right" />
          <path d="M72 72 L124 99 L118 111 L66 84 Z" fill={tank} />
          <Head cx={64} cy={64} r={9.2} hairSide="left" />
          <g className="hw-press-up">
            <line x1="90" y1="84" x2="94" y2="48" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
            <DumbbellShape x={94} y={44} scale={0.9} />
          </g>
        </g>
      );

    case 'g-chest-cable-fly':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={36} ry={4.5} />
          <rect x="22" y="22" width="10" height="114" rx="2.5" fill={EQUIP} />
          <rect x="188" y="22" width="10" height="114" rx="2.5" fill={EQUIP} />
          <line x1="102" y1="94" x2="98" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <line x1="118" y1="94" x2="122" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <Shoe x={97} y={135} dir="front" />
          <Shoe x={123} y={135} dir="front" />
          <path d="M95 82 L125 82 L124 106 L112 106 L110 95 L108 106 L96 106 Z" fill={SHORTS} />
          <path d="M96 50 L124 50 L122 84 L98 84 Z" fill={tank} />
          <Head cx={110} cy={36} r={9.5} />
          <g className="hw-fly-l" style={{ transformOrigin: '110px 66px' }}>
            <line x1="32" y1="36" x2="66" y2="66" stroke={CABLE} strokeWidth="1.8" strokeDasharray="3 2" />
            <line x1="188" y1="36" x2="154" y2="66" stroke={CABLE} strokeWidth="1.8" strokeDasharray="3 2" />
            <line x1="96" y1="58" x2="66" y2="66" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="124" y1="58" x2="154" y2="66" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <circle cx="66" cy="66" r="3.5" fill={EQUIP_DARK} />
            <circle cx="154" cy="66" r="3.5" fill={EQUIP_DARK} />
          </g>
        </g>
      );

    case 'g-chest-machine-press':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={64} ry={4.5} />
          <rect x="40" y="34" width="22" height="102" rx="3" fill={EQUIP} />
          <rect x="44" y="56" width="14" height="5" fill={tank} />
          <rect x="82" y="56" width="8" height="52" rx="2.5" fill={EQUIP_DARK} />
          <rect x="82" y="102" width="38" height="8" rx="2.5" fill={EQUIP_DARK} />
          <polyline points="100,98 134,100 142,133" fill="none" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="94" y1="98" x2="122" y2="99" stroke={SHORTS} strokeWidth="11.5" strokeLinecap="round" />
          <Shoe x={143} y={134} dir="right" />
          <rect x="90" y="58" width="18" height="38" rx="5" fill={tank} />
          <Head cx={100} cy={45} r={9.2} />
          <g className="hw-press-fwd">
            <line x1="104" y1="68" x2="146" y2="68" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
            <line x1="146" y1="52" x2="146" y2="82" stroke={EQUIP_DARK} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        </g>
      );

    // =========================================================================
    // GYM — BACK (DEADLIFT, LAT PULLDOWN, CABLE ROW, MACHINE ROW)
    // =========================================================================
    case 'g-back-deadlift':
    case 'g-legs-rdl':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={48} ry={4.5} />
          <line x1="92" y1="92" x2="94" y2="133" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" />
          <Shoe x={96} y={134} dir="right" />
          <ellipse cx="92" cy="90" rx="11" ry="8" fill={SHORTS} />
          <g className="hw-hinge-deadlift" style={{ transformOrigin: '92px 90px' }}>
            <rect x="84" y="48" width="18" height="40" rx="5" fill={tank} />
            <Head cx={94} cy={35} r={9.2} />
            <line x1="98" y1="58" x2="108" y2="96" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" />
            {id === 'g-back-deadlift' ? (
              <g>
                <circle cx="110" cy="100" r="15" fill={EQUIP_DARK} stroke={EQUIP_LIGHT} strokeWidth="2.5" />
                <circle cx="110" cy="100" r="3.5" fill={EQUIP_LIGHT} />
              </g>
            ) : (
              <DumbbellShape x={110} y={100} scale={0.85} />
            )}
          </g>
        </g>
      );

    case 'g-back-lat-pulldown':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={42} ry={4.5} />
          {/* Overhead pulley frame */}
          <line x1="110" y1="12" x2="110" y2="136" stroke="#CBD5E1" strokeWidth="6" />
          <rect x="86" y="102" width="48" height="8" rx="3" fill={EQUIP_DARK} />
          <line x1="94" y1="108" x2="90" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <line x1="126" y1="108" x2="130" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <Shoe x={89} y={135} dir="front" />
          <Shoe x={131} y={135} dir="front" />
          <rect x="94" y="92" width="32" height="14" rx="5" fill={SHORTS} />
          <path d="M94 58 L126 58 L121 94 L99 94 Z" fill={tank} />
          <Head cx={110} cy={45} r={9.2} />
          <g className="hw-pull-down">
            <line x1="110" y1="12" x2="110" y2="28" stroke={CABLE} strokeWidth="2" />
            <path d="M58 34 L82 26 L138 26 L162 34" fill="none" stroke={EQUIP_DARK} strokeWidth="4" strokeLinecap="round" />
            <polyline points="94,62 72,46 66,32" fill="none" stroke={SKIN} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="126,62 148,46 154,32" fill="none" stroke={SKIN} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'g-back-cable-row':
    case 'g-back-machine-row':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={72} ry={4.5} />
          <rect x="174" y="28" width="16" height="108" rx="3" fill={EQUIP} />
          <rect x="44" y="108" width="90" height="8" rx="3" fill={EQUIP_DARK} />
          <line x1="78" y1="104" x2="156" y2="114" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
          <line x1="74" y1="104" x2="108" y2="108" stroke={SHORTS} strokeWidth="11.5" strokeLinecap="round" />
          <Shoe x={158} y={114} dir="right" />
          <rect x="64" y="60" width="19" height="44" rx="6" fill={tank} />
          <Head cx={74} cy={47} r={9.2} />
          {id === 'g-back-machine-row' && (
            <rect x="86" y="62" width="8" height="32" rx="3" fill={EQUIP_DARK} />
          )}
          <g className="hw-pull-back">
            <line x1="78" y1="76" x2="124" y2="76" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
            <line x1="124" y1="76" x2="174" y2="76" stroke={CABLE} strokeWidth="2" strokeDasharray="3 2" />
            <circle cx="124" cy="76" r="4" fill={tankDark} />
          </g>
        </g>
      );

    // =========================================================================
    // GYM — SHOULDERS (CABLE LAT, MACHINE PRESS, FACE PULL)
    // =========================================================================
    case 'g-shld-cable-lat':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={42} ry={4.5} />
          <rect x="30" y="26" width="14" height="110" rx="3" fill={EQUIP} />
          <line x1="94" y1="94" x2="90" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <line x1="110" y1="94" x2="114" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <Shoe x={89} y={135} dir="front" />
          <Shoe x={115} y={135} dir="front" />
          <rect x="88" y="82" width="28" height="18" rx="5" fill={SHORTS} />
          <path d="M88 52 L116 52 L114 84 L90 84 Z" fill={tank} />
          <Head cx={102} cy={38} r={9.2} />
          <line x1="88" y1="58" x2="46" y2="70" stroke={SKIN_DARK} strokeWidth="6.5" strokeLinecap="round" />
          <g className="hw-lat-raise-r" style={{ transformOrigin: '116px 56px' }}>
            <line x1="116" y1="56" x2="126" y2="94" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <circle cx="126" cy="96" r="3.5" fill={EQUIP_DARK} />
          </g>
        </g>
      );

    case 'g-shld-machine-press':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={36} ry={4.5} />
          <rect x="92" y="56" width="36" height="50" rx="5" fill={EQUIP} />
          <line x1="98" y1="104" x2="94" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <line x1="122" y1="104" x2="126" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <Shoe x={93} y={135} dir="front" />
          <Shoe x={127} y={135} dir="front" />
          <rect x="94" y="88" width="32" height="16" rx="5" fill={SHORTS} />
          <path d="M96 58 L124 58 L122 90 L98 90 Z" fill={tank} />
          <Head cx={110} cy={45} r={9.2} />
          <g className="hw-press-up">
            <polyline points="96,64 76,60 76,40" fill="none" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="124,64 144,60 144,40" fill="none" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="62" y1="40" x2="88" y2="40" stroke={EQUIP_DARK} strokeWidth="5" strokeLinecap="round" />
            <line x1="132" y1="40" x2="158" y2="40" stroke={EQUIP_DARK} strokeWidth="5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'g-shld-face-pull':
      return (
        <g>
          <FloorShadow cx={104} cy={138} rx={48} ry={4.5} />
          <rect x="176" y="24" width="14" height="112" rx="3" fill={EQUIP} />
          <line x1="78" y1="94" x2="66" y2="133" stroke={SKIN_DARK} strokeWidth="8" strokeLinecap="round" />
          <line x1="86" y1="94" x2="98" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <Shoe x={65} y={134} dir="right" />
          <Shoe x={99} y={134} dir="right" />
          <rect x="70" y="82" width="22" height="18" rx="5" fill={SHORTS} />
          <rect x="70" y="50" width="20" height="34" rx="5" fill={tank} />
          <Head cx={80} cy={37} r={9.2} />
          <g className="hw-pull-back">
            <line x1="86" y1="54" x2="122" y2="44" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="122" y1="44" x2="176" y2="44" stroke={CABLE} strokeWidth="2" strokeDasharray="3 2" />
            <circle cx="122" cy="44" r="4" fill={tankDark} />
          </g>
        </g>
      );

    // =========================================================================
    // GYM — BICEPS, TRICEPS, FOREARMS
    // =========================================================================
    case 'g-bi-seated-db':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={40} ry={4.5} />
          <rect x="78" y="106" width="64" height="8" rx="3" fill={EQUIP_DARK} />
          <line x1="88" y1="114" x2="88" y2="136" stroke={EQUIP} strokeWidth="5" />
          <line x1="132" y1="114" x2="132" y2="136" stroke={EQUIP} strokeWidth="5" />
          <line x1="94" y1="108" x2="90" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <line x1="126" y1="108" x2="130" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <Shoe x={89} y={135} dir="front" />
          <Shoe x={131} y={135} dir="front" />
          <rect x="92" y="92" width="36" height="16" rx="5" fill={SHORTS} />
          <path d="M95 56 L125 56 L123 94 L97 94 Z" fill={tank} />
          <Head cx={110} cy={42} r={9.5} />
          <line x1="94" y1="60" x2="86" y2="86" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <g className="hw-curl-alt-b" style={{ transformOrigin: '86px 86px' }}>
            <line x1="86" y1="86" x2="82" y2="106" stroke={SKIN} strokeWidth="6.5" strokeLinecap="round" />
            <DumbbellShape x={82} y={108} scale={0.75} />
          </g>
          <line x1="126" y1="60" x2="134" y2="86" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <g className="hw-curl-alt-a" style={{ transformOrigin: '134px 86px' }}>
            <line x1="134" y1="86" x2="138" y2="106" stroke={SKIN} strokeWidth="6.5" strokeLinecap="round" />
            <DumbbellShape x={138} y={108} scale={0.75} />
          </g>
        </g>
      );

    case 'g-bi-bb-curl':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={30} ry={4.5} />
          <line x1="102" y1="94" x2="98" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <line x1="118" y1="94" x2="122" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <Shoe x={97} y={135} dir="front" />
          <Shoe x={123} y={135} dir="front" />
          <path d="M95 82 L125 82 L124 106 L112 106 L110 95 L108 106 L96 106 Z" fill={SHORTS} />
          <path d="M96 50 L124 50 L122 84 L98 84 Z" fill={tank} />
          <Head cx={110} cy={36} r={9.5} />
          <line x1="94" y1="54" x2="88" y2="80" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <line x1="126" y1="54" x2="132" y2="80" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <g className="hw-press-up">
            <line x1="58" y1="94" x2="162" y2="94" stroke={EQUIP_LIGHT} strokeWidth="4" strokeLinecap="round" />
            <rect x="52" y="83" width="9" height="22" rx="2.5" fill={EQUIP_DARK} />
            <rect x="159" y="83" width="9" height="22" rx="2.5" fill={EQUIP_DARK} />
          </g>
        </g>
      );

    case 'g-bi-cable-curl':
    case 'g-fa-reverse-curl':
      return (
        <g>
          <FloorShadow cx={102} cy={138} rx={44} ry={4.5} />
          <rect x="174" y="26" width="14" height="110" rx="3" fill={EQUIP} />
          <line x1="82" y1="94" x2="78" y2="133" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
          <Shoe x={80} y={134} dir="right" />
          <rect x="72" y="80" width="20" height="20" rx="5" fill={SHORTS} />
          <rect x="72" y="48" width="20" height="36" rx="5" fill={tank} />
          <Head cx={82} cy={35} r={9.2} />
          <line x1="86" y1="56" x2="88" y2="80" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <g className="hw-curl-r" style={{ transformOrigin: '88px 80px' }}>
            <line x1="88" y1="80" x2="116" y2="82" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <circle cx="118" cy="82" r="4" fill={EQUIP_DARK} />
          </g>
          <line x1="174" y1="126" x2="114" y2="80" stroke={CABLE} strokeWidth="1.8" strokeDasharray="3 2" />
        </g>
      );

    case 'g-tri-pushdown':
      return (
        <g>
          <FloorShadow cx={102} cy={138} rx={44} ry={4.5} />
          <rect x="172" y="20" width="14" height="116" rx="3" fill={EQUIP} />
          <line x1="84" y1="94" x2="80" y2="133" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
          <Shoe x={82} y={134} dir="right" />
          <rect x="74" y="80" width="20" height="20" rx="5" fill={SHORTS} />
          <rect x="74" y="48" width="20" height="36" rx="5" fill={tank} />
          <Head cx={86} cy={35} r={9.2} />
          <line x1="88" y1="56" x2="94" y2="78" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <g className="hw-pull-down">
            <line x1="172" y1="26" x2="120" y2="74" stroke={CABLE} strokeWidth="1.8" strokeDasharray="3 2" />
            <line x1="94" y1="78" x2="120" y2="76" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <circle cx="120" cy="76" r="4.5" fill={EQUIP_DARK} />
          </g>
        </g>
      );

    case 'g-tri-skullcrusher':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={68} ry={4.5} />
          <rect x="52" y="106" width="102" height="9" rx="3" fill={EQUIP_DARK} />
          <line x1="64" y1="115" x2="64" y2="136" stroke={EQUIP} strokeWidth="5.5" />
          <line x1="142" y1="115" x2="142" y2="136" stroke={EQUIP} strokeWidth="5.5" />
          <polyline points="142,102 164,104 170,133" fill="none" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="124" y1="102" x2="152" y2="103" stroke={SHORTS} strokeWidth="11.5" strokeLinecap="round" />
          <Shoe x={171} y={134} dir="right" />
          <rect x="74" y="94" width="52" height="13" rx="4" fill={tank} />
          <Head cx={60} cy={98} r={9.2} hairSide="left" />
          <line x1="88" y1="96" x2="80" y2="62" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          <g className="hw-curl-l" style={{ transformOrigin: '80px 62px' }}>
            <line x1="80" y1="62" x2="54" y2="72" stroke={SKIN} strokeWidth="6.5" strokeLinecap="round" />
            <circle cx="52" cy="72" r="9.5" fill={EQUIP_DARK} />
          </g>
        </g>
      );

    case 'g-tri-overhead-db':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={34} ry={4.5} />
          <rect x="86" y="106" width="48" height="8" rx="3" fill={EQUIP_DARK} />
          <line x1="98" y1="110" x2="94" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <line x1="122" y1="110" x2="126" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <Shoe x={93} y={135} dir="front" />
          <Shoe x={127} y={135} dir="front" />
          <rect x="94" y="92" width="32" height="16" rx="5" fill={SHORTS} />
          <path d="M96 58 L124 58 L122 94 L98 94 Z" fill={tank} />
          <Head cx={110} cy={45} r={9.2} />
          <g className="hw-press-up">
            <line x1="98" y1="58" x2="102" y2="28" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="122" y1="58" x2="118" y2="28" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <DumbbellShape x={110} y={24} scale={0.9} />
          </g>
        </g>
      );

    case 'g-fa-wrist-curl':
      return (
        <g>
          <FloorShadow cx={106} cy={138} rx={52} ry={4.5} />
          <rect x="50" y="106" width="66" height="8" rx="3" fill={EQUIP_DARK} />
          <line x1="62" y1="114" x2="62" y2="136" stroke={EQUIP} strokeWidth="5.5" />
          <polyline points="82,102 128,102 134,133" fill="none" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="76" y1="102" x2="112" y2="102" stroke={SHORTS} strokeWidth="12" strokeLinecap="round" />
          <Shoe x={135} y={134} dir="right" />
          <path d="M84 56 L102 62 L88 102 L70 96 Z" fill={tank} />
          <Head cx={98} cy={46} r={9.2} />
          <polyline points="94,66 104,94 140,94" fill="none" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" strokeLinejoin="round" />
          <g className="hw-plank-breathe">
            <circle cx="146" cy="92" r="8.5" fill={EQUIP_DARK} />
          </g>
        </g>
      );

    case 'g-fa-farmers-hold':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={34} ry={4.5} />
          <g className="hw-plank-breathe">
            <line x1="102" y1="92" x2="98" y2="133" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
            <line x1="118" y1="92" x2="122" y2="133" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
            <Shoe x={97} y={135} dir="front" />
            <Shoe x={123} y={135} dir="front" />
            <rect x="94" y="80" width="32" height="18" rx="5" fill={SHORTS} />
            <path d="M94 48 L126 48 L123 82 L97 82 Z" fill={tank} />
            <Head cx={110} cy={34} r={9.5} />
            <line x1="92" y1="54" x2="82" y2="100" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" />
            <line x1="128" y1="54" x2="138" y2="100" stroke={SKIN} strokeWidth="7.2" strokeLinecap="round" />
            <DumbbellShape x={80} y={106} scale={1} />
            <DumbbellShape x={140} y={106} scale={1} />
          </g>
        </g>
      );

    // =========================================================================
    // GYM — ABS & LEGS & FULL BODY
    // =========================================================================
    case 'g-abs-cable-crunch':
      return (
        <g>
          <FloorMat x={34} y={120} w={132} />
          <rect x="172" y="18" width="14" height="118" rx="3" fill={EQUIP} />
          <polyline points="62,126 98,126 94,94" fill="none" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="94" y1="94" x2="96" y2="112" stroke={SHORTS} strokeWidth="12" strokeLinecap="round" />
          <g className="hw-crunch-torso" style={{ transformOrigin: '94px 94px' }}>
            <path d="M90 64 L110 68 L104 96 L84 92 Z" fill={tank} />
            <Head cx={106} cy={56} r={9.2} hairSide="right" />
            <line x1="104" y1="68" x2="120" y2="54" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="120" y1="54" x2="172" y2="26" stroke={CABLE} strokeWidth="1.8" strokeDasharray="3 2" />
          </g>
        </g>
      );

    case 'g-abs-machine-crunch':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={52} ry={4.5} />
          <rect x="52" y="34" width="18" height="102" rx="3" fill={EQUIP} />
          <rect x="86" y="102" width="44" height="8" rx="3" fill={EQUIP_DARK} />
          <polyline points="104,98 136,100 142,133" fill="none" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="96" y1="98" x2="124" y2="99" stroke={SHORTS} strokeWidth="11.5" strokeLinecap="round" />
          <Shoe x={143} y={134} dir="right" />
          <g className="hw-crunch-torso" style={{ transformOrigin: '98px 98px' }}>
            <rect x="90" y="58" width="18" height="40" rx="5" fill={tank} />
            <Head cx={102} cy={46} r={9.2} />
            <line x1="70" y1="54" x2="110" y2="64" stroke={EQUIP_DARK} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'g-abs-cable-woodchop':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={36} ry={4.5} />
          <rect x="26" y="22" width="14" height="114" rx="3" fill={EQUIP} />
          <line x1="100" y1="94" x2="90" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <line x1="120" y1="94" x2="130" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
          <Shoe x={89} y={135} dir="front" />
          <Shoe x={131} y={135} dir="front" />
          <rect x="94" y="82" width="32" height="16" rx="5" fill={SHORTS} />
          <path d="M96 50 L124 50 L122 84 L98 84 Z" fill={tank} />
          <Head cx={110} cy={36} r={9.5} />
          <g className="hw-woodchop">
            <line x1="40" y1="40" x2="114" y2="74" stroke={CABLE} strokeWidth="1.8" strokeDasharray="3 2" />
            <line x1="100" y1="62" x2="114" y2="74" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <circle cx="114" cy="74" r="4.5" fill={EQUIP_DARK} />
          </g>
        </g>
      );

    case 'g-legs-bb-squat':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={38} ry={4.5} />
          <line x1="68" y1="18" x2="68" y2="136" stroke="#CBD5E1" strokeWidth="4" />
          <line x1="152" y1="18" x2="152" y2="136" stroke="#CBD5E1" strokeWidth="4" />
          <g className="hw-squat-drop">
            <line x1="100" y1="86" x2="92" y2="118" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
            <line x1="120" y1="86" x2="128" y2="118" stroke={SKIN} strokeWidth="8.2" strokeLinecap="round" />
            <Shoe x={91} y={120} dir="front" />
            <Shoe x={129} y={120} dir="front" />
            <rect x="94" y="74" width="32" height="18" rx="5" fill={SHORTS} />
            <path d="M96 46 L124 46 L122 76 L98 76 Z" fill={tank} />
            <Head cx={110} cy={33} r={9.2} />
            {/* Loaded barbell on upper traps */}
            <line x1="44" y1="48" x2="176" y2="48" stroke={EQUIP_LIGHT} strokeWidth="4" strokeLinecap="round" />
            <rect x="38" y="34" width="9" height="28" rx="2.5" fill={EQUIP_DARK} />
            <rect x="173" y="34" width="9" height="28" rx="2.5" fill={EQUIP_DARK} />
          </g>
        </g>
      );

    case 'g-legs-leg-press':
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={72} ry={4.5} />
          <line x1="94" y1="124" x2="180" y2="46" stroke="#CBD5E1" strokeWidth="6" strokeLinecap="round" />
          <line x1="42" y1="86" x2="88" y2="124" stroke={EQUIP_DARK} strokeWidth="9" strokeLinecap="round" />
          <path d="M52 78 L92 110 L84 120 L44 88 Z" fill={tank} />
          <Head cx={46} cy={68} r={9} hairSide="left" />
          <ellipse cx="90" cy="114" rx="12" ry="9" fill={SHORTS} />
          <g className="hw-leg-press">
            <polyline points="92,110 112,82 146,66" fill="none" stroke={SKIN} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="138" y1="48" x2="168" y2="78" stroke={EQUIP_DARK} strokeWidth="9" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'g-legs-leg-curl':
      return (
        <g>
          <FloorShadow cx={108} cy={138} rx={52} ry={4.5} />
          <rect x="64" y="56" width="9" height="52" rx="3" fill={EQUIP_DARK} />
          <rect x="64" y="98" width="54" height="9" rx="3" fill={EQUIP_DARK} />
          <rect x="74" y="58" width="18" height="38" rx="5" fill={tank} />
          <Head cx={84} cy={45} r={9.2} />
          <line x1="84" y1="94" x2="126" y2="94" stroke={SHORTS} strokeWidth="12" strokeLinecap="round" />
          <g className="hw-leg-curl" style={{ transformOrigin: '126px 94px' }}>
            <line x1="126" y1="94" x2="162" y2="98" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" />
            <Shoe x={164} y={98} dir="right" />
            <circle cx="156" cy="105" r="6" fill={tank} />
          </g>
        </g>
      );

    case 'g-fb-cable-pullthrough':
      return (
        <g>
          <FloorShadow cx={116} cy={138} rx={52} ry={4.5} />
          <rect x="30" y="34" width="14" height="102" rx="3" fill={EQUIP} />
          <line x1="118" y1="92" x2="118" y2="133" stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" />
          <Shoe x={120} y={134} dir="right" />
          <ellipse cx="118" cy="90" rx="11" ry="8" fill={SHORTS} />
          <g className="hw-hinge-deadlift" style={{ transformOrigin: '118px 90px' }}>
            <rect x="110" y="48" width="18" height="40" rx="5" fill={tank} />
            <Head cx={120} cy={35} r={9.2} />
            <line x1="118" y1="58" x2="108" y2="98" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
            <line x1="44" y1="122" x2="108" y2="98" stroke={CABLE} strokeWidth="1.8" strokeDasharray="3 2" />
          </g>
        </g>
      );

    default:
      return (
        <g>
          <FloorShadow cx={110} cy={138} rx={30} ry={4.5} />
          <g className="hw-hop">
            <line x1="102" y1="94" x2="98" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
            <line x1="118" y1="94" x2="122" y2="133" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
            <Shoe x={97} y={135} dir="front" />
            <Shoe x={123} y={135} dir="front" />
            <rect x="95" y="80" width="30" height="18" rx="5" fill={SHORTS} />
            <path d="M96 50 L124 50 L122 82 L98 82 Z" fill={tank} />
            <Head cx={110} cy={36} r={9.5} />
            <line x1="94" y1="56" x2="80" y2="82" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
            <line x1="126" y1="56" x2="140" y2="82" stroke={SKIN} strokeWidth="6.8" strokeLinecap="round" />
          </g>
        </g>
      );
  }
}

interface ExerciseThumbProps {
  exercise: Exercise;
  compact?: boolean;
  paused?: boolean;
  /** Prefer real photo if available; defaults to false so lists/cards show crisp animated character figures like Home Workout */
  preferPhoto?: boolean;
  imgClassName?: string;
}

/**
 * Unified exercise visual component: displays the live articulated flat-vector
 * character animation by default (matching the Home Workout screenshot style),
 * or the exercise's unique photograph when `preferPhoto` is true and available.
 */
export function ExerciseThumb({
  exercise,
  compact = false,
  paused = false,
  preferPhoto = false,
  imgClassName = 'w-full h-full object-cover',
}: ExerciseThumbProps) {
  if (preferPhoto && exercise.image) {
    return (
      <SafeImage
        src={exercise.image}
        alt={exercise.name}
        className={`${imgClassName} ${exercise.imageFocus ?? 'object-center'}`}
        fallbackTitle={exercise.name}
      />
    );
  }

  return (
    <ExerciseArtwork
      exercise={exercise}
      compact={compact}
      paused={paused}
    />
  );
}
