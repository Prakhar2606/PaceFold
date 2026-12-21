
export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'legs'
  | 'glutes'
  | 'core'
  | 'full-body';

export type ExerciseEquipment =
  | 'bodyweight'
  | 'dumbbells'
  | 'barbell'
  | 'machine'
  | 'resistance-band';

export type ExerciseDifficulty =
  | 'beginner'
  | 'intermediate'
  | 'advanced';

export type ExerciseCategory =
  | 'strength'
  | 'cardio'
  | 'mobility'
  | 'core';

export type TrackingMode =
  | 'reps'
  | 'duration';

export interface Exercise {
  id: string;
  name: string;

  muscleGroup: MuscleGroup;
  secondaryMuscles: MuscleGroup[];

  equipment: ExerciseEquipment;
  difficulty: ExerciseDifficulty;
  category: ExerciseCategory;

  trackingMode: TrackingMode;

  defaultReps: number;
  defaultDuration: number;

  instructions: string[];
  safetyTips: string[];

  aiSupported: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;

  sets: number;
  reps: number;

  durationSeconds: number;
  restSeconds: number;

  trackingMode: TrackingMode;
}

export interface Workout {
  id: string;
  name: string;
  description: string;

  exercises: WorkoutExercise[];

  estimatedMinutes: number;
  difficulty: ExerciseDifficulty;

  createdAt: string;
}

export interface WorkoutDay {
  dayIndex: number;
  dayName: string;
  shortName: string;

  isRestDay: boolean;

  workout: Workout | null;
}

export interface WeeklyWorkoutPlan {
  id: string;
  name: string;

  days: WorkoutDay[];

  totalWorkoutDays: number;
  totalMinutes: number;

  createdAt: string;
}
