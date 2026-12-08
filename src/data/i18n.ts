import {
  AppLanguage,
  BodyCategory,
  DifficultyLevel,
  EquipmentType,
} from '../types/workout';

const STRINGS = {
  en: {
    // Nav
    navTraining: 'Training',
    navDiscover: 'Discover',
    navReport: 'Report',
    navSettings: 'Settings',
    light: 'Light',
    dark: 'Dark',
    footerRight: 'Train consistently. Progress saved on this device.',

    // Modes
    homeWorkout: 'HOME WORKOUT',
    gymWorkout: 'GYM WORKOUT',
    homeMode: 'Home Mode',
    gymMode: 'Gym Mode',
    home: 'Home',
    gym: 'Gym',

    // Dashboard
    searchPlaceholder: 'Search workouts, exercises, muscles, equipment...',
    noSearchMatches: 'No matching workouts or exercises found for',
    workoutPlans: 'Workout Plans',
    exercises: 'Exercises',
    weeklyGoal: 'Weekly Goal',
    startStreakHint: 'Complete a workout to start your streak',
    activeStreakSuffix: '-day active streak',
    daysPerWeek: 'Days / week:',
    todaysProgress: 'Today’s Progress',
    done: 'done',
    dailyTarget: 'Daily target: 20 active mins',
    streak: 'streak',
    challenge: 'Challenge',
    more: 'More',
    days: 'DAYS',
    day: 'DAY',
    detail: 'Detail',
    startDay: 'START DAY',
    replayDay: 'REPLAY DAY',
    bodyFocus: 'Body Focus',
    homeFocusDesc: 'No-equipment & dumbbell daily plans tailored for home',
    gymFocusDesc: 'Barbell, dumbbell, cable & machine programs for the gym',
    all: 'All',
    allLevels: 'All Levels',
    allEquipment: 'All Equipment',
    allCategories: 'All Categories',
    noPlansMatch: 'No workout plans match those filters yet.',
    resetFilters: 'Reset filters',
    dailyPlan: 'Daily Plan',
    mins: 'mins',
    recommendedExercises: 'Recommended Exercises',
    recommendedDesc: 'Tap any exercise to launch the guided player & rest timer',
    rest: 'Rest',

    // Discover
    discoverTitle: 'Discover Programs & Exercises',
    discoverDesc:
      'Explore 7-day and 28-day challenges plus the full exercise library with muscle targets.',
    challengesHeading: '7-Day & 28-Day Challenges',
    dayProgram: '-Day Program',
    exerciseLibrary: 'Exercise Library',
    filterByName: 'Filter by name or muscle...',
    noExercisesMatch: 'No exercises match your filters.',
    clearAllFilters: 'Clear all filters',
    target: 'Target',
    muscleGroupFilter: 'Muscle Groups',
    allVisible: 'All visible',
    selectedCount: 'selected',
    showAll: 'Show all',
    includeSecondary: 'Include secondary muscles',

    // Plan Detail
    start: 'Start',
    equipment: 'Equipment',
    muscles: 'Muscles',
    tapToStartThere: 'Tap any exercise to start there',

    // Player
    workoutComplete: 'WORKOUT COMPLETE',
    savedToHistory: 'Saved to Workout History',
    duration: 'Duration',
    estKcal: 'Est. kcal',
    setsDone: 'Sets Done',
    backToDashboard: 'BACK TO DASHBOARD',
    restAndRecover: 'REST & RECOVER',
    nextUp: 'Next up',
    countingDown: 'Counting down',
    paused: 'Paused',
    skipRest: 'Skip Rest',
    animation: 'Animation',
    photo: 'Photo',
    nextExercise: 'Next Exercise',
    finalExercise: 'Final Exercise',
    finalExerciseHint: 'Complete this exercise to finish workout',
    holdTimer: 'Hold Timer',
    targetReps: 'Target Reps',
    activeSet: 'Active Set',
    setsProgress: 'Sets Progress',
    total: 'total',
    instructions: 'Instructions',
    formTip: 'Form Tip',
    primaryMuscles: 'Primary Muscles',
    secondary: 'Secondary',
    pause: 'Pause',
    finish: 'Finish',
    doneSet: 'DONE SET',
    completeWorkout: 'COMPLETE WORKOUT',
    leaveWorkout: 'Leave workout?',
    leaveWorkoutDesc:
      'You can save your current progress to workout history or discard this session.',
    finishAndSave: 'Finish & Save Progress',
    discardAndExit: 'Discard & Exit',
    continueTraining: 'Continue Training',

    // Report
    reportTitle: 'Progress & Workout History',
    reportDesc:
      'Every completed Home and Gym session is saved automatically on this device.',
    totalWorkouts: 'Total Workouts',
    activeMinutes: 'Active Minutes',
    allTimeDuration: 'All-time duration',
    estCalories: 'Est. Calories',
    kcalBurned: 'kcal burned',
    activeStreak: 'Active Streak',
    thisWeeksActivity: 'This Week’s Activity',
    activeMinsPerDay: 'Active training minutes per day',
    goalDays: 'Goal Days',
    workoutHistory: 'Workout History',
    noWorkoutsYet: 'No workouts logged yet',
    noWorkoutsDesc:
      'Start a Home or Gym workout and tap Finish to automatically record your time, sets, and estimated calories here.',
    browseWorkouts: 'Browse Workouts',
    remove: 'Remove',

    // Settings
    settingsTitle: 'Workout Settings',
    settingsDesc:
      'Manage language (ENG/SO), sounds, site coach, developer profile, and admin controls.',
    adminPanel: 'Admin Control Panel',
    adminPanelDesc:
      'Manage custom exercises, audio pack, coach info, developer photo crop, and data backup',
    openAdmin: 'Open Admin Panel',
    languageLabel: 'Language (ENG / SO)',
    languageDesc: 'Switch app interface between English and Somali',
    appearance: 'Appearance',
    appearanceDesc: 'Switch between dark navy and crisp light mode',
    defaultMode: 'Default Startup Mode',
    defaultModeDesc: 'Choose whether HIIGSI GYM opens in Home or Gym mode',
    weeklyGoalDesc: 'Target active training days each week',
    restTimerDuration: 'Rest Timer Duration',
    restTimerDesc:
      'Use each exercise’s recommended rest or apply a custom timer',
    planDefault: 'Plan Default',
    soundCues: 'Sounds & Voice Coach',
    soundCuesDesc: 'Countdown effects, sound theme, volume, and spoken cues',
    soundTheme: 'Sound Theme',
    volume: 'Volume',
    voiceCoach: 'Voice Coach',
    testSound: 'Test Sound',
    coachSection: 'Site Coach',
    coachSectionDesc: 'Official HIIGSI GYM training coach & WhatsApp support',
    chatCoach: 'Chat on WhatsApp',
    copyNumber: 'Copy Number',
    copied: 'Copied!',
    coachStyle: 'Coaching Style',
    developerSection: 'Developer Site',
    developerSectionDesc: 'App creator & technical support contact',
    cropResize: 'Crop & Resize Photo',
    whatsappContact: 'WhatsApp',
    historyAndChallenges: 'Workout History & Challenges',
    resetProgress: 'Reset Progress',
    confirmReset: 'Confirm Reset',
    cancel: 'Cancel',
    sessionsStored: 'completed sessions stored locally',
  },
  so: {
    // Nav
    navTraining: 'Tababar',
    navDiscover: 'Baadh',
    navReport: 'Warbixin',
    navSettings: 'Dejinta',
    light: 'Iftiin',
    dark: 'Madow',
    footerRight: 'Si joogto ah u tababaro. Horumarkaagu wuxuu ku kaydsan yahay aaladdan.',

    // Modes
    homeWorkout: 'TABABARKA GURIGA',
    gymWorkout: 'TABABARKA GYM-KA',
    homeMode: 'Qaabka Guriga',
    gymMode: 'Qaabka Gym-ka',
    home: 'Guriga',
    gym: 'Gym',

    // Dashboard
    searchPlaceholder: 'Raadi tababar, jimicsi, muruqyo, qalab...',
    noSearchMatches: 'Wax tababar ama jimicsi ah looma helin',
    workoutPlans: 'Qorshayaasha Tababarka',
    exercises: 'Jimicsiyada',
    weeklyGoal: 'Hadafka Toddobaadka',
    startStreakHint: 'Dhammee tababar si aad u bilowdo taxanahaaga',
    activeStreakSuffix: ' maalmood oo xiriir ah',
    daysPerWeek: 'Maalmood / toddobaad:',
    todaysProgress: 'Horumarka Maanta',
    done: 'la dhammeeyay',
    dailyTarget: 'Hadafka maalinlaha: 20 daqiiqo',
    streak: 'xiriir',
    challenge: 'Tartanka',
    more: 'Dheeraad',
    days: 'MAALMOOD',
    day: 'MAALINTA',
    detail: 'Faahfaahin',
    startDay: 'BILOW MAALINTA',
    replayDay: 'KU CELI MAALINTA',
    bodyFocus: 'Diiradda Jirka',
    homeFocusDesc: 'Qorshayaal guri oo qalab la’aan & dumbbell leh',
    gymFocusDesc: 'Barnaamijyo gym oo barbell, dumbbell, cable & mashiin leh',
    all: 'Dhammaan',
    allLevels: 'Heerarka Oo Dhan',
    allEquipment: 'Qalabka Oo Dhan',
    allCategories: 'Qaybaha Oo Dhan',
    noPlansMatch: 'Qorshe tababar kuma habboona shaandhadaas.',
    resetFilters: 'Dib u deji',
    dailyPlan: 'Qorshe Maalinle',
    mins: 'daq',
    recommendedExercises: 'Jimicsiyada La Talinayo',
    recommendedDesc: 'Taabo jimicsi kasta si aad u bilowdo saacadda iyo hagaha',
    rest: 'Nasasho',

    // Discover
    discoverTitle: 'Baadh Barnaamijyada & Jimicsiyada',
    discoverDesc:
      'Sahami tartamada 7 iyo 28 maalmood iyo maktabadda jimicsiyada oo dhan.',
    challengesHeading: 'Tartamada 7 & 28 Maalmood',
    dayProgram: ' Maalmood',
    exerciseLibrary: 'Maktabadda Jimicsiyada',
    filterByName: 'Ku raadi magac ama muruq...',
    noExercisesMatch: 'Jimicsi kuma habboona shaandhadaada.',
    clearAllFilters: 'Nadiifi shaandhada',
    target: 'Bartilmaameed',
    muscleGroupFilter: 'Kooxaha Muruqyada',
    allVisible: 'Dhammaan waa muuqdaan',
    selectedCount: 'la doortay',
    showAll: 'Muuji dhammaan',
    includeSecondary: 'Ku dar muruqyada taageera',

    // Plan Detail
    start: 'Bilow',
    equipment: 'Qalabka',
    muscles: 'Muruqyada',
    tapToStartThere: 'Taabo jimicsi kasta si aad halkaas uga bilowdo',

    // Player
    workoutComplete: 'TABABARKII WUU DHAMMAADAY',
    savedToHistory: 'Waxaa lagu kaydiyay Taariikhda Tababarka',
    duration: 'Muddo',
    estKcal: 'Kaloori',
    setsDone: 'Wareegyo',
    backToDashboard: 'KU NOQO BOGGA HORE',
    restAndRecover: 'NASO OO SOO KABO',
    nextUp: 'Kan xiga',
    countingDown: 'Waa la tirinayaa',
    paused: 'La hakiyay',
    skipRest: 'Ka Bood Nasashada',
    animation: 'Dhaqdhaqaaq',
    photo: 'Sawir',
    nextExercise: 'Jimicsiga Xiga',
    finalExercise: 'Jimicsiga Ugu Dambeeya',
    finalExerciseHint: 'Dhammee jimicsigan si aad u xirto tababarka',
    holdTimer: 'Saacadda Haynta',
    targetReps: 'Tirada La Rabo',
    activeSet: 'Wareegga Hadda',
    setsProgress: 'Horumarka Wareegyada',
    total: 'wadar',
    instructions: 'Tilmaamaha',
    formTip: 'Talo Muhiim ah',
    primaryMuscles: 'Muruqyada Ugu Muhiimsan',
    secondary: 'Muruqyada Taageera',
    pause: 'Haki',
    finish: 'Dhammee',
    doneSet: 'DHAMMEE WAREEGGA',
    completeWorkout: 'DHAMMEE TABABARKA',
    leaveWorkout: 'Ma ka baxaysaa tababarka?',
    leaveWorkoutDesc:
      'Waad kaydin kartaa horumarkaaga hadda ama waad tirtiri kartaa.',
    finishAndSave: 'Dhammee oo Kaydi',
    discardAndExit: 'Tirtir oo Bax',
    continueTraining: 'Sii Wad Tababarka',

    // Report
    reportTitle: 'Horumarka & Taariikhda Tababarka',
    reportDesc:
      'Tababar kasta oo Guriga ama Gym-ka ah si toos ah ayaa loogu kaydiyaa aaladdan.',
    totalWorkouts: 'Wadarta Tababarrada',
    activeMinutes: 'Daqiiqadaha Firfircoon',
    allTimeDuration: 'Wadarta muddada',
    estCalories: 'Kalooriga Gubtay',
    kcalBurned: 'kcal la gubay',
    activeStreak: 'Maalmaha Xiriirka ah',
    thisWeeksActivity: 'Dhaqdhaqaaqa Toddobaadkan',
    activeMinsPerDay: 'Daqiiqadaha tababarka maalintiiba',
    goalDays: 'Maalmaha Hadafka',
    workoutHistory: 'Taariikhda Tababarka',
    noWorkoutsYet: 'Weli tababar lama kaydin',
    noWorkoutsDesc:
      'Bilow tababar Guriga ama Gym-ka ah oo taabo Dhammee si halkan loogu kaydiyo.',
    browseWorkouts: 'Eeg Tababarrada',
    remove: 'Ka Saar',

    // Settings
    settingsTitle: 'Dejinta Tababarka',
    settingsDesc:
      'Maamul luqadda (ENG/SO), codadka, tababaraha, bogga horumariyaha, iyo maamulka (Admin).',
    adminPanel: 'Guddiga Maamulka (Admin Panel)',
    adminPanelDesc:
      'Ku dar jimicsiyo cusub, codadka, xogta tababaraha, jarista sawirka, iyo kaydinta xogta',
    openAdmin: 'Fur Admin Panel',
    languageLabel: 'Luqadda (ENG / SO)',
    languageDesc: 'U beddel barnaamijka Ingiriisi ama Af-Soomaali',
    appearance: 'Muuqaalka',
    appearanceDesc: 'U kala dooro madow (Dark) ama iftiin (Light)',
    defaultMode: 'Qaabka Bilowga',
    defaultModeDesc: 'Dooro in HIIGSI GYM ku furmo Guriga ama Gym-ka',
    weeklyGoalDesc: 'Tirada maalmaha tababarka ee toddobaadkii',
    restTimerDuration: 'Muddada Nasashada',
    restTimerDesc:
      'Adeegso nasashada jimicsiga ama deji waqti gaar ah',
    planDefault: 'Caadiga Qorshaha',
    soundCues: 'Codadka & Tababaraha Codka',
    soundCuesDesc: 'Dhawaqa tirinta, nooca codka, mugga, iyo hadalka tababaraha',
    soundTheme: 'Nooca Codka',
    volume: 'Mugga Codka',
    voiceCoach: 'Tababaraha Codka',
    testSound: 'Tijaabi Codka',
    coachSection: 'Tababaraha Goobta (Site Coach)',
    coachSectionDesc: 'Tababaraha rasmiga ah ee HIIGSI GYM & taageerada WhatsApp',
    chatCoach: 'Kala Hadal WhatsApp',
    copyNumber: 'Koobiyee Lambarka',
    copied: 'La koobiyeeyay!',
    coachStyle: 'Qaabka Tababarka',
    developerSection: 'Horumariyaha (Developer)',
    developerSectionDesc: 'Sameeyaha barnaamijka & xiriirka farsamada',
    cropResize: 'Jar & Cabir Sawirka',
    whatsappContact: 'WhatsApp',
    historyAndChallenges: 'Taariikhda & Tartamada',
    resetProgress: 'Dib u Deji',
    confirmReset: 'Xaqiiji Tirtirka',
    cancel: 'Jooji',
    sessionsStored: 'tababar oo kaydsan',
  },
} as const;

