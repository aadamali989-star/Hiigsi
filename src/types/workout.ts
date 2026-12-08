export type WorkoutMode = 'home' | 'gym';

export type AppLanguage = 'en' | 'so';

export type SoundTheme = 'beep' | 'whistle' | 'bell' | 'chime';

export type CropShape = 'circle' | 'rounded' | 'square';

export interface ImageCropConfig {
  zoom: number; // 1.0 - 3.0
  offsetX: number; // 0 - 100 (%)
  offsetY: number; // 0 - 100 (%)
  shape: CropShape;
  sizePx: 72 | 96 | 128;
}

export interface CoachProfile {
  name: string;
  title: string;
  specialty: string;
  bio: string;
  style: 'motivating' | 'calm' | 'strict';
  whatsapp: string;
}

export interface DeveloperProfile {
  name: string;
  role: string;
  bio: string;
  whatsapp: string;
  imageSrc: string;
  crop: ImageCropConfig;
}

export type HomeCategory =
  | 'Chest'
  | 'Abs'
  | 'Arms'
  | 'Back'
  | 'Shoulders'
  | 'Legs'
  | 'Full Body';

export type GymCategory =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Forearms'
  | 'Abs'
  | 'Legs'
  | 'Full Body';

export type BodyCategory = HomeCategory | GymCategory;

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type EquipmentType =
  | 'No Equipment'
  | 'Dumbbell'
  | 'Barbell'
  | 'Machine'
  | 'Cable';

export type MotionPattern =
  | 'push'
  | 'crunch'
  | 'squat'
  | 'curl'
  | 'press'
  | 'pull'
  | 'plank';

export interface Exercise {
  id: string;
  name: string;
  mode: WorkoutMode;
  category: BodyCategory;
  equipment: EquipmentType;
  level: DifficultyLevel;
  sets: number;
  reps: string;
  /** If set, this exercise is time-based (seconds per set) */
  durationSec?: number;
  restSec: number;
  caloriesPerSet: number;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  /** Unique photographic asset (never duplicated across exercises). */
  image?: string;
  imageFocus?: string;
  motion: MotionPattern;
  tempo: string;
  instructions: string[];
  tips: string;
  isCustom?: boolean;
}

export interface WorkoutPlan {
  id: string;
  title: string;
  mode: WorkoutMode;
  category: BodyCategory;
  level: DifficultyLevel;
  equipment: EquipmentType[];
  durationMin: number;
  calories: number;
  description: string;
  image: string;
  imageFocus?: string;
  exerciseIds: string[];
  isDailyPlan?: boolean;
}

export interface Challenge {
  id: string;
  title: string;
  shortTitle: string;
  mode: WorkoutMode;
  totalDays: 7 | 28;
  level: DifficultyLevel;
  focus: string;
  description: string;
  accent: 'blue' | 'orange' | 'navy';
  image: string;
  imageFocus?: string;
  planRotationIds: string[];
}

export interface CompletedWorkout {
  id: string;
  dateISO: string;
  mode: WorkoutMode;
  title: string;
  category: BodyCategory;
  durationSec: number;
  calories: number;
  setsCompleted: number;
  exercisesCount: number;
  exerciseNames: string[];
  challengeId?: string;
  challengeDay?: number;
}

export interface UserSettings {
  theme: 'dark' | 'light';
  language: AppLanguage;
  defaultMode: WorkoutMode;
  weeklyGoal: number;
  restOverrideSec: number | null;
  soundEnabled: boolean;
  soundTheme: SoundTheme;
  soundVolume: number; // 0 to 1
  voiceCoachEnabled: boolean;
  coach: CoachProfile;
  developer: DeveloperProfile;
}

export type UserRole = 'user' | 'admin';

export type FitnessGoal =
  | 'Build Muscle'
  | 'Lose Weight'
  | 'Stay Fit'
  | 'Strength';

export interface UserProfile {
  uid: string;
  username: string;
  displayName: string;
  phone?: string;
  email?: string;
  role: UserRole;
  fitnessLevel: DifficultyLevel;
  goal: FitnessGoal;
  preferredMode: WorkoutMode;
  weeklyGoal: number;
  heightCm?: number;
  weightKg?: number;
  age?: number;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export type MuscleGroupKey =
  | 'chest'
  | 'abs'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'back'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves';

export type VariationLevel = 'beginner' | 'standard' | 'advanced';

export type Exercise3DId =
  | 'push-ups'
  | 'sit-ups'
  | 'plank'
  | 'squats'
  | 'lunges'
  | 'jumping-jacks'
  | 'mountain-climbers'
  | 'bench-press'
  | 'dumbbell-curls'
  | 'shoulder-press'
  | 'lat-pulldown'
  | 'leg-press'
  | 'deadlift'
  | 'cable-triceps-pushdown';

export type TabRoute =
  | 'training'
  | 'studio'
  | 'discover'
  | 'report'
  | 'profile'
  | 'settings'
  | 'admin';
