import {
  Exercise,
  Exercise3DId,
  MuscleGroupKey,
  VariationLevel,
  WorkoutMode,
} from '../types/workout';

export type CameraPreset = 'angle' | 'front' | 'side' | 'back';

export interface Exercise3DVariation {
  level: VariationLevel;
  title: string;
  cue: string;
  setsReps: string;
}

export interface Exercise3DSpec {
  id: Exercise3DId;
  name: string;
  nameSo: string;
  mode: WorkoutMode;
  targetSummary: string;
  targetSummarySo: string;
  defaultCamera: CameraPreset;
  primaryMuscles: MuscleGroupKey[];
  secondaryMuscles: MuscleGroupKey[];
  cycleSeconds: number;
  startPosition: string;
  endPosition: string;
  phaseLabels: [string, string, string];
  steps: string[];
  mistakes: Array<{ mistake: string; fix: string }>;
  safetyTips: string[];
  variations: Record<VariationLevel, Exercise3DVariation>;
  equipmentLabel: string;
}

export const MUSCLE_LABELS: Record<
  MuscleGroupKey,
  { en: string; so: string }
> = {
  chest: { en: 'Chest (Pectorals)', so: 'Laabta' },
  abs: { en: 'Abs & Core', so: 'Caloosha & Core' },
  shoulders: { en: 'Shoulders (Deltoids)', so: 'Garbaha' },
  biceps: { en: 'Biceps', so: 'Muruqa Gacanta' },
  triceps: { en: 'Triceps', so: 'Gacanta Dambe' },
  back: { en: 'Back (Lats & Traps)', so: 'Dhabarka' },
  glutes: { en: 'Glutes', so: 'Barida' },
  quads: { en: 'Quadriceps', so: 'Bowdada Hore' },
  hamstrings: { en: 'Hamstrings', so: 'Bowdada Dambe' },
  calves: { en: 'Calves', so: 'Kubka' },
};