export type TranslationKey = keyof typeof STRINGS.en;

export function t(lang: AppLanguage, key: TranslationKey): string {
  return STRINGS[lang][key] ?? STRINGS.en[key];
}

const CATEGORY_SO: Record<BodyCategory, string> = {
  Chest: 'Laabta',
  Abs: 'Caloosha',
  Arms: 'Gacmaha',
  Back: 'Dhabarka',
  Shoulders: 'Garbaha',
  Legs: 'Lugaha',
  'Full Body': 'Jirka Dhan',
  Biceps: 'Muruqa Gacanta',
  Triceps: 'Gacanta Dambe',
  Forearms: 'Cududda Hoose',
};

export function translateCategory(
  lang: AppLanguage,
  cat: BodyCategory
): string {
  return lang === 'so' ? CATEGORY_SO[cat] ?? cat : cat;
}

const LEVEL_SO: Record<DifficultyLevel, string> = {
  Beginner: 'Bilow',
  Intermediate: 'Dhexdhexaad',
  Advanced: 'Sare',
};

export function translateLevel(
  lang: AppLanguage,
  level: DifficultyLevel
): string {
  return lang === 'so' ? LEVEL_SO[level] ?? level : level;
}

const EQUIP_SO: Record<EquipmentType, string> = {
  'No Equipment': 'Qalab La’aan',
  Dumbbell: 'Dumbbell',
  Barbell: 'Barbell',
  Machine: 'Mashiin',
  Cable: 'Cable',
};

export function translateEquipment(
  lang: AppLanguage,
  eq: EquipmentType
): string {
  return lang === 'so' ? EQUIP_SO[eq] ?? eq : eq;
}

export function formatWhatsAppUrl(phone: string, text?: string): string {
  const digits = phone.replace(/\D/g, '');
  // Automatically prepend Somalia country code 252 if 9-digit local number like 613378863
  const full = digits.length === 9 && digits.startsWith('6') ? `252${digits}` : digits;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${full}${query}`;
}