export const EXERCISES_3D: Exercise3DSpec[] = [
  // =========================================================================
  // 1. HOME WORKOUT ANIMATIONS (7)
  // =========================================================================
  {
    id: 'push-ups',
    name: 'Push-ups',
    nameSo: 'Riixidda Dhulka (Push-ups)',
    mode: 'home',
    targetSummary: 'Chest & Triceps',
    targetSummarySo: 'Laabta & Gacanta Dambe',
    defaultCamera: 'side',
    primaryMuscles: ['chest', 'triceps'],
    secondaryMuscles: ['shoulders', 'abs'],
    cycleSeconds: 2.6,
    equipmentLabel: 'Exercise Mat · Bodyweight',
    startPosition:
      'High plank with palms slightly wider than shoulders, arms locked, and a straight line from head to heels.',
    endPosition:
      'Chest hovers 2–3 cm above the mat with elbows angled ~45° from your torso, then drive back to lockout.',
    phaseLabels: ['High Plank', 'Chest Low (45° Elbows)', 'Lockout Drive'],
    steps: [
      'Place hands firmly under and slightly outside shoulders with fingers spread wide.',
      'Squeeze glutes and brace your core so hips stay level with shoulders.',
      'Inhale as you lower your chest under control for 2 seconds, keeping elbows tucked at 45°.',
      'Pause briefly just above the floor without letting your lower back sag.',
      'Exhale and press forcefully through your palms back to the starting high plank.',
    ],
    mistakes: [
      {
        mistake: 'Flaring elbows out to 90°',
        fix: 'Rotate pits of elbows forward so arms form an arrow shape (45°), not a T.',
      },
      {
        mistake: 'Sagging hips or piking glutes',
        fix: 'Tuck pelvis slightly and keep abs and glutes engaged throughout every rep.',
      },
    ],
    safetyTips: [
      'Stop if you feel sharp wrist or anterior shoulder pain; use push-up handles or fists for neutral wrists.',
      'Keep your gaze slightly ahead of your fingertips to maintain a neutral cervical spine.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Knee Push-ups',
        cue: 'Rest knees on the mat while maintaining a straight torso line from head to knees.',
        setsReps: '3 × 10–12 reps',
      },
      standard: {
        level: 'standard',
        title: 'Classic Push-ups',
        cue: 'Full bodyweight plank, controlled 2-second descent, full lockout at top.',
        setsReps: '3 × 12–15 reps',
      },
      advanced: {
        level: 'advanced',
        title: 'Tempo Deep Push-ups',
        cue: 'Deeper chest range with explosive upward drive and tight core tension.',
        setsReps: '4 × 15–20 reps',
      },
    },
  },
  {
    id: 'sit-ups',
    name: 'Sit-ups',
    nameSo: 'Fariisiga Caloosha (Sit-ups)',
    mode: 'home',
    targetSummary: 'Abdominal Muscles',
    targetSummarySo: 'Muruqyada Caloosha',
    defaultCamera: 'side',
    primaryMuscles: ['abs'],
    secondaryMuscles: ['quads'],
    cycleSeconds: 2.8,
    equipmentLabel: 'Exercise Mat · Bodyweight',
    startPosition:
      'Lie flat on your back with knees bent ~90°, feet flat on the mat, and hands lightly near temples or across chest.',
    endPosition:
      'Torso rises smoothly until chest approaches thighs without rounding the neck, then lowers vertebra by vertebra.',
    phaseLabels: ['Supine Start', 'Peak Crunch Up', 'Controlled Descent'],
    steps: [
      'Lie back on the mat with feet flat and hip-width apart, knees bent.',
      'Cross arms over your chest or lightly touch fingertips behind ears (never pull the neck).',
      'Exhale as you brace your abs and curl your shoulders, then upper and lower back off the mat.',
      'Reach an upright position near your knees and hold the abdominal squeeze for 1 second.',
      'Inhale and slowly unroll back down to the mat under control.',
    ],
    mistakes: [
      {
        mistake: 'Pulling on the back of your head',
        fix: 'Keep chin slightly tucked with a fist-sized gap to your chest and hands light.',
      },
      {
        mistake: 'Dropping quickly back to the floor',
        fix: 'Control the lowering phase for 2–3 seconds to double core activation.',
      },
    ],
    safetyTips: [
      'Use a cushioned mat to protect your tailbone and lumbar spine.',
      'If lower back feels strained, switch to the Beginner Partial Crunch variation.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Partial Ab Crunch',
        cue: 'Lift only head and shoulder blades ~30° off the mat while lower back stays pressed down.',
        setsReps: '3 × 15 reps',
      },
      standard: {
        level: 'standard',
        title: 'Full Mat Sit-up',
        cue: 'Smooth full-range curl up to upright position with steady breathing.',
        setsReps: '3 × 16–20 reps',
      },
      advanced: {
        level: 'advanced',
        title: 'V-Up Crunch',
        cue: 'Elevate legs simultaneously to meet your rising torso for maximum core demand.',
        setsReps: '4 × 15 reps',
      },
    },
  },
  {
    id: 'plank',
    name: 'Plank',
    nameSo: 'Is-haynta Core (Plank)',
    mode: 'home',
    targetSummary: 'Core Strength',
    targetSummarySo: 'Xoogga Caloosha & Core',
    defaultCamera: 'side',
    primaryMuscles: ['abs'],
    secondaryMuscles: ['shoulders', 'glutes', 'back'],
    cycleSeconds: 3.0,
    equipmentLabel: 'Exercise Mat · Isometric',
    startPosition:
      'Forearms flat on the mat with elbows directly beneath shoulders, toes tucked, body raised in a rigid plank.',
    endPosition:
      'Hold steady neutral spine alignment with continuous deep breathing and active core bracing.',
    phaseLabels: ['Set Alignment', 'Peak Core Brace', 'Steady Hold'],
    steps: [
      'Position elbows directly under shoulders with forearms parallel and palms flat or clasped.',
      'Step feet back hip-width apart and press through the balls of your feet.',
      'Draw your belly button toward your spine and squeeze glutes and quads firmly.',
      'Gaze down between your forearms so neck and spine remain one straight line.',
      'Breathe rhythmically through your nose without holding your breath.',
    ],
    mistakes: [
      {
        mistake: 'Letting the lower back dip down',
        fix: 'Engage glutes and imagine pulling your elbows toward your toes.',
      },
      {
        mistake: 'Holding your breath',
        fix: 'Take slow, shallow diaphragmatic breaths while keeping abs braced.',
      },
    ],
    safetyTips: [
      'End the set immediately if your lower back starts arching or aching.',
      'Quality form for 25 seconds beats shaky sagging form for 60 seconds.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Knee Forearm Plank',
        cue: 'Drop knees gently to the mat while keeping abs tightly braced and spine flat.',
        setsReps: '3 × 30 sec',
      },
      standard: {
        level: 'standard',
        title: 'Forearm Plank',
        cue: 'Classic straight-body isometric hold with subtle scapular protraction.',
        setsReps: '3 × 45–60 sec',
      },
      advanced: {
        level: 'advanced',
        title: 'Alternating Leg-Lift Plank',
        cue: 'Alternately raise one straight leg off the mat without rotating your hips.',
        setsReps: '3 × 45 sec',
      },
    },
  },
  {
    id: 'squats',
    name: 'Squats',
    nameSo: 'Fariisiga Lugaha (Squats)',
    mode: 'home',
    targetSummary: 'Legs & Glutes',
    targetSummarySo: 'Lugaha & Barida',
    defaultCamera: 'angle',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'abs', 'calves'],
    cycleSeconds: 2.8,
    equipmentLabel: 'Bodyweight · No Equipment',
    startPosition:
      'Stand tall with feet shoulder-width apart, toes turned slightly out (~15°), chest lifted, core braced.',
    endPosition:
      'Hips sink back and down until thighs are at least parallel to the floor, knees tracking over toes, then drive up.',
    phaseLabels: ['Tall Stance', 'Parallel Depth', 'Glute Lockout'],
    steps: [
      'Set feet shoulder-width apart and distribute weight evenly across heel, big toe, and pinky toe.',
      'Inhale, brace your core, and initiate by pushing hips backward and bending knees together.',
      'Extend arms forward for counterbalance while keeping chest proud and back flat.',
      'Lower until thighs reach parallel (or comfortable mobility depth) with knees tracking over middle toes.',
      'Exhale and push the floor away through mid-foot and heels to stand tall and squeeze glutes.',
    ],
    mistakes: [
      {
        mistake: 'Knees caving inward (valgus)',
        fix: 'Actively press knees outward in line with your second and third toes.',
      },
      {
        mistake: 'Heels lifting off the floor',
        fix: 'Shift weight slightly back toward heels and warm up ankle mobility.',
      },
    ],
    safetyTips: [
      'Never round your lower back at the bottom of the squat; stop at the depth you control cleanly.',
      'Keep movements smooth—avoid bouncing forcefully out of the bottom.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Half / Box Squat',
        cue: 'Descend to ~45° knee bend with controlled tempo and upright torso.',
        setsReps: '3 × 12 reps',
      },
      standard: {
        level: 'standard',
        title: 'Bodyweight Squat',
        cue: 'Full parallel thigh depth with arms counterbalancing forward.',
        setsReps: '3 × 15–20 reps',
      },
      advanced: {
        level: 'advanced',
        title: 'Deep Jump Squat',
        cue: 'Lower below parallel and explode smoothly upward through calves and hips.',
        setsReps: '4 × 15 reps',
      },
    },
  },
  {
    id: 'lunges',
    name: 'Lunges',
    nameSo: 'Tallaabada Lugaha (Lunges)',
    mode: 'home',
    targetSummary: 'Leg Muscles',
    targetSummarySo: 'Muruqyada Lugaha & Barida',
    defaultCamera: 'side',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'calves', 'abs'],
    cycleSeconds: 3.2,
    equipmentLabel: 'Bodyweight · Unilateral',
    startPosition:
      'Stand tall with feet hip-width apart, core engaged, and hands on hips or naturally at sides.',
    endPosition:
      'Both knees bent ~90° with front shin nearly vertical and back knee hovering gently above the floor.',
    phaseLabels: ['Split Setup', '90° Low Lunge', 'Drive Back Up'],
    steps: [
      'Stand upright with shoulders back and step one foot forward about 2–3 feet.',
      'Keep your feet on hip-width "train tracks" rather than a tightrope for balance.',
      'Inhale and lower your back knee straight down toward the floor until both knees hit ~90°.',
      'Keep your torso tall and front heel glued to the ground.',
      'Exhale and press firmly through the front heel to return to standing, then switch sides.',
    ],
    mistakes: [
      {
        mistake: 'Leaning torso heavily forward',
        fix: 'Stack shoulders directly above hips and brace your abs.',
      },
      {
        mistake: 'Banging the rear knee on the floor',
        fix: 'Pause 2 cm above the ground with controlled lowering.',
      },
    ],
    safetyTips: [
      'Step slightly wider laterally if you feel wobbly during transitions.',
      'Keep your front knee aligned over your foot rather than collapsing inward.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Shallow Split Squat',
        cue: 'Reduced depth (~50% bend) to build single-leg stability safely.',
        setsReps: '3 × 8 / leg',
      },
      standard: {
        level: 'standard',
        title: 'Alternating Lunges',
        cue: 'Full 90°/90° alternating left and right leg lunges with crisp balance.',
        setsReps: '3 × 10 / leg',
      },
      advanced: {
        level: 'advanced',
        title: 'Deep Athletic Lunge',
        cue: 'Deeper stride and dynamic alternating leg switch with strong arm drive.',
        setsReps: '4 × 12 / leg',
      },
    },
  },
  {
    id: 'jumping-jacks',
    name: 'Jumping Jacks',
    nameSo: 'Boodboodka Jirka (Jumping Jacks)',
    mode: 'home',
    targetSummary: 'Full Body & Cardio',
    targetSummarySo: 'Jirka Dhan & Wadnaha',
    defaultCamera: 'front',
    primaryMuscles: ['shoulders', 'calves'],
    secondaryMuscles: ['quads', 'glutes', 'abs'],
    cycleSeconds: 1.5,
    equipmentLabel: 'Bodyweight · Cardio',
    startPosition:
      'Stand tall with feet together, knees soft, and arms relaxed at your sides.',
    endPosition:
      'Feet jumped wide outside shoulder width while straight arms sweep overhead to meet at the top.',
    phaseLabels: ['Closed Stance', 'Overhead Open', 'Soft Landing'],
    steps: [
      'Start upright with core lightly engaged and weight on the balls of your feet.',
      'Jump both feet smoothly out past shoulder width while sweeping arms out and overhead.',
      'Land softly with knees slightly bent to absorb impact quietly.',
      'Immediately jump feet back together as you lower arms smoothly to your sides.',
      'Maintain an even, rhythmic breathing pace throughout the interval.',
    ],
    mistakes: [
      {
        mistake: 'Landing flat-footed with locked knees',
        fix: 'Stay light on the balls of your feet and bend knees slightly on every landing.',
      },
      {
        mistake: 'Shrugging shoulders up toward ears',
        fix: 'Keep shoulder blades down and sweep arms cleanly in a wide arc.',
      },
    ],
    safetyTips: [
      'Wear supportive athletic shoes or train on a shock-absorbing mat.',
      'Use the Beginner Step-Out Jack variation for zero-impact joint protection.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Low-Impact Step Jacks',
        cue: 'Step one foot out at a time while raising arms—zero jumping impact.',
        setsReps: '3 × 30 sec',
      },
      standard: {
        level: 'standard',
        title: 'Classic Jumping Jacks',
        cue: 'Crisp bilateral hop with full overhead arm arc and soft knees.',
        setsReps: '3 × 45 sec',
      },
      advanced: {
        level: 'advanced',
        title: 'Power Star Jacks',
        cue: 'Higher vertical jump with wider star extension for elevated cardio burn.',
        setsReps: '4 × 45 sec',
      },
    },
  },
  {
    id: 'mountain-climbers',
    name: 'Mountain Climbers',
    nameSo: 'Fuulidda Buurta (Mountain Climbers)',
    mode: 'home',
    targetSummary: 'Core & Cardio',
    targetSummarySo: 'Caloosha & Wadnaha',
    defaultCamera: 'side',
    primaryMuscles: ['abs', 'quads'],
    secondaryMuscles: ['shoulders', 'triceps', 'glutes'],
    cycleSeconds: 1.4,
    equipmentLabel: 'Exercise Mat · Conditioning',
    startPosition:
      'Strong high plank with wrists directly under shoulders, body straight, core braced tight.',
    endPosition:
      'Alternating knees drive rapidly forward toward chest while hips remain low and stable.',
    phaseLabels: ['Left Knee Drive', 'Plank Switch', 'Right Knee Drive'],
    steps: [
      'Set up in a solid high plank pressing the floor away through your hands.',
      'Drive your right knee sharply forward toward your chest without letting hips bounce up.',
      'Extend the right leg back as you simultaneously drive the left knee forward.',
      'Keep shoulders stacked directly over wrists and gaze slightly ahead of hands.',
      'Control your breathing—exhale sharply every two knee drives.',
    ],
    mistakes: [
      {
        mistake: 'Bouncing hips high into the air',
        fix: 'Slow the tempo slightly and keep pelvis level with shoulders.',
      },
      {
        mistake: 'Drifting shoulders behind wrists',
        fix: 'Lean slightly forward so shoulders stay directly over palms.',
      },
    ],
    safetyTips: [
      'Keep wrists neutral and distribute pressure across the whole palm.',
      'Prioritize spinal stability over pure speed when fatigue sets in.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Slow March Climbers',
        cue: 'Controlled step-in knee drives with zero bounce and steady core focus.',
        setsReps: '3 × 25 sec',
      },
      standard: {
        level: 'standard',
        title: 'Standard Mountain Climbers',
        cue: 'Smooth continuous alternating knee drives at moderate cardio pace.',
        setsReps: '3 × 40 sec',
      },
      advanced: {
        level: 'advanced',
        title: 'Cross-Body Sprint Climbers',
        cue: 'High-speed knee drives angled slightly across toward opposite elbow.',
        setsReps: '4 × 45 sec',
      },
    },
  },

  // =========================================================================
  // 2. GYM WORKOUT ANIMATIONS (7)
  // =========================================================================
  {
    id: 'bench-press',
    name: 'Bench Press',
    nameSo: 'Riixidda Birta (Bench Press)',
    mode: 'gym',
    targetSummary: 'Chest, Triceps & Front Delts',
    targetSummarySo: 'Laabta & Gacanta Dambe',
    defaultCamera: 'angle',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps', 'shoulders'],
    cycleSeconds: 2.9,
    equipmentLabel: 'Flat Bench · Olympic Barbell',
    startPosition:
      'Lie flat on bench with eyes under bar, shoulder blades retracted, feet planted flat, barbell locked out above mid-chest.',
    endPosition:
      'Bar descends smoothly to touch lower-mid chest with elbows at ~45–60°, then drives up in a slight arc.',
    phaseLabels: ['Top Lockout', 'Mid-Chest Touch', 'Press Drive'],
    steps: [
      'Plant feet firmly on the floor, retract and depress shoulder blades into the bench pad.',
      'Grip the barbell slightly wider than shoulder width with thumbs wrapped securely around the bar.',
      'Unrack and position the bar directly over your mid-chest with wrists stacked straight over elbows.',
      'Inhale and lower the bar steadily to the lower chest line, tucking elbows ~45–60°.',
      'Exhale and press the bar upward and slightly back toward your shoulder line to full lockout.',
    ],
    mistakes: [
      {
        mistake: 'Bouncing the bar off the chest',
        fix: 'Touch gently with full muscular control before initiating the press.',
      },
      {
        mistake: 'Flaring elbows out and lifting glutes off bench',
        fix: 'Keep glutes glued to the pad and drive feet into the floor for stable leg drive.',
      },
    ],
    safetyTips: [
      'Always use safety pins or a spotter on heavy working sets.',
      'Never use a thumbless ("suicide") grip—wrap thumbs tightly around the barbell.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Light Tempo Press',
        cue: 'Moderate range of motion with empty bar or light plates to master bar path.',
        setsReps: '3 × 10–12 reps',
      },
      standard: {
        level: 'standard',
        title: 'Flat Barbell Bench Press',
        cue: 'Full chest touch, 45° elbow tuck, powerful controlled lockout.',
        setsReps: '4 × 8–10 reps',
      },
      advanced: {
        level: 'advanced',
        title: 'Paused Heavy Bench Press',
        cue: '1-second dead pause on the chest to eliminate momentum and build raw strength.',
        setsReps: '4 × 5–6 reps',
      },
    },
  },
  {
    id: 'dumbbell-curls',
    name: 'Dumbbell Curls',
    nameSo: 'Laabidda Dumbbell (Biceps)',
    mode: 'gym',
    targetSummary: 'Biceps Brachii',
    targetSummarySo: 'Muruqa Gacanta (Biceps)',
    defaultCamera: 'front',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['shoulders'],
    cycleSeconds: 2.6,
    equipmentLabel: 'Pair of Hex Dumbbells',
    startPosition:
      'Stand tall holding dumbbells at sides with palms facing forward/inward, elbows pinned beside ribs.',
    endPosition:
      'Dumbbells curled smoothly to shoulder height with peak bicep squeeze and zero torso swing.',
    phaseLabels: ['Full Extension', 'Peak Squeeze', 'Slow Lower'],
    steps: [
      'Stand upright with feet hip-width apart, chest lifted, and abs braced.',
      'Keep upper arms and elbows locked gently beside your ribcage throughout the movement.',
      'Exhale as you curl the dumbbells upward toward your shoulders, rotating palms up (supinating).',
      'Squeeze your biceps hard at the top for 1 full second without letting elbows swing forward.',
      'Inhale and lower the dumbbells slowly (2–3 seconds) to nearly straight arms.',
    ],
    mistakes: [
      {
        mistake: 'Swinging lower back for momentum',
        fix: 'Reduce weight and brace your core/glutes so only the elbow joint moves.',
      },
      {
        mistake: 'Half-reps without stretching at the bottom',
        fix: 'Extend arms smoothly at the bottom to engage the full bicep belly.',
      },
    ],
    safetyTips: [
      'Keep wrists straight—do not bend wrists backward under heavy load.',
      'Avoid snapping elbows aggressively at the bottom of the rep.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Light Alternating Curl',
        cue: 'Curl one dumbbell at a time to concentrate on posture and elbow lock.',
        setsReps: '3 × 12 / arm',
      },
      standard: {
        level: 'standard',
        title: 'Bilateral Dumbbell Curl',
        cue: 'Both arms curl smoothly together with full supination at the top.',
        setsReps: '3 × 10–12 reps',
      },
      advanced: {
        level: 'advanced',
        title: 'Tempo Alternating Power Curl',
        cue: 'Slower eccentric lowering with deeper peak squeeze and slight grip rotation.',
        setsReps: '4 × 10–12 reps',
      },
    },
  },
  {
    id: 'shoulder-press',
    name: 'Shoulder Press',
    nameSo: 'Riixidda Garbaha (Shoulder Press)',
    mode: 'gym',
    targetSummary: 'Shoulders & Triceps',
    targetSummarySo: 'Garbaha & Gacanta Dambe',
    defaultCamera: 'front',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['triceps', 'abs'],
    cycleSeconds: 2.7,
    equipmentLabel: 'Pair of Hex Dumbbells',
    startPosition:
      'Stand or sit tall with dumbbells held at ear/shoulder height, elbows slightly forward (~30°), palms facing forward.',
    endPosition:
      'Dumbbells pressed smoothly overhead until arms are extended directly above shoulders without overarching the back.',
    phaseLabels: ['Rack Position', 'Overhead Lockout', 'Controlled Lower'],
    steps: [
      'Set dumbbells at shoulder level with forearms vertical and core tightly braced.',
      'Angle elbows slightly forward (~30° scapular plane) for comfortable shoulder tracking.',
      'Exhale and press both dumbbells smoothly up and slightly inward overhead.',
      'Pause briefly at the top with biceps near ears—do not clash the dumbbells together.',
      'Inhale and lower slowly back to ear height under full control.',
    ],
    mistakes: [
      {
        mistake: 'Overarching the lower back',
        fix: 'Squeeze glutes and pull ribcage down so your spine stays stacked.',
      },
      {
        mistake: 'Flaring elbows straight back behind shoulders',
        fix: 'Keep elbows slightly in front of your torso line to protect the rotator cuff.',
      },
    ],
    safetyTips: [
      'Warm up rotator cuffs with light circles before pressing heavy dumbbells.',
      'Use a neutral wrist stack so dumbbells sit directly over forearm bones.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Partial ROM Light Press',
        cue: 'Controlled press stopping comfortably at chin level for joint stability.',
        setsReps: '3 × 12 reps',
      },
      standard: {
        level: 'standard',
        title: 'Overhead Dumbbell Press',
        cue: 'Full range from ear level to crisp overhead lockout.',
        setsReps: '4 × 10 reps',
      },
      advanced: {
        level: 'advanced',
        title: 'Arnold Press',
        cue: 'Rotate palms from facing you at the bottom to facing forward overhead.',
        setsReps: '4 × 8–10 reps',
      },
    },
  },
  {
    id: 'lat-pulldown',
    name: 'Lat Pulldown',
    nameSo: 'Jiididda Dhabarka (Lat Pulldown)',
    mode: 'gym',
    targetSummary: 'Back (Lats) & Biceps',
    targetSummarySo: 'Dhabarka & Muruqa Gacanta',
    defaultCamera: 'front',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'shoulders'],
    cycleSeconds: 2.9,
    equipmentLabel: 'Overhead Cable Machine · Wide Bar',
    startPosition:
      'Seated with thighs secured under roller pad, arms extended overhead gripping the wide lat bar, slight natural torso lean (~10°).',
    endPosition:
      'Wide bar pulled smoothly down to upper chest/collarbone as elbows drive down and shoulder blades squeeze together.',
    phaseLabels: ['Full Lat Stretch', 'Upper-Chest Pull', 'Controlled Return'],
    steps: [
      'Adjust thigh pads snugly so your hips stay anchored on the seat.',
      'Take a wide overhand grip outside shoulder width and let lats stretch tall at the top.',
      'Initiate by depressing your shoulder blades down before bending your elbows.',
      'Exhale and pull the bar smoothly to your upper chest by driving elbows toward your hips.',
      'Hold the back squeeze for 1 second, then inhale and extend arms slowly back to the top.',
    ],
    mistakes: [
      {
        mistake: 'Pulling the bar behind the neck',
        fix: 'Always pull in front to your upper chest to protect neck and shoulders.',
      },
      {
        mistake: 'Leaning all the way back like a row',
        fix: 'Maintain a subtle 10–15° torso angle and let your lats do the work.',
      },
    ],
    safetyTips: [
      'Avoid shrugging shoulders at the bottom of the pull.',
      'Control the weight stack on the way up—never let plates slam.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Medium-Grip Pulldown',
        cue: 'Lighter resistance focusing on feeling shoulder blades glide downward.',
        setsReps: '3 × 12 reps',
      },
      standard: {
        level: 'standard',
        title: 'Wide-Grip Lat Pulldown',
        cue: 'Full overhead stretch into crisp upper-chest contraction.',
        setsReps: '4 × 10–12 reps',
      },
      advanced: {
        level: 'advanced',
        title: 'Paused Slow-Eccentric Pull',
        cue: 'Hold bar at chest and resist upward for 3 seconds for peak lat hypertrophy.',
        setsReps: '4 × 8–10 reps',
      },
    },
  },
  {
    id: 'leg-press',
    name: 'Leg Press',
    nameSo: 'Riixidda Mashiinka Lugaha (Leg Press)',
    mode: 'gym',
    targetSummary: 'Quads, Glutes & Hamstrings',
    targetSummarySo: 'Lugaha & Barida',
    defaultCamera: 'side',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'calves'],
    cycleSeconds: 2.9,
    equipmentLabel: '45° Angled Leg Press Machine',
    startPosition:
      'Seated firmly against the angled backrest with feet shoulder-width apart on the sled plate, knees softly unlocked.',
    endPosition:
      'Sled lowers smoothly until knees bend ~90° while lower back stays glued to the pad, then presses back up without hyperextending.',
    phaseLabels: ['Soft Top Lock', '90° Deep Bend', 'Heel Drive Up'],
    steps: [
      'Keep your head, upper back, and hips pressed completely flat against the cushioned pad.',
      'Place feet shoulder-width apart near the center of the footplate, toes slightly turned out.',
      'Grip the side handles firmly to anchor your hips down into the seat.',
      'Inhale and lower the sled smoothly until knees reach ~90° without letting your lower back curl.',
      'Exhale and drive through mid-foot and heels to extend legs—stop just short of locking knees.',
    ],
    mistakes: [
      {
        mistake: 'Hyperextending / locking knees sharply at top',
        fix: 'Keep a slight soft micro-bend at the top of every repetition.',
      },
      {
        mistake: 'Hips and tailbone curling off the seat pad',
        fix: 'Stop descending just before your lower back lifts off the backrest.',
      },
    ],
    safetyTips: [
      'Always engage mechanical safety stops when entering or exiting the sled.',
      'Never push down on your knees with your hands during heavy reps.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Moderate-Depth Press',
        cue: 'Controlled ~70° knee bend to groove hip stability and foot pressure.',
        setsReps: '3 × 12 reps',
      },
      standard: {
        level: 'standard',
        title: '45° Sled Leg Press',
        cue: 'Full 90° bend with soft knee top position and steady tempo.',
        setsReps: '4 × 10–12 reps',
      },
      advanced: {
        level: 'advanced',
        title: 'Deep Quad-Focus Press',
        cue: 'Deeper controlled flexion with peak quad tension and paused bottom.',
        setsReps: '4 × 8–10 reps',
      },
    },
  },
  {
    id: 'deadlift',
    name: 'Deadlift',
    nameSo: 'Kor-u-qaadka Birta (Deadlift)',
    mode: 'gym',
    targetSummary: 'Back, Glutes & Hamstrings',
    targetSummarySo: 'Dhabarka & Bowdada Dambe',
    defaultCamera: 'side',
    primaryMuscles: ['back', 'hamstrings', 'glutes'],
    secondaryMuscles: ['quads', 'abs'],
    cycleSeconds: 3.1,
    equipmentLabel: 'Olympic Barbell · Bumper Plates',
    startPosition:
      'Barbell centered over mid-foot, hips hinged back, flat neutral spine, chest proud, arms straight gripping just outside shins.',
    endPosition:
      'Tall standing lockout with hips driven forward, glutes squeezed, and shoulders stacked cleanly back (no lean-back).',
    phaseLabels: ['Floor Hinge Setup', 'Bar Pull Close', 'Tall Hip Lockout'],
    steps: [
      'Stand with feet hip-width apart and barbell positioned directly over the middle of your feet.',
      'Hinge hips back, bend knees until shins lightly kiss the bar, and grip just outside your legs.',
      'Take a deep breath into your belly, engage lats ("squeeze oranges in armpits"), and flatten your back.',
      'Drive the floor away with your legs while keeping the barbell gliding close along shins and thighs.',
      'Lock out tall by squeezing glutes at the top, then hinge hips back first to lower smoothly.',
    ],
    mistakes: [
      {
        mistake: 'Rounding the lower back off the floor',
        fix: 'Drop load, set chest taller, pull slack out of the bar before lifting.',
      },
      {
        mistake: 'Drifting the bar forward away from shins',
        fix: 'Engage lats to keep the barbell glued close to your body path.',
      },
    ],
    safetyTips: [
      'Never jerk the barbell abruptly—build tension first and lift smoothly.',
      'Avoid hyperextending your spine backward at the top of the lift.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Romanian Hinge (RDL)',
        cue: 'Higher hinge range focusing on hamstring stretch and flat neutral back.',
        setsReps: '3 × 10 reps',
      },
      standard: {
        level: 'standard',
        title: 'Conventional Deadlift',
        cue: 'Full floor-to-lockout pull with balanced knee and hip drive.',
        setsReps: '4 × 6–8 reps',
      },
      advanced: {
        level: 'advanced',
        title: 'Deep Deficit Deadlift',
        cue: 'Lower starting hip angle with longer bar travel and paused knee check.',
        setsReps: '4 × 5 reps',
      },
    },
  },
  {
    id: 'cable-triceps-pushdown',
    name: 'Cable Triceps Pushdown',
    nameSo: 'Hoos-u-riixidda Cable (Triceps)',
    mode: 'gym',
    targetSummary: 'Triceps Brachii',
    targetSummarySo: 'Gacanta Dambe (Triceps)',
    defaultCamera: 'side',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['shoulders', 'abs'],
    cycleSeconds: 2.5,
    equipmentLabel: 'High Cable Pulley · V-Bar',
    startPosition:
      'Stand tall facing the cable tower with slight forward lean (~10°), elbows pinned beside ribs, forearms bent ~90° gripping the bar.',
    endPosition:
      'Forearms press smoothly downward until elbows lock out straight by thighs with a crisp triceps squeeze.',
    phaseLabels: ['90° Top Bend', 'Full Lockout Squeeze', 'Slow Return'],
    steps: [
      'Attach a V-bar or straight bar to the high pulley and grip comfortably with palms facing down.',
      'Step slightly back, brace your core, and hinge forward subtly (~10°) for cable clearance.',
      'Pin your upper arms and elbows firmly against your sides—keep them stationary.',
      'Exhale and extend your forearms straight down until arms are fully locked out.',
      'Squeeze the back of your arms for 1 second, then inhale and return smoothly to 90°.',
    ],
    mistakes: [
      {
        mistake: 'Elbows flaring wide or drifting forward',
        fix: 'Keep upper arms glued vertically beside your ribcage throughout every rep.',
      },
      {
        mistake: 'Using bodyweight to heave the bar down',
        fix: 'Lower the pin weight and isolate strictly through the elbow hinge.',
      },
    ],
    safetyTips: [
      'Keep wrists straight and stacked—do not let wrists collapse upward under tension.',
      'Stop returning upward once forearms pass slightly above parallel so tension stays on triceps.',
    ],
    variations: {
      beginner: {
        level: 'beginner',
        title: 'Short-ROM Control Pushdown',
        cue: 'Lighter cable stack focusing strictly on locked upper-arm posture.',
        setsReps: '3 × 12–15 reps',
      },
      standard: {
        level: 'standard',
        title: 'Straight / V-Bar Pushdown',
        cue: 'Full elbow extension from 90° with crisp 1-second peak lockout.',
        setsReps: '3 × 12 reps',
      },
      advanced: {
        level: 'advanced',
        title: 'Slow-Eccentric Pause Pushdown',
        cue: 'Deep top stretch with 2-second peak tricep lockout squeeze.',
        setsReps: '4 × 10–12 reps',
      },
    },
  },
];

export const EXERCISES_3D_MAP: Record<Exercise3DId, Exercise3DSpec> =
  Object.fromEntries(EXERCISES_3D.map((e) => [e.id, e])) as Record<
    Exercise3DId,
    Exercise3DSpec
  >;

/** Maps any of the 46 library exercises to its closest 3D studio rig */
export function mapExerciseTo3DId(exercise: Exercise): Exercise3DId {
  const n = exercise.name.toLowerCase();
  if (n.includes('bench')) return 'bench-press';
  if (n.includes('push-up') || n.includes('pushup') || n.includes('dip') || n.includes('fly'))
    return exercise.mode === 'gym' ? 'bench-press' : 'push-ups';
  if (n.includes('plank')) return 'plank';
  if (n.includes('mountain')) return 'mountain-climbers';
  if (n.includes('jumping jack') || n.includes('burpee') || n.includes('high knee'))
    return 'jumping-jacks';
  if (n.includes('lunge') || n.includes('split squat') || n.includes('step-up'))
    return 'lunges';
  if (n.includes('leg press') || n.includes('extension')) return 'leg-press';
  if (n.includes('deadlift') || n.includes('rdl') || n.includes('hinge') || n.includes('bridge'))
    return 'deadlift';
  if (n.includes('squat') || n.includes('calf')) return 'squats';
  if (n.includes('pulldown') || n.includes('pull-up') || n.includes('row') || n.includes('superman'))
    return 'lat-pulldown';
  if (n.includes('tricep') || n.includes('pushdown') || n.includes('skull'))
    return 'cable-triceps-pushdown';
  if (n.includes('curl') || n.includes('bicep') || n.includes('hammer') || n.includes('wrist'))
    return 'dumbbell-curls';
  if (n.includes('shoulder') || n.includes('overhead') || n.includes('raise') || n.includes('pike'))
    return 'shoulder-press';
  if (n.includes('crunch') || n.includes('sit-up') || n.includes('twist') || n.includes('leg raise') || n.includes('bicycle'))
    return 'sit-ups';

  // Fallback by motion pattern
  switch (exercise.motion) {
    case 'push':
      return exercise.mode === 'gym' ? 'bench-press' : 'push-ups';
    case 'crunch':
      return 'sit-ups';
    case 'plank':
      return 'plank';
    case 'squat':
      return exercise.mode === 'gym' ? 'leg-press' : 'squats';
    case 'curl':
      return 'dumbbell-curls';
    case 'press':
      return 'shoulder-press';
    case 'pull':
      return exercise.mode === 'gym' ? 'lat-pulldown' : 'deadlift';
  }
}
